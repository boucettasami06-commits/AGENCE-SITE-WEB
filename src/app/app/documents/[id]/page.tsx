import type { Metadata } from "next";
import { LockedFeature, pageLock } from "@/components/billing/LockedFeature";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { DocEditor } from "@/components/app/DocEditor";
import { mailEnabled } from "@/lib/mail";
import { getRepo, sandbox } from "@/lib/session";

export const metadata: Metadata = { title: "Devis et factures" };

export default async function DocumentPage({ params }: PageProps<"/app/documents/[id]">) {
  const lock = await pageLock("quotes");
  if (lock) return <LockedFeature {...lock} />;
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { session, repo } = await getRepo();
  const doc = await repo.getDocument(id);
  if (!doc) notFound();
  const prospect = doc.prospectId ? await repo.getProspect(doc.prospectId) : null;
  const h = await headers();
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    `${h.get("x-forwarded-proto") ?? "http"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  // Envoi direct depuis l'outil : seulement si le service d'e-mails est réglé, et jamais pour un compte de démo.
  return <DocEditor key={doc.id} doc={doc} origin={origin} prospectName={prospect?.name ?? null} directMail={mailEnabled() && !sandbox(session)} />;
}
