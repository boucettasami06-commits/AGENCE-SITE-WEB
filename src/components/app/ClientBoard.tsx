"use client";

import { errorText } from "@/lib/errors";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { activateClient, checkClientDomain, deactivateClient, updateProspect, type ActivationResult } from "@/app/actions";
import { btn, input } from "@/components/ui/styles";
import type { Prospect, TeamMember } from "@/lib/types";

type SiteRef = { id: string; slug: string; published: boolean };
type Filter = "tous" | "actifs" | "inactifs";

/** Actif : site en ligne, ouvert aux moteurs de recherche, et nom de domaine connecté. */
const isActive = (c: Prospect) => Boolean(c.activatedAt) && c.domainStatus === "connecte";
const suggest = (name: string) =>
  `${name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/&/g, " et ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40)}.fr`;

function Step({ state, label, detail }: { state: "ok" | "wait" | "off"; label: string; detail: string }) {
  const dot = state === "ok" ? "bg-emerald-400 text-emerald-950" : state === "wait" ? "bg-amber-300 text-amber-950" : "bg-encre/10 text-encre/50";
  return (
    <li className="flex items-start gap-3">
      <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${dot}`}>{state === "ok" ? "✓" : state === "wait" ? "…" : "·"}</span>
      <span>
        <span className="block text-sm font-semibold text-encre">{label}</span>
        <span className="block text-xs leading-relaxed text-encre/60">{detail}</span>
      </span>
    </li>
  );
}

function ClientCard({ c, site, memberName, domainsEnabled }: { c: Prospect; site?: SiteRef; memberName: string | null; domainsEnabled: boolean }) {
  const router = useRouter();
  const [domain, setDomain] = useState(c.domain ?? suggest(c.name));
  const [res, setRes] = useState<ActivationResult | null>(null);
  const [pending, start] = useTransition();
  const live = Boolean(c.activatedAt);
  const active = isActive(c);
  const publicUrl = c.domainStatus === "connecte" && c.domain ? `https://${c.domain}` : site ? `/s/${site.slug}` : null;

  const run = (fn: () => Promise<ActivationResult | void>) =>
    start(async () => {
      setRes(null);
      try {
        const r = await fn();
        if (r) setRes(r);
        router.refresh();
      } catch (e) {
        setRes({ ok: false, message: errorText(e) });
      }
    });

  return (
    <li className="rounded-2xl border border-encre/10 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/app/prospects/${c.id}`} className="text-lg font-semibold text-encre hover:underline">{c.name}</Link>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${active ? "bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-400/40" : "bg-encre/10 text-encre/70 ring-1 ring-encre/15"}`}>
              {active ? "Actif" : "Pas actif"}
            </span>
          </div>
          <p className="text-sm text-encre/60">
            {c.activity} · {c.city}{c.phone ? ` · ${c.phone}` : ""}{memberName ? ` · suivi par ${memberName}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {publicUrl && site?.published && <a href={publicUrl} target="_blank" rel="noreferrer" className={btn.small}>Voir le site ↗</a>}
          {site ? (
            <Link href={`/app/sites/${site.id}`} className={btn.small}>Modifier le site</Link>
          ) : (
            <Link href={`/app/prospects/${c.id}/demo`} className={btn.small}>Créer le site</Link>
          )}
          <Link href={`/app/prospects/${c.id}`} className={btn.small}>Devis et factures</Link>
          <button
            onClick={() => run(async () => void (await updateProspect(c.id, { status: "r3" })))}
            disabled={pending}
            className={btn.small}
            title="Annuler le passage en client"
          >
            Remettre en prospect
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        <ul className="space-y-3">
          <Step
            state={live ? "ok" : "off"}
            label="Hébergement"
            detail={live ? "Le site est en ligne, sans bandeau de démonstration, avec connexion sécurisée (https)." : "Le site n'est visible qu'en démonstration."}
          />
          <Step
            state={live ? "ok" : "off"}
            label="Référencement"
            detail={live ? "Site ouvert à Google : titre, description, données d'entreprise locale et plan du site sont générés. Le classement dépend ensuite de Google." : "Le site est masqué des moteurs de recherche tant qu'il n'est pas activé."}
          />
          <Step
            state={c.domainStatus === "connecte" ? "ok" : c.domain ? "wait" : "off"}
            label="Nom de domaine"
            detail={
              c.domainStatus === "connecte"
                ? `${c.domain} est connecté au site.`
                : c.domain
                  ? domainsEnabled
                    ? `${c.domain} est rattaché, en attente du réglage DNS.`
                    : `${c.domain} est noté, mais la connexion automatique n'est pas configurée sur cette installation.`
                  : "Aucun nom de domaine pour l'instant."
            }
          />
        </ul>

        <div className="rounded-xl border border-encre/10 bg-ivoire-50 p-4">
          {!site?.published ? (
            <p className="text-sm text-encre/70">Publiez le site de ce client depuis l&apos;éditeur : l&apos;activation devient alors possible.</p>
          ) : c.domainStatus === "connecte" && live ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-encre/70">Tout est en place pour ce client.</p>
              <button onClick={() => run(() => deactivateClient(c.id))} disabled={pending} className={btn.small}>Désactiver</button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                run(() => activateClient(c.id, domain));
              }}
            >
              <label htmlFor={`domaine-${c.id}`} className="mb-1.5 block text-xs font-semibold tracking-wide text-encre/60 uppercase">Nom de domaine du client</label>
              <div className="flex flex-wrap gap-2">
                <input id={`domaine-${c.id}`} value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="salon-alma.fr" className={`${input} min-w-0 flex-1`} autoComplete="off" spellCheck={false} />
                <button disabled={pending} className={btn.copper}>{pending ? "En cours…" : live ? "Connecter le domaine" : "Activer le client"}</button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-encre/55">
                L&apos;activation met le site en ligne, l&apos;ouvre aux moteurs de recherche et connecte le nom de domaine. S&apos;il est libre, son prix vous est indiqué avant tout achat.
              </p>
              {live && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {c.domain && c.domainStatus === "en_attente" && domainsEnabled && (
                    <button type="button" onClick={() => run(() => checkClientDomain(c.id))} disabled={pending} className={btn.small}>Vérifier la connexion</button>
                  )}
                  <button type="button" onClick={() => run(() => deactivateClient(c.id))} disabled={pending} className={btn.small}>Désactiver</button>
                </div>
              )}
            </form>
          )}

          {res?.quote && (
            <div className="mt-3 rounded-xl border border-cuivre/40 bg-cuivre-100 p-3 text-sm text-encre">
              <p>
                <strong>{res.quote.domain}</strong> est libre : <strong>{res.quote.price.toFixed(2)} $</strong> pour un an
                {res.quote.renewal != null ? `, puis ${res.quote.renewal.toFixed(2)} $ par an (renouvellement automatique)` : ""}. L&apos;achat est immédiat, non remboursable, et facturé sur le compte d&apos;hébergement de la plateforme.
              </p>
              <button onClick={() => run(() => activateClient(c.id, res.quote!.domain, res.quote!.price))} disabled={pending} className={`${btn.copper} mt-3`}>
                Acheter ce nom de domaine et activer
              </button>
            </div>
          )}
          {res?.message && <p role="status" className={`mt-3 text-sm ${res.ok ? "text-encre/75" : "text-alerte"}`}>{res.message}</p>}
          {c.domain && c.domainStatus === "en_attente" && domainsEnabled && (
            <p className="mt-3 text-xs leading-relaxed text-encre/55">
              Réglage DNS à faire chez le registraire du domaine : un enregistrement <strong>A</strong> pour <code>{c.domain}</code> vers <code>76.76.21.21</code>, et un <strong>CNAME</strong> pour <code>www</code> vers <code>cname.vercel-dns.com</code>.
            </p>
          )}
        </div>
      </div>
    </li>
  );
}

