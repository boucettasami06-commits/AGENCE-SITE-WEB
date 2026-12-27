import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { aiEnabled } from "@/lib/config";
import { allow } from "@/lib/rate-limit";
import { getSession } from "@/lib/session";
import { meterAi } from "@/lib/costs/meter";
import { ART_DIRECTION } from "@/lib/sites/direction";

const Input = z.object({
  name: z.string().max(120),
  activity: z.string().max(80),
  city: z.string().max(80),
  template: z.enum(["restaurant", "coiffure", "artisan"]),
  notes: z.string().max(1500).optional(),
});

const Output = z.object({
  title: z.string().describe("Accroche principale du site, 4 à 9 mots"),
  intro: z.string().describe("Présentation de 50 à 80 mots, chaleureuse et concrète"),
  services: z
    .array(z.object({ name: z.string(), description: z.string(), price: z.string() }))
    .describe("3 ou 4 prestations typiques ; price peut être « Sur devis » ou laissé vide"),
});

/** Génère des textes de départ — uniquement si une clé API est configurée côté serveur. */
export async function POST(request: NextRequest) {
  if (!aiEnabled()) return NextResponse.json({ error: "La génération par IA n'est pas activée." }, { status: 404 });
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Non connecté" }, { status: 401 });
  // Chaque appel est facturé : jamais depuis un espace de démonstration, et plafonné par compte et par jour.
  if (session.demo) return NextResponse.json({ error: "La rédaction par IA n'est pas disponible dans un espace de démonstration." }, { status: 403 });
  if (!(await allow("ia", session.ownerId))) return NextResponse.json({ error: "Vous avez atteint le nombre de rédactions par IA pour aujourd'hui. Réessayez demain." }, { status: 429 });

  const parsed = Input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  const b = parsed.data;

  const client = new Anthropic();
  try {
    const response = await client.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      output_config: { format: zodOutputFormat(Output), effort: "low" },
      system: ART_DIRECTION,
      messages: [
        {
          role: "user",
          content: `Tu rédiges les textes d'un site vitrine d'une page pour un commerce local français.
Commerce : ${b.name}
Activité : ${b.activity} (modèle « ${b.template} »)
Ville : ${b.city}
${b.notes ? `Informations fournies par l'utilisateur : ${b.notes}` : ""}

Écris en français, ton sobre et chaleureux, sans superlatifs creux ni promesses invérifiables (pas d'années d'expérience, de récompenses ou d'avis inventés). Les prix doivent rester plausibles pour la ville ; si tu n'as pas d'information, propose des fourchettes « à partir de » ou « Sur devis ».`,
        },
      ],
    });
    await meterAi(session.ownerId, "textes", "claude-opus-5-5", response.usage);
    if (response.stop_reason === "refusal" || !response.parsed_output) {
      return NextResponse.json({ error: "L'IA n'a pas pu proposer de textes pour ce commerce." }, { status: 422 });
    }
    return NextResponse.json(response.parsed_output);
  } catch (e) {
    return NextResponse.json({ error: `Génération impossible : ${(e as Error).message}` }, { status: 502 });
  }
}
