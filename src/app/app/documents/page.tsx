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
    <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8 lg:py-10">
      <h1 className="font-display text-3xl font-semibold text-encre">Devis et factures</h1>
      <p className="mt-2 max-w-2xl text-sm text-encre/60">
        Créez un devis depuis la fiche d&apos;un prospect, envoyez-le en un clic, puis transformez-le en facture. Une facture marquée payée fait passer
        le commerce dans vos clients.
      </p>
      <Link href="/app/entreprise" className={`${card} mt-5 flex flex-wrap items-center justify-between gap-3 p-4 transition hover:border-encre/30`}>
        <span>
          <span className="block font-semibold text-encre">Mon entreprise{issuerReady(issuer) ? ` : ${issuer!.name}` : ""}</span>
          <span className="block text-sm text-encre/60">
            {issuerReady(issuer) ? "Vos coordonnées sont reprises automatiquement sur chaque document." : "À renseigner une seule fois : nom, adresse, SIRET. Tous vos devis et factures les reprendront."}
          </span>
        </span>
        <span className="text-sm font-semibold text-cuivre-800">{issuerReady(issuer) ? "Modifier" : "Renseigner →"}</span>
      </Link>
      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className={`${card} group block p-4 transition hover:border-encre/30`} data-kpi-lien>
            <dt className="flex justify-between gap-2 text-xs font-semibold uppercase tracking-wide text-encre/55">{s.label}<span aria-hidden className="text-encre/35 group-hover:text-encre/70">→</span></dt>
            <dd className="mt-1 text-xl font-semibold text-encre">{s.value}</dd>
          </Link>
        ))}
      </dl>
      <nav className="mt-6 flex gap-2" aria-label="Type de document">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={t.id === "tous" ? "/app/documents" : `/app/documents?type=${t.id}`}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${tab === t.id ? "bg-[#7657ff]/30 text-white ring-1 ring-[#9580ff]/70" : "text-encre/65 ring-1 ring-encre/15 hover:text-encre"}`}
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
        <div className={`${card} mt-5 p-8 text-center`}>
          <p className="font-semibold text-encre">Aucun document pour le moment</p>
          <p className="mt-1 text-sm text-encre/60">Ouvrez la fiche d&apos;un prospect et cliquez sur « Créer un devis ».</p>
          <Link href="/app/prospects" className="mt-4 inline-block text-sm font-semibold text-cuivre-800 underline">Voir mes prospects</Link>
        </div>
      ) : (
        <ul className="mt-5 space-y-2">
          {docs.map((d) => (
            <li key={d.id}>
              <Link href={`/app/documents/${d.id}`} className={`${card} flex flex-wrap items-center justify-between gap-x-4 gap-y-1 p-4 transition hover:border-encre/30`}>
                <span className="min-w-0">
                  <span className="block font-semibold text-encre">{DOC_LABEL[d.kind]} {d.number}</span>
                  <span className="block truncate text-sm text-encre/60">{d.data.client.name || "Client à renseigner"} · {frDate(d.data.issuedAt)}</span>
                </span>
                <span className="flex items-center gap-3">
                  <span className="font-semibold text-encre">{money(d.total)}</span>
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