export function ClientBoard({
  clients,
  sites,
  members,
  domainsEnabled,
}: {
  clients: Prospect[];
  sites: Record<string, SiteRef>;
  members: TeamMember[] | null;
  domainsEnabled: boolean;
}) {
  const [filter, setFilter] = useState<Filter>("tous");
  const actifs = clients.filter(isActive).length;
  const visible = clients.filter((c) => filter === "tous" || (filter === "actifs") === isActive(c));
  const tabs: { id: Filter; label: string; n: number }[] = [
    { id: "tous", label: "Tous", n: clients.length },
    { id: "actifs", label: "Actifs", n: actifs },
    { id: "inactifs", label: "Pas actifs", n: clients.length - actifs },
  ];
  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <h1 className="font-display text-3xl text-encre">Clients</h1>
      <p className="mt-1 max-w-2xl text-encre/60">
        Les prospects passés en « Payé » arrivent ici. Un client est actif quand son site est en ligne, ouvert aux moteurs de recherche et relié à son nom de domaine.
      </p>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Filtrer les clients">
        {tabs.map((t) => {
          const on = filter === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={on}
              onClick={() => setFilter(t.id)}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${on ? "border-encre bg-encre text-ivoire" : "border-encre/15 bg-white text-encre/70 hover:border-encre/40"}`}
            >
              {t.label}
              <span className={`rounded-full px-1.5 text-xs tabular-nums ${on ? "bg-ivoire/20" : "bg-encre/5"}`}>{t.n}</span>
            </button>
          );
        })}
      </div>

      {clients.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-encre/20 bg-white/50 px-6 py-16 text-center">
          <p className="font-display text-2xl text-encre">Aucun client pour l&apos;instant</p>
          <p className="mt-2 text-encre/60">Passez un prospect en « Payé » : il apparaîtra ici automatiquement.</p>
          <Link href="/app/prospects" className={`${btn.copper} mt-6`}>Voir mes prospects</Link>
        </div>
      ) : (
        <ul className="mt-5 grid gap-4">
          {visible.map((c) => (
            <ClientCard key={c.id} c={c} site={sites[c.id]} memberName={members?.find((m) => m.userId === c.assignedTo)?.name ?? null} domainsEnabled={domainsEnabled} />
          ))}
          {visible.length === 0 && <li className="py-10 text-center text-encre/50">Aucun client dans cette catégorie.</li>}
        </ul>
      )}
    </div>
  );
}
