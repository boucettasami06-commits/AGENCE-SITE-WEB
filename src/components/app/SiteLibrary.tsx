"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { deleteDemo } from "@/app/actions";
import { Empty } from "@/components/app/CrmUi";
import { btn } from "@/components/ui/styles";
import { errorText } from "@/lib/errors";

export interface LibrarySite {
  id: string;
  slug: string;
  prospectId: string;
  /** Nom de l'entreprise (celui de la démo, sinon celui de la fiche). */
  name: string;
  /** Nom du prospect : son contact s'il est renseigné. */
  contact: string | null;
  city: string;
  activity: string;
  photo: string | null;
  /** Titre principal et couleur de la démo, pour sa miniature. */
  title: string;
  color: string | null;
  /** Démo conçue par l'IA (document HTML) : sa miniature est une vue réduite de la page. */
  designed: boolean;
  model: string;
  /** attente : généré, affiché après le choix d'une offre ; brouillon : pas publié ; demo : lien de démo publié ; en_ligne : site du client activé. */
  state: "attente" | "brouillon" | "demo" | "en_ligne";
  domain: string | null;
  createdAt: string;
  updatedAt: string;
  /** Ouvertures comptées du lien public ; null si le lien n'a jamais été ouvert. */
  views?: { n: number; last: string } | null;
}

const STATES: { id: LibrarySite["state"]; label: string; tone: string }[] = [
  { id: "en_ligne", label: "En ligne", tone: "bg-emerald-400/15 text-emerald-300 ring-emerald-400/40" },
  { id: "demo", label: "Démo publiée", tone: "bg-sky-400/15 text-sky-200 ring-sky-400/40" },
  { id: "brouillon", label: "Brouillon", tone: "bg-encre/10 text-encre/70 ring-encre/15" },
  { id: "attente", label: "En attente d'abonnement", tone: "bg-amber-300/15 text-amber-200 ring-amber-300/40" },
];
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Paris" });

/** Miniature d'une démo : le haut de sa page (photo principale, nom, titre, couleur), ou la page réduite si elle a été conçue par l'IA. */
export function DemoThumb({ s }: { s: Pick<LibrarySite, "id" | "name" | "title" | "photo" | "color" | "designed" | "state"> }) {
  if (s.state === "attente")
    return <div className="grid h-full place-items-center bg-[linear-gradient(135deg,#1b2358,#0a0e24)] px-4 text-center text-xs font-semibold text-white/60">Aperçu disponible après le choix d&apos;une offre</div>;
  if (s.designed)
    return (
      <div className="relative h-full overflow-hidden bg-white">
        <iframe
          src={`/apercu/${s.id}?vignette=1`}
          title={`Aperçu de ${s.name}`}
          loading="lazy"
          tabIndex={-1}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 h-[400%] w-[400%] origin-top-left scale-25 border-0"
        />
      </div>
    );
  return (
    <div className="relative h-full overflow-hidden bg-encre" style={s.color ? { background: s.color } : undefined}>
      {s.photo && <img src={s.photo} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.display = "none")} className="absolute inset-0 h-full w-full object-cover" />}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-3 text-white">
        <p className="truncate text-[15px] leading-tight font-bold">{s.name}</p>
        {s.title && <p className="mt-0.5 line-clamp-1 text-[11px] opacity-85">{s.title}</p>}
        {s.color && <span className="mt-1.5 block h-1 w-8 rounded-full" style={{ background: s.color }} />}
      </div>
    </div>
  );
}

