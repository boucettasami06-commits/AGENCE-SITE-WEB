import { Kpi } from "@/components/app/CrmUi";
import type { Metadata } from "next";
import { LockedFeature, pageLock } from "@/components/billing/LockedFeature";
import Link from "next/link";
import { card } from "@/components/ui/styles";
import { issuerReady, DOC_LABEL, DOC_STATUS, DOC_STATUS_STYLE, frDate, money } from "@/lib/documents";
import { getRepo } from "@/lib/session";
import type { DocKind } from "@/lib/types";

export const metadata: Metadata = { title: "Devis et factures" };

const TABS: { id: "tous" | DocKind; label: string }[] = [
  { id: "tous", label: "Tous" },
  { id: "devis", label: "Devis" },
  { id: "facture", label: "Factures" },
];

export default async function DocumentsPage({ searchParams }: PageProps<"/app/documents">) {
  const lock = await pageLock("quotes");
  if (lock) return <LockedFeature {...lock} />;
  const sp = await searchParams;
  const tab = sp.type === "devis" || sp.type === "facture" ? sp.type : "tous";
  const { repo } = await getRepo();
  const [all, issuer] = await Promise.all([repo.listDocuments(), repo.getIssuer()]);
  // Filtre d'état venu d'un chiffre cliqué (« envoyes » : tout devis sorti du brouillon).
  const etat = typeof sp.etat === "string" && (sp.etat === "envoyes" || sp.etat in DOC_STATUS) ? sp.etat : null;
  const etatOk = (d: (typeof all)[number]) => !etat || (etat === "envoyes" ? d.status !== "brouillon" : d.status === etat);
  const docs = all.filter((d) => (tab === "tous" || d.kind === tab) && etatOk(d));
  const etatLabel = etat === "envoyes" ? "Envoyés" : etat ? DOC_STATUS[etat as keyof typeof DOC_STATUS] : null;
  const sum = (f: (d: (typeof all)[number]) => boolean) => all.filter(f).reduce((s, d) => s + d.total, 0);
  const stats = [
    { label: "Devis en attente", value: money(sum((d) => d.kind === "devis" && d.status === "envoye")), href: "/app/documents?type=devis&etat=envoye" },
    { label: "Devis acceptés", value: money(sum((d) => d.kind === "devis" && d.status === "accepte")), href: "/app/documents?type=devis&etat=accepte" },
    { label: "Factures à encaisser", value: money(sum((d) => d.kind === "facture" && d.status === "envoye")), href: "/app/documents?type=facture&etat=envoye" },
    { label: "Encaissé", value: money(sum((d) => d.kind === "facture" && d.status === "paye")), href: "/app/documents?type=facture&etat=paye" },
  ];
  return (
    <div className="px-[var(--marge)] pt-8 pb-24">
      <h1 className="font-display text-encre">Devis et factures</h1>
      <p className="mt-4 max-w-2xl text-[17px] leading-snug text-encre/80">
        Créez un devis depuis la fiche d&apos;un prospect, envoyez-le en un clic, puis transformez-le en facture. Une facture marquée payée fait passer
        le commerce dans vos clients.
      </p>
      <Link href="/app/entreprise" className={`${card} mt-10 flex flex-wrap items-center justify-between gap-3 py-4 transition-colors hover:border-cuivre`}>
        <span>
          <span className="block font-semibold text-encre">Mon entreprise{issuerReady(issuer) ? ` : ${issuer!.name}` : ""}</span>
          <span className="block text-sm text-encre/60">
            {issuerReady(issuer) ? "Vos coordonnées sont reprises automatiquement sur chaque document." : "À renseigner une seule fois : nom, adresse, SIRET. Tous vos devis et factures les reprendront."}
          </span>
        </span>
        <span className="text-sm font-semibold text-cuivre-800">{issuerReady(issuer) ? "Modifier" : "Renseigner →"}</span>
      </Link>
      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-4 sm:gap-x-6 lg:grid-cols-4">
        {stats.map((s) => <Kpi key={s.label} href={s.href} label={s.label} value={s.value} />)}
      </div>
      <nav className="mt-6 flex gap-2" aria-label="Type de document">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={t.id === "tous" ? "/app/documents" : `/app/documents?type=${t.id}`}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${tab === t.id ? "bg-encre text-ivoire" : "text-encre/65 ring-1 ring-encre/15 hover:text-encre"}`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {etatLabel && (
        <p className="mt-3 text-sm text-encre/65" data-filtre-etat>
          Filtre : <strong className="text-encre">{etatLabel}</strong> ·{" "}
          <Link href={tab === "tous" ? "/app/documents" : `/app/documents?type=${tab}`} className="font-semibold text-cuivre-800 underline">Tout afficher</Link>
        </p>
      )}
      {docs.length === 0 ? (
        <div className={`${card} mt-5 py-6`}>
          <p className="font-semibold text-encre">Aucun document pour le moment</p>
          <p className="mt-1 text-sm text-encre/60">Ouvrez la fiche d&apos;un prospect et cliquez sur « Créer un devis ».</p>
          <Link href="/app/prospects" className="mt-4 inline-block text-sm font-semibold text-cuivre-800 underline">Voir mes prospects</Link>
        </div>
      ) : (
        <ul className="mt-5 border-t border-encre">
          {docs.map((d) => (
            <li key={d.id}>
              <Link href={`/app/documents/${d.id}`} className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-encre/15 py-4 transition-colors hover:bg-ivoire-200`}>
                <span className="min-w-0">
                  <span className="block text-lg font-semibold tracking-[-0.02em] text-encre">{DOC_LABEL[d.kind]} {d.number}</span>
                  <span className="block truncate text-sm text-encre/60">{d.data.client.name || "Client à renseigner"} · {frDate(d.data.issuedAt)}</span>
                </span>
                <span className="flex items-center gap-3">
                  <span className="text-lg font-semibold tracking-[-0.02em] text-encre tabular-nums">{money(d.total)}</span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${DOC_STATUS_STYLE[d.status]}`}>{DOC_STATUS[d.status]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
