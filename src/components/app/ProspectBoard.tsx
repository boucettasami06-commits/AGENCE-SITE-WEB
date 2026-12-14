"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { updateProspect } from "@/app/actions";
import { btn, STATUS_STYLE } from "@/components/ui/styles";
import { STATUSES, type Prospect, type ProspectStatus, type TeamMember } from "@/lib/types";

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
  const [query, setQuery] = useState("");
  const [list, setItems] = useState(prospects);
  const all = list;
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<ProspectStatus | null>(null);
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
    return items.filter((p) => (!q || `${p.name} ${p.city} ${p.activity}`.toLowerCase().includes(q)));
  }, [items, query]);

  const setStatus = (id: string, status: ProspectStatus) => {
    if (list.find((p) => p.id === id)?.status === status) return;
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

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un nom, une ville…"
          className="w-full max-w-xs rounded-full border border-encre/15 bg-white px-4 py-2 text-sm outline-none focus:border-cuivre"
        />
        <p className="text-xs text-encre/50">Glissez une carte d&apos;une colonne à l&apos;autre, ou changez son statut sur la carte.</p>
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-encre/20 bg-white/50 px-6 py-16 text-center">
          <p className="font-display text-2xl text-encre">{members && all.length > 0 ? "Aucun prospect dans cet espace" : "Aucun prospect pour l'instant"}</p>
          <p className="mt-2 text-encre/60">Enregistrez des commerces depuis l&apos;explorateur : ils apparaîtront ici.</p>
          <Link href="/app/explorer" className={`${btn.copper} mt-6`}>Ouvrir l&apos;explorateur</Link>
        </div>
      ) : (
        <div className="-mx-4 mt-4 overflow-x-auto px-4 pb-4 sm:-mx-8 sm:px-8" data-board>
          <div className="grid min-w-max grid-flow-col auto-cols-[16rem] items-start gap-2.5 xl:min-w-0 xl:grid-flow-row xl:auto-cols-auto xl:grid-cols-6">
            {STATUSES.map((col) => {
              const cards = visible.filter((p) => p.status === col.id);
              const hot = over === col.id && dragId !== null;
              return (
                <section
                  key={col.id}
                  data-col={col.id}
                  aria-label={col.label}
                  onDragOver={(e) => {
                    if (!dragId) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    if (over !== col.id) setOver(col.id);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const id = dragId ?? e.dataTransfer.getData("text/plain");
                    if (id) setStatus(id, col.id);
                    setDragId(null);
                    setOver(null);
                  }}
                  className={`flex min-h-[14rem] min-w-0 flex-col rounded-2xl border p-2 transition ${hot ? "border-cuivre bg-cuivre/10" : "border-encre/10 bg-encre/[0.035]"}`}
                >
                  <header className="flex items-center gap-2 px-1.5 pt-1 pb-2.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[col.id]}`}>{col.label}</span>
                    <span className="text-xs font-semibold text-encre/50 tabular-nums">{cards.length}</span>
                    {col.id === "client" && (
                      <Link href="/app/clients" className="ml-auto text-xs font-semibold text-cuivre-800 hover:underline">Clients →</Link>
                    )}
                  </header>
                  <ul className="grid min-w-0 gap-2">
                    {cards.map((p) => {
                      const site = sites[p.id];
                      const closed = p.status === "client" || p.status === "pas_interesse";
                      const late = p.followUpDate && p.followUpDate <= today && !closed;
                      return (
                        <li
                          key={p.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("text/plain", p.id);
                            e.dataTransfer.effectAllowed = "move";
                            setDragId(p.id);
                          }}
                          onDragEnd={() => {
                            setDragId(null);
                            setOver(null);
                          }}
                          className={`min-w-0 cursor-grab rounded-xl border border-encre/10 bg-white p-3 shadow-[0_1px_2px_rgb(20_33_61/0.06)] active:cursor-grabbing ${dragId === p.id ? "opacity-40" : ""} ${p.status === "pas_interesse" ? "opacity-75" : ""}`}
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Link href={`/app/prospects/${p.id}`} draggable={false} className="font-semibold leading-snug text-encre hover:text-cuivre-800 hover:underline">
                              {p.name}
                            </Link>
                            {p.fictitious && <span className="rounded bg-encre/5 px-1.5 py-0.5 text-[10px] font-bold text-encre/60 uppercase">Fictif</span>}
                          </div>
                          <p className="mt-0.5 text-xs text-encre/60">{p.activity} · {p.city}</p>
                          {p.phone && <p className="text-xs text-encre/60 tabular-nums">{p.phone}</p>}
                          <div className="mt-1.5 grid gap-0.5 text-xs text-encre/55">
                            {p.followUpDate && !closed && (
                              <span className={late ? "font-semibold text-alerte" : ""}>
                                {late ? "⚑ Relance due le " : "Relance le "}{fmt(p.followUpDate)}
                              </span>
                            )}
                            {site ? (
                              site.published ? (
                                <a href={`/s/${site.slug}`} target="_blank" rel="noreferrer" draggable={false} className="text-encre-600 underline underline-offset-2">Démo publiée ↗</a>
                              ) : (
                                <span>Démo en brouillon</span>
                              )
                            ) : (
                              <span>Pas encore de démo</span>
                            )}
                            {members && space === "tous" && <span>{nameOf(p.assignedTo) ?? "Non attribué"}</span>}
                            {p.notes && <span className="truncate italic">« {p.notes} »</span>}
                          </div>
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                            <select
                              aria-label={`Statut de ${p.name}`}
                              value={p.status}
                              onChange={(e) => setStatus(p.id, e.target.value as ProspectStatus)}
                              className={`w-full rounded-full border-0 px-2.5 py-1.5 text-xs font-semibold ring-1 ring-encre/10 ${STATUS_STYLE[p.status]}`}
                            >
                              {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                            </select>
                            {p.phone && (
                              <a href={`tel:${p.phone.replace(/[^\d+]/g, "")}`} draggable={false} className={`${btn.small} border-sauge/40 bg-sauge-100 text-sauge`}>
                                ☎ Appeler
                              </a>
                            )}
                            {site ? (
                              <Link href={`/app/sites/${site.id}`} draggable={false} className={btn.small}>Démo</Link>
                            ) : (
                              <Link href={`/app/prospects/${p.id}/demo`} draggable={false} className={`${btn.small} border-cuivre/40 text-cuivre-800`}>Créer une démo</Link>
                            )}
                            <Link href={`/app/prospects/${p.id}`} draggable={false} className={btn.small}>Fiche</Link>
                          </div>
                          {members && (
                            <select
                              aria-label={`Prospecteur de ${p.name}`}
                              value={p.assignedTo ?? ""}
                              onChange={(e) => assign(p.id, e.target.value || null)}
                              className="mt-2 w-full rounded-full border-0 bg-white px-3 py-1.5 text-xs font-semibold text-encre ring-1 ring-encre/15"
                            >
                              <option value="">Non attribué</option>
                              {members.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
                            </select>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  {cards.length === 0 && (
                    <p className="grid flex-1 place-items-center rounded-xl border border-dashed border-encre/15 px-3 py-6 text-center text-xs text-encre/45">{col.hint}</p>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
