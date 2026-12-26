import type { Metadata } from "next";
import { AccountDeletion } from "@/components/app/AccountDeletion";
import { DataExport } from "@/components/app/DataExport";
import { IssuerForm } from "@/components/app/IssuerForm";
import { EMPTY_ISSUER } from "@/lib/documents";
import { getRepo } from "@/lib/session";
import { BackButton } from "@/components/ui/BackButton";

export const metadata: Metadata = { title: "Mon entreprise" };

export default async function CompanyPage({ searchParams }: PageProps<"/app/entreprise">) {
  const sp = await searchParams;
  const doc = typeof sp.retour === "string" && /^[0-9a-f-]{36}$/i.test(sp.retour) ? sp.retour : null;
  const { session, repo } = await getRepo();
  const issuer = (await repo.getIssuer()) ?? { ...EMPTY_ISSUER, email: session.email ?? "" };
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8 lg:py-10">
      <BackButton href={doc ? `/app/documents/${doc}` : "/app/documents"} />
      <h1 className="mt-3 font-display text-3xl font-semibold text-encre">Paramètres de mon entreprise</h1>
      <p className="mt-2 max-w-2xl text-sm text-encre/60">
        Renseignez vos coordonnées une seule fois. Elles apparaissent ensuite automatiquement sur chaque devis et chaque facture, sans rien retaper.
      </p>
      <IssuerForm initial={issuer} back={doc ? `/app/documents/${doc}` : null} />
      <DataExport />
      <AccountDeletion demo={session.demo} />
    </div>
  );
}
