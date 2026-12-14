import Anthropic from "@anthropic-ai/sdk";
import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { aiEnabled, aiMonthlyQuota } from "@/lib/config";
import { slugify } from "@/lib/geo";
import { getRepo } from "@/lib/session";
import { ART_DIRECTION, designBriefs, designRequest, extractHtml, monthStart } from "@/lib/sites/ai";
import { siteFormats } from "@/lib/sites/formats";
import { hashSeed } from "@/lib/sites/style";

/** La conception d'un site complet prend une à trois minutes. */
export const maxDuration = 300;

const Input = z.object({
  prospectId: z.string().uuid(),
  format: z.number().int().min(0).max(3).default(0),
  /** Modification demandée sur le site existant ; absente : le site est conçu (ou reconçu) de zéro. */
  instruction: z.string().max(1500).optional(),
});

/**
 * Conçoit le site d'un commerce par l'IA et l'enregistre. La réponse est le document HTML,
 * envoyé au fil de l'écriture, suivi d'une ligne d'état « <!--DEVANTO:OK:id--> » ou « <!--DEVANTO:ERR:message--> ».
 */
export async function POST(request: NextRequest) {
  if (!aiEnabled()) return NextResponse.json({ error: "La conception par IA n'est pas activée." }, { status: 404 });
  const { session, repo } = await getRepo();
  // Chaque site conçu est facturé : pas dans les espaces de démonstration ouverts à tous.
  if (session.demo) return NextResponse.json({ error: "La conception par IA n'est pas disponible dans un espace de démonstration." }, { status: 403 });
  const parsed = Input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  const { prospectId, format, instruction } = parsed.data;
  const quota = aiMonthlyQuota();
  if ((await repo.countDesigns(monthStart())) >= quota) {
    return NextResponse.json({ error: `Vous avez utilisé vos ${quota} conceptions de ce mois-ci. Le compteur repart le 1er du mois ; les formats instantanés restent disponibles.` }, { status: 429 });
  }
  const prospect = await repo.getProspect(prospectId);
  if (!prospect) return NextResponse.json({ error: "Prospect introuvable" }, { status: 404 });

  const existing = await repo.getSiteForProspect(prospectId);
  const { template, contents } = await siteFormats(repo, prospect);
  const base = existing?.content ?? contents[format];
  const seed = hashSeed(`${prospect.name}|${prospect.address}|${prospect.city}|${prospect.id}`);
  // Reconcevoir de zéro : un nouveau parti pris à chaque fois.
  const turn = existing?.content.html && !instruction ? Math.floor(Math.random() * 1e9) : 0;
  const brief = designBriefs(template, seed + turn)[format];
  const others = await repo.listSites().catch(() => []);
  const avoid = others.filter((s) => s.id !== existing?.id && s.content.concept).map((s) => s.content.concept as string).slice(0, 8);
  const origin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || request.nextUrl.origin;
  const revise = instruction && existing?.content.html ? { html: existing.content.html, instruction } : undefined;

  const client = new Anthropic();
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (t: string) => controller.enqueue(encoder.encode(t));
      try {
        const stream = client.messages.stream({
          model: "claude-opus-5-5",
          max_tokens: 64000,
          system: ART_DIRECTION,
          messages: [{ role: "user", content: designRequest({ template, prospect, content: base, brief, origin, avoid, revise }) }],
        });
        stream.on("text", send);
        const message = await stream.finalMessage();
        const text = message.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
        const html = message.stop_reason === "refusal" ? null : extractHtml(text);
        if (!html || message.stop_reason === "max_tokens") {
          send("\n<!--DEVANTO:ERR:La conception n'a pas abouti. Réessayez.-->");
        } else {
          const content = { ...base, html: html.slice(0, 600_000), concept: revise ? (existing?.content.concept ?? brief.text) : brief.text };
          const site = existing
            ? await repo.updateSite(existing.id, { content })
            : await repo.createSite({ prospectId, template, slug: `${slugify(`${prospect.name} ${prospect.city}`)}-${randomBytes(3).toString("hex")}`, content });
          // Seules les conceptions abouties sont décomptées.
          await repo.logDesign(revise ? "modification" : "conception").catch(() => undefined);
          send(`\n<!--DEVANTO:OK:${site.id}-->`);
        }
      } catch (e) {
        const msg = e instanceof Anthropic.APIError ? `Service d'IA indisponible (${e.status ?? "réseau"}).` : "La conception a été interrompue.";
        send(`\n<!--DEVANTO:ERR:${msg}-->`);
      }
      controller.close();
    },
  });
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
}
