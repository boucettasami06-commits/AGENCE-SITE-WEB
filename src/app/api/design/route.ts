import Anthropic from "@anthropic-ai/sdk";
import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { aiEnabled, aiMonthlyQuota } from "@/lib/config";
import { slugify } from "@/lib/geo";
import { getRepo, sandbox } from "@/lib/session";
import { meterAi } from "@/lib/costs/meter";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { allowedLinks, ART_DIRECTION, auditHtml, designBriefs, designPhotos, designRequest, extractDirection, extractHtml, monthStart, QA_CRITERIA, QA_PROMPT, type QaIssue } from "@/lib/sites/ai";
import { siteFormats } from "@/lib/sites/formats";
import { hashSeed } from "@/lib/sites/style";
import { enforcedFor } from "@/lib/billing/server";

/** La conception d'un site complet prend une à trois minutes. */
export const maxDuration = 300;

const Input = z.object({
  prospectId: z.string().uuid(),
  format: z.number().int().min(0).max(3).default(0),
  /** Modification demandée sur le site existant ; absente : le site est conçu (ou reconçu) de zéro. */
  instruction: z.string().max(1500).optional(),
  /** Démo à modifier ou reconcevoir ; absente : une nouvelle démo est créée, les précédentes sont gardées. */
  siteId: z.string().uuid().optional(),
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
  const { prospectId, format, instruction, siteId } = parsed.data;
  // Offres lancées : la conception par IA ne fait partie d'aucune offre tant qu'elle n'est pas validée.
  if (enforcedFor(session)) return NextResponse.json({ error: "La conception par IA n'est pas proposée dans les offres Websolt." }, { status: 403 });
  const quota = aiMonthlyQuota();
  if ((await repo.countDesigns(monthStart())) >= quota) {
    return NextResponse.json({ error: `Vous avez utilisé vos ${quota} conceptions de ce mois-ci. Le compteur repart le 1er du mois ; les formats instantanés restent disponibles.` }, { status: 429 });
  }
  const prospect = await repo.getProspect(prospectId);
  if (!prospect) return NextResponse.json({ error: "Prospect introuvable" }, { status: 404 });

  const existing = siteId ? await repo.getSite(siteId) : null;
  if (siteId && existing?.prospectId !== prospectId) return NextResponse.json({ error: "Démo introuvable" }, { status: 404 });
  const { template, contents } = await siteFormats(repo, prospect, sandbox(session) ? null : session.ownerId);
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
  const started = Date.now();
  const images = designPhotos(template, base, origin).map((x) => x.url);
  const links = allowedLinks(prospect);
  const Score = z.object({
    notes: z.object(Object.fromEntries(QA_CRITERIA.map(([k, label, max]) => [k, z.number().describe(`${label}, sur ${max}`)])) as Record<string, z.ZodNumber>),
    corrections: z.array(z.string()).describe("Corrections concrètes à appliquer, par ordre d'importance (8 au plus)"),
  });

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (t: string) => controller.enqueue(encoder.encode(t));
      /** Écrit un document complet (conception, modification ou correction) en le diffusant au fil de l'eau. */
      const write = async (request: string) => {
        const stream = client.messages.stream({ model: "claude-opus-5-5", max_tokens: 64000, system: ART_DIRECTION, messages: [{ role: "user", content: request }] });
        stream.on("text", send);
        const message = await stream.finalMessage();
        await meterAi(session.ownerId, "conception", "claude-opus-5-5", message.usage);
        if (message.stop_reason === "refusal" || message.stop_reason === "max_tokens") return null;
        return extractHtml(message.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join(""));
      };
      /** Note le site sur 100 d'après son code ; null si l'évaluation n'aboutit pas. */
      const grade = async (html: string) => {
        try {
          const r = await client.messages.parse({
            model: "claude-opus-5-5",
            max_tokens: 8000,
            system: QA_PROMPT,
            output_config: { format: zodOutputFormat(Score), effort: "low" },
            messages: [{ role: "user", content: `Commerce : ${prospect.name}, ${prospect.activity} à ${prospect.city}.\n\nBarème : ${QA_CRITERIA.map(([, label, max]) => `${label} /${max}`).join(", ")}.\n\nCode du site :\n\n${html}` }],
          });
          await meterAi(session.ownerId, "conception", "claude-opus-5-5", r.usage);
          if (r.stop_reason === "refusal" || !r.parsed_output) return null;
          const detail = Object.fromEntries(QA_CRITERIA.map(([k, , max]) => [k, Math.max(0, Math.min(max, Math.round(r.parsed_output!.notes[k] ?? 0)))]));
          return { detail, score: Object.values(detail).reduce((a, b) => a + b, 0), corrections: r.parsed_output.corrections.slice(0, 8).map((c) => c.slice(0, 400)) };
        } catch {
          return null;
        }
      };
      try {
        // Étapes 1 à 7 : analyse, direction artistique, design system, architecture, visuels, code, motion.
        let html = await write(designRequest({ template, prospect, content: base, brief, origin, avoid, revise }));
        if (!html) {
          send("\n<!--DEVANTO:ERR:La conception n'a pas abouti. Réessayez.-->");
          controller.close();
          return;
        }
        // Étape 9 : contrôle qualité (vérifications automatiques, puis note sur 100).
        send("\n<!--DEVANTO:PHASE:Contrôle qualité du site…-->");
        let issues: QaIssue[] = auditHtml(html, images, links);
        let graded = await grade(html);
        let corrected = false;
        // Étape 10 : une seule passe de correction (coût et durée maîtrisés), si un défaut bloquant existe ou si la note est sous 90.
        const needsFix = issues.some((i) => i.critical) || (graded !== null && graded.score < 90);
        if (needsFix && Date.now() - started < 140_000) {
          send("\n<!--DEVANTO:PHASE:Correction des défauts relevés…-->");
          const todo = [...issues.map((i) => `${i.critical ? "[bloquant] " : ""}${i.text}`), ...(graded?.corrections ?? [])];
          const fixed = await write(designRequest({ template, prospect, content: base, brief, origin, avoid, revise: { html, instruction: `Contrôle qualité avant livraison. Corrige tous les points suivants sans rien dégrader par ailleurs :\n- ${todo.join("\n- ")}` } }));
          if (fixed) {
            const after = auditHtml(fixed, images, links);
            // La correction n'est gardée que si elle n'ajoute pas de défaut bloquant.
            if (after.filter((i) => i.critical).length <= issues.filter((i) => i.critical).length) {
              html = fixed;
              issues = after;
              corrected = true;
              if (Date.now() - started < 200_000) graded = (await grade(html)) ?? graded;
            }
          }
        }
        const blocked = issues.some((i) => i.critical);
        const direction = extractDirection(html);
        const concept = revise ? (existing?.content.concept ?? brief.text) : direction ? `${brief.text}\n\nDirection retenue : ${direction}` : brief.text;
        const content = {
          ...base,
          html: html.slice(0, 600_000),
          concept,
          qa: { score: graded?.score ?? null, detail: graded?.detail ?? {}, notes: [...issues.map((i) => i.text), ...(graded?.corrections ?? []).slice(0, corrected ? 3 : 6)], blocked, corrected },
        };
        const site = existing
          ? await repo.updateSite(existing.id, { content })
          : await repo.createSite({ prospectId, template, slug: `${slugify(`${prospect.name} ${prospect.city}`)}-${randomBytes(3).toString("hex")}`, content });
        // Seules les conceptions abouties sont décomptées.
        await repo.logDesign(revise ? "modification" : "conception").catch(() => undefined);
        send(`\n<!--DEVANTO:OK:${site.id}-->`);
      } catch (e) {
        const msg = e instanceof Anthropic.APIError ? `Service d'IA indisponible (${e.status ?? "réseau"}).` : "La conception a été interrompue.";
        send(`\n<!--DEVANTO:ERR:${msg}-->`);
      }
      controller.close();
    },
  });
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
}
