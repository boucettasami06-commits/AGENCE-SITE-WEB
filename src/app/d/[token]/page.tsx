import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Ciel } from "@/components/galactic/Ciel";
import { DocPublicBar } from "@/components/docs/DocPublicBar";
import { DocSheet } from "@/components/docs/DocSheet";
import { DOC_LABEL } from "@/lib/documents";
import { publicDocs } from "@/lib/session";

export const dynamic = "force-dynamic";

async function load(token: string) {
  if (!/^[A-Za-z0-9_-]{24,64}$/.test(token)) return null;
  return publicDocs().get(token);
}

export async function generateMetadata({ params }: PageProps<"/d/[token]">): Promise<Metadata> {
  const doc = await load((await params).token);
  return {
    title: doc ? `${DOC_LABEL[doc.kind]} ${doc.number}${doc.data.issuer.name ? ` — ${doc.data.issuer.name}` : ""}` : "Document introuvable",
    robots: { index: false, follow: false },
  };
}

export default async function PublicDocPage({ params }: PageProps<"/d/[token]">) {
  const { token } = await params;
  const doc = await load(token);
  if (!doc) notFound();
  return (
    <main className="doc-page dv-cosmos gx font-ui">
      <div className="no-print"><Ciel /></div>
      <DocPublicBar token={token} canAccept={doc.kind === "devis" && doc.status === "envoye"} />
      <DocSheet doc={doc} />
    </main>
  );
}
