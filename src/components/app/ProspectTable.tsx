"use client";

import { useStageLabels } from "./Stages";
import { useRouter } from "next/navigation";
import { Fragment, useMemo } from "react";
import { STATUS_STYLE } from "@/components/ui/styles";
import { fmtWhen, nextState, prioRank, PRIORITY_LABEL, PRIORITY_STYLE } from "@/lib/crm";
import { type Prospect } from "@/lib/types";
import { OpenBadge } from "./CompanyProfile";
import { isBooking } from "@/lib/platforms";
import { qualify } from "@/lib/qualify/score";
import { socialPresence, webState } from "@/lib/prospect-scope";

const QUALIF_STYLE = { elevee: "bg-sauge-100 text-sauge", moyenne: "bg-cuivre-100 text-cuivre-800", faible: "bg-encre/5 text-encre/55" } as const;

/** Priorité commerciale calculée, type d'entreprise s'il s'agit d'un réseau, et statut d'ouverture en direct. */
function Qualif({ p }: { p: Prospect }) {
  const q = qualify({ name: p.name, activity: p.activity, phone: p.phone, email: p.email, website: p.website, presence: p.presence, fictitious: p.fictitious });
  return (
    <span className="mt-1 flex flex-wrap items-center gap-1.5">
      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${QUALIF_STYLE[q.level]}`} data-qualif={q.level} title={`Score ${q.score}/100`}>{q.levelLabel}</span>
      {q.org.brand && <span className="rounded-full bg-encre/5 px-2 py-0.5 text-[11px] font-semibold text-encre/60">{q.org.label}</span>}
      <SiteChip p={p} />
      <BookingChip p={p} />
      {p.geo?.status === "a_verifier" && <span className="rounded-full bg-cuivre-100 px-2 py-0.5 text-[11px] font-semibold text-cuivre-800" data-commune-a-verifier>Commune à vérifier</span>}
      <OpenBadge p={p} />
    </span>
  );
}

/** Plateforme de réservation repérée (Planity, Salonkee…), pour la voir sans ouvrir la fiche. */
function BookingChip({ p }: { p: Prospect }) {
  const names = (p.presence.platforms ?? []).filter((x) => isBooking(x.name)).map((x) => x.name);
  if (!names.length && p.presence.siteCheck?.listing && isBooking(p.presence.siteCheck.listing)) names.push(p.presence.siteCheck.listing);
  if (!names.length) return null;
  return <span className="rounded-full bg-sauge-100 px-2 py-0.5 text-[11px] font-semibold text-sauge" data-chip-reservation title="Réservation en ligne">Réserve via {names.slice(0, 2).join(", ")}</span>;
}

/** Le commerce a-t-il un site ? Connu, trouvé par la recherche, absent après recherche, ou pas encore vérifié. */
function SiteChip({ p }: { p: Prospect }) {
  // Les deux familles de prospection : « Avec site internet » et « Sans site internet ».
  if (p.website) {
    return (
      <span className="rounded-full bg-ciel/10 px-2 py-0.5 text-[11px] font-semibold text-ciel-700" data-site="oui" data-categorie="avec" title={p.presence.siteCheck?.evidence ?? p.website}>
        Avec site internet{p.presence.siteStatus === "faible" ? " · à moderniser" : ""}
      </span>
    );
  }
  if (p.fictitious) return <span className="rounded-full bg-sauge-100 px-2 py-0.5 text-[11px] font-semibold text-sauge" data-site="non" data-categorie="sans">Sans site internet</span>;
  const social = socialPresence(p);
  const socialChip = social.length ? <span className="rounded-full bg-encre/5 px-2 py-0.5 text-[11px] font-semibold text-encre/60" data-social title="Présence sociale (pas un site officiel)">{social.join(" · ")}</span> : null;
  // « Aucun site officiel trouvé » est un signal de prospection, établi par une recherche aboutie ; sinon, à vérifier.
  if (webState(p) === "aucun") {
    return <><span className="rounded-full bg-sauge-100 px-2 py-0.5 text-[11px] font-semibold text-sauge" data-site="non" data-categorie="sans" title={`Aucun site officiel trouvé — recherche du ${new Date(p.presence.siteCheck!.at).toLocaleDateString("fr-FR")}`}>Sans site internet</span>{socialChip}</>;
  }
  return <><span className="rounded-full bg-encre/5 px-2 py-0.5 text-[11px] font-semibold text-encre/60" data-site="a-verifier" data-categorie="sans" title="Aucun site connu pour l'instant : la recherche d'un site officiel n'a pas encore abouti.">Sans site connu · à vérifier</span>{socialChip}</>;
}

function Next({ p, today }: { p: Prospect; today: string }) {
  const n = nextState(p, today);
  if (!n) return <span className="text-encre/35">—</span>;
  return (
    <span className={n.late ? "font-semibold text-alerte" : n.today ? "font-semibold text-cuivre-800" : "text-encre/70"}>
      {n.late && "⚑ "}{n.type} · {fmtWhen(n.date, n.time, today)}
    </span>
  );
}

/** Ordre de la liste : ce qui est dû aujourd'hui en tête, puis les affaires ouvertes, par priorité, puis par nom. */
export function sortProspects(prospects: Prospect[], today: string) {
  const closed = (p: Prospect) => p.status === "client" || p.status === "pas_interesse";
  const due = (p: Prospect) => {
    const n = nextState(p, today);
    return n && (n.late || n.today) ? 0 : 1;
  };
  return [...prospects].sort(
    (a, b) => due(a) - due(b) || Number(closed(a)) - Number(closed(b)) || prioRank(a) - prioRank(b) || a.name.localeCompare(b.name, "fr"),
  );
}

/** Regroupement par métier (le plus fourni d'abord), dans l'ordre de la liste. */
export function groupByTrade(rows: Prospect[]) {
  const m = new Map<string, Prospect[]>();
  rows.forEach((p) => m.set(p.activity || "Autre", [...(m.get(p.activity || "Autre") ?? []), p]));
  return [...m].sort((a, b) => b[1].length - a[1].length);
}

/** Liste des prospects : ce qui est dû aujourd'hui en tête, puis par priorité. */
export function ProspectTable({
  prospects,
  nameOf,
  team,
  grouped,
  limit = Infinity,
  onMore,
}: {
  prospects: Prospect[];
  nameOf: (id: string | null) => string | null;
  team: boolean;
  grouped: boolean;
  /** Lignes affichées (les totaux portent toujours sur toute la liste filtrée). */
  limit?: number;
  onMore?: () => void;
}) {
  const STATUS_LABEL = useStageLabels();
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const rows = useMemo(() => sortProspects(prospects, today), [prospects, today]);
  const shown = useMemo(() => rows.slice(0, limit), [rows, limit]);
  const groups = useMemo(() => {
    if (!grouped) return [["", shown] as const];
    return groupByTrade(shown);
  }, [shown, grouped]);
  const open = (p: Prospect) => router.push(`/app/prospects/${p.id}`);
  const cols = team ? 6 : 5;

  return (
    <>
      <div className="mt-4 hidden overflow-hidden rounded-2xl border border-encre/10 bg-white md:block" data-table>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-encre/10 bg-encre/[0.03] text-xs font-semibold tracking-wide text-encre/55 uppercase">
            <tr>
              <th className="px-4 py-3">Commerce</th>
              <th className="px-3 py-3">Priorité</th>
              <th className="px-3 py-3">Statut</th>
              {team && <th className="px-3 py-3">Responsable</th>}
              <th className="px-3 py-3">Prochaine étape</th>
              <th className="px-3 py-3">Contact</th>
            </tr>
          </thead>
          <tbody>
            {groups.map(([k, list]) => (
              <Fragment key={k}>
                {k && (
                  <tr className="border-b border-encre/10 bg-encre/[0.03]">
                    <td colSpan={cols} className="px-4 py-2 text-xs font-bold text-encre">
                      {k}<span className="ml-2 font-semibold text-encre/50">{list.length} prospect{list.length > 1 ? "s" : ""}</span>
                    </td>
                  </tr>
                )}
                {list.map((p) => (
                  <tr
                    key={p.id}
                    tabIndex={0}
                    onClick={() => open(p)}
                    onKeyDown={(e) => e.key === "Enter" && open(p)}
                    className="cursor-pointer border-b border-encre/5 transition last:border-0 hover:bg-cuivre/5 focus:bg-cuivre/5 focus:outline-none"
                  >
                    <td className="px-4 py-3">
                      <b className="block font-semibold text-encre">{p.name}</b>
                      <small className="text-xs text-encre/55">
                        {[p.activity, p.city, p.contactName].filter(Boolean).join(" · ")}
                      </small>
                      <Qualif p={p} />
                    </td>
                    <td className="px-3 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${PRIORITY_STYLE[p.priority]}`}>{PRIORITY_LABEL[p.priority]}</span></td>
                    <td className="px-3 py-3"><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${STATUS_STYLE[p.status]}`}>{STATUS_LABEL[p.status]}</span></td>
                    {team && <td className="px-3 py-3 text-encre/70">{nameOf(p.assignedTo) ?? <span className="text-encre/35">Non attribué</span>}</td>}
                    <td className="px-3 py-3"><Next p={p} today={today} /></td>
                    <td className="px-3 py-3 whitespace-nowrap tabular-nums text-encre/70">{p.phone ?? <span className="text-encre/35">—</span>}</td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-4 grid gap-2.5 md:hidden">
        {shown.map((p) => (
          <li key={p.id}>
            <button onClick={() => open(p)} className="w-full rounded-2xl border border-encre/10 bg-white p-3.5 text-left">
              <span className="flex items-center gap-2">
                <b className="grow font-semibold text-encre">{p.name}</b>
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${PRIORITY_STYLE[p.priority]}`}>{PRIORITY_LABEL[p.priority]}</span>
              </span>
              <span className="block text-xs text-encre/55">{p.activity} · {p.city}{p.phone ? ` · ${p.phone}` : ""}</span>
              <Qualif p={p} />
              <span className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                <span className={`rounded-full px-2.5 py-0.5 font-semibold ${STATUS_STYLE[p.status]}`}>{STATUS_LABEL[p.status]}</span>
                <Next p={p} today={today} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {shown.length < rows.length && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-sm text-encre/60" data-pagination>
          <span data-affiches={shown.length}>{shown.length.toLocaleString("fr-FR")} affichés sur {rows.length.toLocaleString("fr-FR")}</span>
          <button onClick={onMore} className="rounded-full border border-encre/20 bg-white px-4 py-1.5 font-semibold text-encre hover:border-encre/50" data-plus>Afficher 100 de plus</button>
        </div>
      )}
    </>
  );
}
