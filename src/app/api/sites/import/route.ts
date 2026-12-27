import { type NextRequest } from "next/server";
import { z } from "zod";
import { assertSiteOpen } from "@/lib/billing/server";
import { aiEnabled } from "@/lib/config";
import { errorText } from "@/lib/errors";
import { importSite, type CrawlEvent } from "@/lib/providers/site-crawl";
import { allow } from "@/lib/rate-limit";
import { getRepo } from "@/lib/session";
import { adaptTexts } from "@/lib/sites/import-ai";
import type { AdaptedTexts, SiteImport } from "@/lib/sites/import-plan";

export const maxDuration = 60;

const Input = z.object({ siteId: z.string().regex(/^[0-9a-f-]{36}$/), url: z.string().min(4).max(300), mode: z.enum(["original", "ia"]), fresh: z.boolean().optional() });

export type ImportLine =
  | ({ type: "progress" } & (CrawlEvent | { step: "ia" }))
  | { type: "result"; import: SiteImport; adapted: AdaptedTexts | null; aiNote: string | null }
  | { type: "error"; message: string };

const json = (message: string, status: number) => Response.json({ error: message }, { status });

/**
 * Analyse le site existant indiqué et renvoie ce qui y a été relevé, pour l'import dans un site Websolt.
 * La réponse arrive ligne par ligne (une étape réelle par ligne) : l'indicateur de progression suit la lecture des pages.
 * Rien n'est modifié ici : l'import n'est appliqué qu'après validation dans l'éditeur.
 */
export async function POST(request: NextRequest) {
  const { session, repo } = await getRepo();
  // Les espaces de démonstration sont ouverts à tous : pas de lecture de sites tiers depuis ceux-ci.
  if (session.demo) return json("L'import d'un site existant est réservé aux comptes : créez le vôtre pour l'utiliser.", 403);
  const parsed = Input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json("Indiquez l'adresse du site, par exemple www.exemple.fr.", 400);
  const { siteId, url, mode, fresh } = parsed.data;
  const site = await repo.getSite(siteId);
  if (!site) return json("Site introuvable.", 404);
  try {
    await assertSiteOpen(repo, session, site);
  } catch (e) {
    return json(errorText(e), 403);
  }
  if (!(await allow("importSite", session.ownerId))) return json("Vous avez analysé beaucoup de sites en peu de temps. Réessayez dans une heure.", 429);

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (line: ImportLine) => controller.enqueue(encoder.encode(`${JSON.stringify(line)}\n`));
      try {
        const res = await importSite(url, { fresh, onEvent: (e) => send({ type: "progress", ...e }) });
        if (!res.ok) {
          send({ type: "error", message: res.message });
          return;
        }
        let adapted: AdaptedTexts | null = null;
        let aiNote: string | null = null;
        if (mode === "ia") {
          const hasText = Boolean(res.import.title || res.import.intro || res.import.services.some((s) => s.description) || res.import.faq.length);
          // Chaque réécriture est facturée : seulement si l'IA est activée, et dans la limite quotidienne du compte.
          if (!aiEnabled()) aiNote = "L'adaptation par l'IA n'est pas activée : les textes d'origine sont proposés.";
          else if (!hasText) aiNote = "Aucun texte à adapter n'a été relevé sur ce site.";
          else if (!(await allow("ia", session.ownerId))) aiNote = "Vous avez atteint le nombre de rédactions par IA pour aujourd'hui : les textes d'origine sont proposés.";
          else {
            send({ type: "progress", step: "ia" });
            adapted = await adaptTexts(res.import, session.ownerId).catch((e) => (console.error("Import de site : adaptation par l'IA", e), null));
            if (!adapted) aiNote = "L'IA n'a pas pu adapter ces textes : les textes d'origine sont proposés.";
          }
        }
        send({ type: "result", import: res.import, adapted, aiNote });
      } catch (e) {
        console.error("Import de site", e);
        send({ type: "error", message: "L'analyse n'a pas abouti. Réessayez dans un instant." });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
}
