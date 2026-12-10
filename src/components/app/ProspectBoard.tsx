"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { updateProspect } from "@/app/actions";
import { btn, STATUS_STYLE } from "@/components/ui/styles";
import { PIPELINE, STATUSES, type Prospect, type ProspectStatus, type TeamMember } from "@/lib/types";

const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

export function ProspectBoard({
  prospects,
  sites,
  meId,
  members,
  initialMember,
}: {
  prospects: Prospect[];
  sites: Record<string, { id: string; slug: string; published: boolean }>;
  meId: string;
  /** Membres de l'équipe, ou null si l'utilisateur travaille seul. */
  members: TeamMember[] | null;
  initialMember: string | null;
}) {
  const [filter, setFilter] = useState<ProspectStatus | "tous">("tous");
  const [query, setQuery] = useState("");
  const [list, setItems] = useState(prospects);
  // Un prospect payé quitte le suivi : il est dans « Clients ».
  const all = useMemo(() => list.filter((p) => p.status !== "client"), [list]);
  /** Espace affiché : un membre, « tous » ou « aucun » (non attribués). */
  const [space, setSpace] = useState<string>(members ? (initialMember ?? meId) : "tous");
  const items = useMemo(
    () => (space === "tous" ? all : all.filter((p) => (space === "aucun" ? !p.assignedTo : p.assignedTo === space))),
    [all, space],
  );
  const nameOf = (id: string | null) => members?.find((m) => m.userId === id)?.name ?? null;
  const spaceName = nameOf(space);
  const [, start] = useTransition();
  const today = new Date().toISOString().slice(0, 10);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((p) => (filter === "tous" || p.status === filter) && (!q || `${p.name} ${p.city} ${p.activity}`.toLowerCase().includes(q)));
  }, [items, filter, query]);

  const setStatus = (id: string, status: ProspectStatus) => {
    setItems((list) => list.map((p) => (p.id === id ? { ...p, status } : p)));
    start(async () => {
      await updateProspect(id, { status });
    });
  };

  const assign = (id: string, assignedTo: string | null) => {
    setItems((list) => list.map((p) => (p.id === id ? { ...p, assignedTo } : p)));
    start(async () => {
      await updateProspect(id, { assignedTo });
    });
  };

  const paid = list.length - all.length;

  const heading = !members
    ? "Suivi des prospects"
    : space === meId
      ? `Espace de ${spaceName ?? "vous"}`
      : space === "tous"
        ? "Toute l'équipe"
        : space === "aucun"
          ? "Prospects non attribués"
          : `Espace de ${spaceName}`;

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-encre">{heading}</h1>
          <p className="mt-1 text-encre/60">
            {members && space === meId ? "Vos prospects à appeler et à suivre." : "Du premier repérage à la signature."}
          </p>
        </div>
        <Link href="/app/explorer" className={btn.primary}>+ Trouver des commerces</Link>
      </div>

      {members && (
        <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Espaces de l'équipe">
          {[
            ...members.map((m) => ({ id: m.userId, label: m.userId === meId ? `${m.name} (moi)` : m.name })),
            { id: "tous", label: "Toute l'équipe" },
            { id: "aucun", label: "Non attribués" },
          ].map((t) => {
            const n = t.id === "tous" ? all.length : all.filter((p) => (t.id === "aucun" ? !p.assignedTo : p.assignedTo === t.id)).length;
            const on = space === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={on}
                onClick={() => setSpace(t.id)}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${on ? "border-encre bg-encre text-ivoire" : "border-encre/15 bg-white text-encre/70 hover:border-encre/40"}`}
              >
                {t.label}
                <span className={`rounded-full px-1.5 text-xs tabular-nums ${on ? "bg-ivoire/20" : "bg-encre/5"}`}>{n}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {PIPELINE.map((s) => {
          const n = items.filter((p) => p.status === s.id).length;
          const on = filter === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setFilter(on ? "tous" : s.id)}
              className={`rounded-2xl border p-4 text-left transition ${on ? "border-cuivre bg-white shadow-md" : "border-encre/10 bg-white/60 hover:bg-white"}`}
            >
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_STYLE[s.id]}`}>{s.label}</span>
              <p className="mt-3 font-display text-3xl text-encre tabular-nums">{n}</p>
              <p className="text-xs text-encre/50">{s.hint}</p>
            </button>
          );
        })}
      </div>
      {paid > 0 && (
        <p className="mt-3 text-sm text-encre/60">
          {paid} prospect{paid > 1 ? "s" : ""} payé{paid > 1 ? "s" : ""} : <Link href="/app/clients" className="font-semibold text-cuivre-800 underline underline-offset-2">voir dans Clients</Link>
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un nom, une ville…"
          className="w-full max-w-xs rounded-full border border-encre/15 bg-white px-4 py-2 text-sm outline-none focus:border-cuivre"
        />
        {filter !== "tous" && (
          <button onClick={() => setFilter("tous")} className="text-sm font-semibold text-cuivre-800 hover:underline">
            Afficher tous les statuts
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-encre/20 bg-white/50 px-6 py-16 text-center">
          <p className="font-display text-2xl text-encre">{members && all.length > 0 ? "Aucun prospect dans cet espace" : "Aucun prospect pour l'instant"}</p>
          <p className="mt-2 text-encre/60">Enregistrez des commerces depuis l&apos;explorateur : ils apparaîtront ici.</p>
          <Link href="/app/explorer" className={`${btn.copper} mt-6`}>Ouvrir l&apos;explorateur</Link>
        </div>
      ) : (
        <ul className="mt-4 grid gap-3">
          {visible.map((p) => {
            const site = sites[p.id];
            const late = p.followUpDate && p.followUpDate <= today && p.status !== "client";
            return (
              <li key={p.id} className="grid gap-3 rounded-2xl border border-encre/10 bg-white p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:px-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/app/prospects/${p.id}`} className="font-semibold text-encre hover:text-cuivre-800 hover:underline">
                      {p.name}
                    </Link>
                    {p.fictitious && <span className="rounded bg-encre/5 px-1.5 py-0.5 text-[10px] font-bold text-encre/60 uppercase">Fictif</span>}
                    {!p.website && <span className="text-xs text-cuivre-800">Aucun site détecté</span>}
                  </div>
                  <p className="text-sm text-encre/60">{p.activity} · {p.city}{p.phone ? ` · ${p.phone}` : ""}</p>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs text-encre/55">
                    {p.followUpDate && (
                      <span className={late ? "font-semibold text-alerte" : ""}>
                        {late ? "⚑ Relance due le " : "Relance le "}{fmt(p.followUpDate)}
                      </span>
                    )}
                    {site ? (
                      site.published ? (
                        <a href={`/s/${site.slug}`} target="_blank" rel="noreferrer" className="text-encre-600 underline underline-offset-2">Démo publiée ↗</a>
                      ) : (
                        <span>Démo en brouillon</span>
                      )
                    ) : (
                      <span>Pas encore de démo</span>
                    )}
                    {p.notes && <span className="max-w-xs truncate italic">« {p.notes} »</span>}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {p.phone && (
                    <a href={`tel:${p.phone.replace(/[^\d+]/g, "")}`} className={`${btn.small} border-sauge/40 bg-sauge-100 text-sauge`}>
                      ☎ Appeler
                    </a>
                  )}
                  {members && (
                    <select
                      aria-label={`Prospecteur de ${p.name}`}
                      value={p.assignedTo ?? ""}
                      onChange={(e) => assign(p.id, e.target.value || null)}
                      className="rounded-full border-0 bg-white px-3 py-1.5 text-xs font-semibold text-encre ring-1 ring-encre/15"
                    >
                      <option value="">Non attribué</option>
                      {members.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
                    </select>
                  )}
                  <select
                    aria-label={`Statut de ${p.name}`}
                    value={p.status}
                    onChange={(e) => setStatus(p.id, e.target.value as ProspectStatus)}
                    className={`rounded-full border-0 px-3 py-1.5 text-xs font-semibold ring-1 ring-encre/10 ${STATUS_STYLE[p.status]}`}
                  >
                    {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                  {site ? (
                    <Link href={`/app/sites/${site.id}`} className={btn.small}>Modifier la démo</Link>
                  ) : (
                    <Link href={`/app/prospects/${p.id}/demo`} className={`${btn.small} border-cuivre/40 text-cuivre-800`}>Créer une démo</Link>
                  )}
                  <Link href={`/app/prospects/${p.id}`} className={btn.small}>Fiche</Link>
                </div>
              </li>
            );
          })}
          {visible.length === 0 && <li className="py-10 text-center text-encre/50">Aucun prospect ne correspond à ce filtre.</li>}
        </ul>
      )}
    </div>
  );
}
