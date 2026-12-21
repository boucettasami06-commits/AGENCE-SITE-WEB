"use client";

import { errorText } from "@/lib/errors";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { activateClient, deactivateClient, updateProspect, type ActivationResult } from "@/app/actions";
import { DomainSection } from "@/components/app/DomainSection";
import { btn } from "@/components/ui/styles";
import { STEP_LABEL, stepOf } from "@/lib/domain-shared";
import type { Prospect, TeamMember } from "@/lib/types";

type SiteRef = { id: string; slug: string; published: boolean };
type Filter = "tous" | "actifs" | "inactifs";

/** Actif : site en ligne, ouvert aux moteurs de recherche, et nom de domaine connecté. */
const isActive = (c: Prospect) => Boolean(c.activatedAt) && c.domainStatus === "connecte";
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

function ClientCard({ c, site, memberName, origin, hostName }: { c: Prospect; site?: SiteRef; memberName: string | null; origin: string; hostName: string | null }) {
  const router = useRouter();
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
                  ? `${c.domain} : ${STEP_LABEL[stepOf(c.domainStatus) ?? "action"].toLowerCase()}.`
                  : "Aucun nom de domaine pour l'instant."
            }
          />
        </ul>

        <div className="space-y-4 rounded-xl border border-encre/10 bg-ivoire-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-encre/70">
              {!site?.published
                ? "Publiez le site de ce client depuis l'éditeur : la mise en ligne devient alors possible."
                : live
                  ? "Le site est en ligne et ouvert aux moteurs de recherche."
                  : "Mettre en ligne retire le bandeau de démonstration et ouvre le site aux moteurs de recherche."}
            </p>
            {site?.published &&
              (live ? (
                <button onClick={() => run(() => deactivateClient(c.id))} disabled={pending} className={btn.small}>Désactiver</button>
              ) : (
                <button onClick={() => run(() => activateClient(c.id))} disabled={pending} className={btn.copper}>{pending ? "En cours…" : "Mettre en ligne"}</button>
              ))}
          </div>
          {res?.message && <p role="status" className={`text-sm ${res.ok ? "text-encre/75" : "text-alerte"}`}>{res.message}</p>}
          <DomainSection
            compact
            prospectId={c.id}
            prospectName={c.name}
            initial={{ domain: c.domain, status: c.domainStatus, info: c.domainInfo ?? {} }}
            site={site ?? null}
            origin={origin}
            hostName={hostName}
          />
        </div>
      </div>
    </li>
  );
}

export function ClientBoard({
  clients,
  sites,
  members,
  origin,
  hostName,
}: {
  clients: Prospect[];
  sites: Record<string, SiteRef>;
  members: TeamMember[] | null;
  origin: string;
  /** Hébergeur des noms de domaine, si son accès est configuré. */
  hostName: string | null;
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
        Les prospects passés en « Client signé » arrivent ici. Un client est actif quand son site est en ligne, ouvert aux moteurs de recherche et relié à son nom de domaine.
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
          <p className="mt-2 text-encre/60">Passez un prospect en « Client signé » : il apparaîtra ici automatiquement.</p>
          <Link href="/app/prospects" className={`${btn.copper} mt-6`}>Voir mes prospects</Link>
        </div>
      ) : (
        <ul className="mt-5 grid gap-4">
          {visible.map((c) => (
            <ClientCard key={c.id} c={c} site={sites[c.id]} memberName={members?.find((m) => m.userId === c.assignedTo)?.name ?? null} origin={origin} hostName={hostName} />
          ))}
          {visible.length === 0 && <li className="py-10 text-center text-encre/50">Aucun client dans cette catégorie.</li>}
        </ul>
      )}
    </div>
  );
}
