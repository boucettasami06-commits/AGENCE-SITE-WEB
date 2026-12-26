import { NextResponse, type NextRequest } from "next/server";
import { mailEnabled, sendMail } from "@/lib/mail";
import { allow, clientIp, ipMark, TOO_MANY } from "@/lib/rate-limit";
import { getPublishedSite } from "@/lib/session";
import { storeSiteRequest } from "@/lib/site-public";
import { cleanRequest, REQUEST_LABEL } from "@/lib/site-request";

const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i;

/**
 * Demande envoyée depuis le formulaire d'un site en ligne. Elle est enregistrée pour le compte qui gère le site et,
 * si l'envoi d'e-mails est configuré, transmise au commerçant. La réponse dit ce qui a été fait : le site n'annonce
 * jamais un envoi qui n'a pas eu lieu.
 */
export async function POST(request: NextRequest) {
  // Même origine uniquement : le formulaire du site lui-même.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return NextResponse.json({ error: "Demande refusée." }, { status: 403 });
  if (!(await allow("demande", ipMark(clientIp(request.headers))))) return NextResponse.json({ error: TOO_MANY }, { status: 429 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const slug = typeof body?.slug === "string" ? body.slug : "";
  // Champ invisible pour les visiteurs : rempli, c'est un robot. On répond comme si de rien n'était.
  if (typeof body?.site_web === "string" && body.site_web.trim()) return NextResponse.json({ stored: true, mailed: true });
  const input = cleanRequest(body);
  if (!input) return NextResponse.json({ error: "Demande incomplète." }, { status: 400 });

  const site = await getPublishedSite(slug).catch(() => null);
  if (!site) return NextResponse.json({ error: "Site introuvable." }, { status: 404 });
  // Démonstration ou commerce fictif : rien n'est enregistré ni envoyé.
  if (!site.live || site.content.fictitious) return NextResponse.json({ stored: false, mailed: false });

  const to = site.content.contact.email.trim();
  let mailed = false;
  if (mailEnabled() && EMAIL.test(to)) {
    const label = REQUEST_LABEL[input.mode] ?? "Message";
    mailed = await sendMail({
      to,
      subject: `${label} — ${input.name || input.contact}`,
      paragraphs: [
        `Une demande vient d'être envoyée depuis votre site.`,
        [input.name && `Nom : ${input.name}`, input.contact && `Contact : ${input.contact}`].filter(Boolean).join("\n"),
        input.lines.join("\n"),
        "Répondez directement à cette personne avec les coordonnées ci-dessus.",
      ].filter(Boolean),
      fromName: site.content.businessName,
      ...(EMAIL.test(input.contact) && { replyTo: input.contact }),
    })
      .then(() => true)
      .catch(() => false);
  }
  const stored = await storeSiteRequest(slug, input, mailed);
  return NextResponse.json({ stored, mailed });
}