/** « Mes démos » : toutes les démos enregistrées, retrouvables sans passer par chaque fiche. */
export function SiteLibrary({ sites: initial, prospect }: { sites: LibrarySite[]; prospect?: { id: string; name: string } | null }) {
  const [sites, setSites] = useState(initial);
  const [filter, setFilter] = useState<"tous" | LibrarySite["state"]>("tous");
  const [query, setQuery] = useState("");
  const [removing, setRemoving] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [, startTransition] = useTransition();
  const counts = useMemo(() => Object.fromEntries(STATES.map((s) => [s.id, sites.filter((x) => x.state === s.id).length])), [sites]);
  const shown = useMemo(() => {
    const q = norm(query.trim());
    return sites.filter((s) => (filter === "tous" || s.state === filter) && (!q || norm(`${s.name} ${s.contact ?? ""} ${s.city} ${s.activity} ${s.model}`).includes(q)));
  }, [sites, filter, query]);

  const remove = (s: LibrarySite) => {
    if (!window.confirm(`Supprimer cette démo de ${s.name} ?\n\nElle disparaîtra de « Mes démos »${s.state === "demo" ? " et son lien public ne fonctionnera plus" : ""}. Les autres démos et la fiche du prospect sont conservées.`)) return;
    setRemoving(s.id);
    setNotice(null);
    startTransition(async () => {
      try {
        await deleteDemo(s.id);
        setSites((list) => list.filter((x) => x.id !== s.id));
        setNotice({ ok: true, text: `Démo de ${s.name} supprimée.` });
      } catch (e) {
        setNotice({ ok: false, text: errorText(e, "La suppression n'a pas abouti. Réessayez.") });
      }
      setRemoving(null);
    });
  };

  if (!sites.length)
    return (
      <Empty>
        {prospect ? (
          <>
            Aucune démo pour {prospect.name}. <Link href={`/app/prospects/${prospect.id}/demo`} className="underline">Créer une démo</Link>
          </>
        ) : (
          <>
            Aucune démo pour l&apos;instant. Ouvrez un prospect de votre <Link href="/app/prospects" className="underline">liste</Link> puis « + Créez une démo », ou partez d&apos;un <Link href="/app/modeles" className="underline">modèle de site</Link>.
          </>
        )}
      </Empty>
    );

  return (
    <div className="space-y-4">
      {notice && (
        <p role="status" className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${notice.ok ? "bg-sauge/15 text-sauge" : "bg-alerte/10 text-alerte"}`} data-notice>
          {notice.text}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrer les démos">
        {[{ id: "tous" as const, label: "Toutes", n: sites.length }, ...STATES.map((s) => ({ id: s.id, label: s.label, n: counts[s.id] }))].map((f) =>
          f.n || f.id === "tous" ? (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 transition ${filter === f.id ? "bg-[#eef2ff] text-[#0b1230] ring-transparent" : "text-encre/70 ring-encre/15 hover:text-encre"}`}
              data-filtre-site={f.id}
            >
              {f.label} <span className="tabular-nums opacity-70">{f.n}</span>
            </button>
          ) : null,
        )}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher une démo"
          aria-label="Rechercher une démo"
          className="ml-auto h-9 w-full rounded-full border border-encre/15 bg-transparent px-4 text-sm text-encre outline-none placeholder:text-encre/40 focus:border-encre/40 sm:w-60"
        />
      </div>

      {!shown.length ? (
        <Empty>Aucune démo ne correspond.</Empty>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" data-sites>
          {shown.map((s) => {
            const st = STATES.find((x) => x.id === s.state)!;
            const open = s.state === "demo" || s.state === "en_ligne" ? (s.domain ? `https://${s.domain}` : `/s/${s.slug}`) : s.state === "attente" ? `/app/sites/${s.id}` : `/apercu/${s.id}`;
            return (
              <li key={s.id} className={`flex flex-col overflow-hidden rounded-2xl border border-encre/10 bg-white transition ${removing === s.id ? "opacity-50" : ""}`} data-site={s.id} data-etat={s.state}>
                <a href={open} target={s.state === "attente" ? undefined : "_blank"} rel="noreferrer" className="relative block aspect-[16/9]" aria-label={`Ouvrir la démo de ${s.name}`}>
                  <DemoThumb s={s} />
                  <span className={`absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 backdrop-blur ${st.tone}`}>{st.label}</span>
                </a>
                <div className="flex flex-1 flex-col p-4">
                  <p className="truncate font-semibold text-encre" data-entreprise>{s.name}</p>
                  <p className="truncate text-sm text-encre/60">
                    <Link href={`/app/prospects/${s.prospectId}`} className="hover:underline" data-prospect>
                      {s.contact ? `${s.contact} · ` : "Prospect · "}
                      {[s.activity, s.city].filter(Boolean).join(" · ") || "fiche"}
                    </Link>
                  </p>
                  <p className="mt-1 text-xs text-encre/50" data-dates>
                    Créée le {day(s.createdAt)}
                    {s.updatedAt.slice(0, 10) !== s.createdAt.slice(0, 10) ? ` · modifiée le ${day(s.updatedAt)}` : ""} · {s.model}
                  </p>
                  {(s.state === "demo" || s.state === "en_ligne") && (
                    <p className={`mt-1 text-xs font-medium ${s.views ? "text-sauge" : "text-encre/45"}`} data-ouvertures>
                      {s.views ? `Ouverte ${s.views.n} fois · dernière fois le ${day(s.views.last)}` : "Lien pas encore ouvert"}
                    </p>
                  )}
                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    <a href={open} target={s.state === "attente" ? undefined : "_blank"} rel="noreferrer" className={btn.small} data-ouvrir>
                      {s.state === "attente" ? "Afficher" : "Ouvrir ↗"}
                    </a>
                    {s.state !== "attente" && (
                      <Link href={`/app/sites/${s.id}`} className={btn.small} data-modifier>
                        Modifier
                      </Link>
                    )}
                    <button type="button" onClick={() => remove(s)} disabled={removing === s.id} className="ml-auto rounded-full px-3 py-1.5 text-sm font-semibold text-alerte ring-1 ring-alerte/30 hover:bg-alerte/10 disabled:opacity-50" data-supprimer>
                      {removing === s.id ? "Suppression…" : "Supprimer"}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
