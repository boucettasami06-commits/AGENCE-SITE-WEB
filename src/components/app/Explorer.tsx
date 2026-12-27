"use client";

import { classifyOrg } from "@/lib/qualify/score";
import { openStatus, parseOsmHours, timeZoneAt } from "@/lib/qualify/hours";
import { errorText } from "@/lib/errors";
import { isNew, openedLabel } from "@/lib/recent";
import { SearchLoader } from "./SearchLoader";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { phoneLookup } from "@/lib/contact";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { saveProspect, addWatch, findPhones } from "@/app/actions";
import { useCredits } from "@/components/billing/CreditsBar";
import { ImportDialog, type ImportDone } from "@/components/billing/ImportDialog";
import { IMPORT_MAX } from "@/lib/billing/plans";
import { estimatePrice, euros } from "@/lib/pricing";
import type { Business, DataSource, SiteStatus } from "@/lib/types";
import { effectiveStatus, siteCategory, type SiteCategory } from "@/lib/site-category";
import { applyLookup, lookupInput, lookupNote, lookupReason, type SiteLookup } from "@/lib/site-lookup";
import { BackStep } from "@/components/ui/BackButton";
import type { GlobePoint, GlobeTarget } from "./Globe";

const Globe = dynamic(() => import("./Globe"), { ssr: false });
const ExplorerMap = dynamic(() => import("./ExplorerMap"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-sm text-white/50">Chargement du plan…</div>,
});

/** Familles de commerces cherchées : sans site internet, avec un site, ou les deux. */
type Cible = SiteCategory | "deux";

interface Params {
  q: string;
  /** Pays (seul, il lance une recherche sur tout le pays). */
  pays: string;
  /** Relancer la recherche à l'ouverture (lien vers un pays entier). */
  autorun?: boolean;
  metier: string;
  source: DataSource;
  cible: Cible;
  /** Autres villes cherchées en même temps que « q » (recherche sur plusieurs villes). */
  villes: string[];
}

interface Result {
  source: DataSource;
  center: { lat: number; lng: number; label: string };
  scope: "ville" | "pays";
  where?: string;
  total?: number;
  results: Business[];
  /** Recherche sur plusieurs villes : ville de recherche de chaque commerce, et nombre par ville. */
  zoneOf?: Record<string, string>;
  zones?: { label: string; n: number }[];
  /** Villes qui n'ont rien donné (introuvables ou source indisponible). */
  missed?: string[];
  /** France entière : couverture du registre réellement lue (lots de pages). */
  coverage?: { lot: number; pagesRead: number; pagesTotal: number; registry: number; more: boolean };
  /** France entière : commerces de ce métier dans l'index du compte (tous les lots lus), et nouveaux venus de ce lot. */
  indexTotal?: number;
  /** Nombre de lignes de l'index déjà lues (la page suivante repart de là). */
  indexLoaded?: number;
  addedThisLot?: number;
}

/** Zone couverte autour d'une ville (le rayon n'est plus un réglage). */
/** « 27 décembre » : date courte d'une vérification. */
const shortDay = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "récemment" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" });
};
const RADIUS_KM = 20;
/** Commerces affichés par tranche dans la liste et sur la carte. */
const PAGE = 100;
const isFrance = (v: string) => /^(france|fr)?$/i.test(v.trim());
/** Lieu envoyé à la recherche : la ville si elle est renseignée, sinon le pays. */
const place = (p: { q: string; pays: string }) => {
  const ville = p.q.trim();
  const pays = p.pays.trim();
  if (!ville) return pays;
  return isFrance(pays) ? ville : `${ville}, ${pays}`;
};
/** Villes cherchées en même temps, au plus. */
const MAX_CITIES = 10;
/** Toutes les villes demandées (la ville en cours de saisie, puis les villes ajoutées), sans doublon. */
const citiesOf = (p: Pick<Params, "q" | "villes">) => {
  const seen = new Set<string>();
  return [...p.villes, p.q].map((c) => c.trim()).filter((c) => c && !seen.has(c.toLowerCase()) && seen.add(c.toLowerCase())).slice(0, MAX_CITIES);
};

/** Réunit les résultats de plusieurs villes : sans doublon, et entremêlés pour que chaque ville apparaisse dès le début de la liste. */
function mergeCities(parts: ({ city: string; res: Result } | { city: string; error: string })[]): Result | null {
  const ok = parts.filter((x): x is { city: string; res: Result } => "res" in x);
  if (!ok.length) return null;
  const seen = new Set<string>();
  const zoneOf: Record<string, string> = {};
  const lists = ok.map(({ res }) =>
    res.results.filter((b) => {
      if (seen.has(b.externalId)) return false;
      seen.add(b.externalId);
      zoneOf[b.externalId] = res.center.label;
      return true;
    }),
  );
  const results: Business[] = [];
  for (let i = 0; lists.some((l) => i < l.length); i++) for (const l of lists) if (i < l.length) results.push(l[i]);
  return {
    source: ok[0].res.source,
    center: ok[0].res.center,
    scope: "ville",
    total: results.length,
    results,
    zoneOf,
    zones: ok.map(({ res }, i) => ({ label: res.center.label, n: lists[i].length })),
    missed: parts.filter((x) => "error" in x).map((x) => x.city),
  };
}

const TRADE_IDEAS = ["Barbier", "Salon de coiffure", "Restaurant", "Pizzeria", "Crêperie", "Bistrot", "Plombier", "Électricien", "Menuisier", "Serrurier", "Garage", "Carrosserie", "Concessionnaire", "Location de véhicules", "Lavage auto", "Agence immobilière"];

const STATUS: Record<SiteStatus, { label: string; dot: string; pill: string; badge: string }> = {
  aucun: { label: "Sans site internet", dot: "bg-emerald-400", pill: "bg-emerald-400/15 text-emerald-300 ring-emerald-400/30", badge: "bg-emerald-500 shadow-[0_0_14px_1px_rgb(34_197_94/0.7)]" },
  faible: { label: "Avec site · à améliorer", dot: "bg-rose-500", pill: "bg-rose-500/15 text-rose-300 ring-rose-400/30", badge: "bg-rose-500 shadow-[0_0_14px_1px_rgb(244_63_94/0.7)]" },
  correct: { label: "Avec site · rien à signaler", dot: "bg-slate-400", pill: "bg-white/8 text-white/60 ring-white/15", badge: "bg-slate-500" },
};

/** Commerce dont on est parti créer le site : sa fiche se rouvre au retour dans l'explorateur. */
const FICHE_KEY = "websolt-explorateur-fiche";

const TARGETS: { id: SiteCategory; title: string; text: string; tint: string }[] = [
  { id: "sans", title: "Sans site internet", text: "Trouvez des entreprises qui n'ont pas encore de site internet et qui pourraient avoir besoin de leur première présence en ligne.", tint: "text-emerald-300 bg-emerald-400/12 ring-emerald-300/30" },
  { id: "avec", title: "Avec site internet", text: "Trouvez des entreprises qui possèdent déjà un site internet et identifiez celles qui pourraient bénéficier d'une meilleure présence en ligne.", tint: "text-ciel-200 bg-ciel/15 ring-ciel-300/35" },
];

/** Icônes des deux familles : un commerce et un globe barré (pas de site), un commerce et un écran qui affiche un site. */
function TargetIcon({ id, className }: { id: SiteCategory; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M8 25l4-12h30l4 12" />
      <path d="M8 25a6.3 6.3 0 0 0 12.700 0 6.300 6.300 0 0 0 12.600 0 6.300 6.300 0 0 0 12.700 0" />
      {id === "sans" ? (
        <>
          <path d="M12 31v22h20M22 53V40h8" />
          <circle cx="46" cy="45" r="12" />
          <path d="M34 45h24M46 33c-5 4-5 20 0 24M46 33c5 4 5 20 0 24" opacity="0.55" />
          <path d="M37.500 36.500l17 17" strokeWidth="3.2" />
        </>
      ) : (
        <>
          <path d="M12 31v22h12M42 31v2" />
          <rect x="28" y="35" width="30" height="19" rx="3" />
          <path d="M43 54v6M37 60h12" />
          <path d="M33 41h20" strokeWidth="3" />
          <path d="M33 46.500h8M33 50h5" opacity="0.6" />
          <rect x="45" y="45.500" width="8" height="4.500" rx="1" opacity="0.6" />
        </>
      )}
    </svg>
  );
}

/**
 * Le choix de la prospection : deux cartes, « Sans site internet » et « Avec site internet ». On peut en choisir
 * une ou les deux ; la dernière carte choisie ne se décoche pas.
 */
function TargetCards({ value, onChange, counts, compact = false }: { value: Cible; onChange: (c: Cible) => void; counts?: Record<SiteCategory, number>; compact?: boolean }) {
  const toggle = (id: SiteCategory) => {
    const on = value === "deux" || value === id;
    if (!on) onChange("deux");
    else if (value === "deux") onChange(id === "sans" ? "avec" : "sans");
  };
  return (
    <div role="group" aria-label="Type d'entreprises recherchées" className={compact ? "mt-3 grid grid-cols-2 gap-2" : "mt-5 grid gap-3 text-left sm:grid-cols-2"} data-cibles>
      {TARGETS.map((t) => {
        const on = value === "deux" || value === t.id;
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={on}
            data-cible={t.id}
            onClick={() => toggle(t.id)}
            title={compact ? t.text : undefined}
            className={`group relative transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ciel-300 active:scale-[0.98] ${
              compact ? "flex items-center gap-2 rounded-2xl px-2.5 py-2 text-left ring-1" : "flex items-start gap-4 rounded-3xl p-4 pr-10 text-left ring-1 backdrop-blur-md hover:-translate-y-0.5 sm:p-5 sm:pr-11"
            } ${on ? "bg-ciel/15 ring-ciel-300 shadow-[0_0_34px_-10px_rgb(61_123_240/0.95)]" : "bg-[#080c20]/60 ring-white/15 hover:ring-white/40"}`}
          >
            <span className={`grid shrink-0 place-items-center ring-1 transition duration-200 group-hover:scale-105 ${compact ? "h-9 w-9 rounded-xl" : "h-16 w-16 rounded-2xl"} ${t.tint} ${on ? "" : "opacity-70"}`}>
              <TargetIcon id={t.id} className={compact ? "h-6 w-6" : "h-11 w-11"} />
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block font-semibold tracking-tight text-white ${compact ? "text-[13px] leading-tight" : "text-lg"}`}>{t.title}</span>
              {compact ? (
                counts && <span className="block text-xs text-white/55 tabular-nums">{counts[t.id].toLocaleString("fr-FR")}</span>
              ) : (
                <span className="mt-1 block text-sm leading-relaxed text-white/70">{t.text}</span>
              )}
            </span>
            <span className={`grid shrink-0 place-items-center rounded-full transition duration-200 ${compact ? "h-4 w-4" : "absolute top-3 right-3 h-6 w-6"} ${on ? "scale-100 bg-ciel text-white" : "scale-90 bg-white/5 text-transparent ring-1 ring-white/25"}`} aria-hidden>
              <svg viewBox="0 0 24 24" className={compact ? "h-2.5 w-2.5" : "h-3.5 w-3.5"} fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.500l4.500 4.500L19 7.500" /></svg>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Le commerce a déjà des photos quelque part en ligne : Instagram, Facebook, TikTok, plateforme de réservation ou son propre site. */
const hasPhotos = (r: Business) =>
  Boolean(r.presence?.instagram || r.presence?.facebook || r.presence?.tiktok || r.presence?.platforms?.length || r.presence?.photos?.length || r.website);

const field =
  "w-full rounded-xl border border-white/15 bg-white/[0.07] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-ciel-300 focus:bg-white/10";
const lbl = "mb-1.5 block text-[11px] font-semibold tracking-wider text-white/55 uppercase";
const small =
  "inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50";

/** Type d'entreprise (réseau, groupe) et statut d'ouverture, quand les données le permettent. */
function BusinessChips({ b, now }: { b: Business; now: number }) {
  const org = classifyOrg({ name: b.name, presence: b.presence ?? {} });
  const hours = parseOsmHours(b.presence?.hours?.raw);
  const open = hours ? openStatus(hours, new Date(now), timeZoneAt(b.lat, b.lng)) : null;
  return (
    <>
      {(org.brand || org.kind === "groupe_national") && (
        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white/70 uppercase ring-1 ring-white/15" title={org.decisionLabel} data-reseau={org.kind}>
          {org.label}{org.brand ? ` · ${org.brand}` : ""}
        </span>
      )}
      {open && open.state !== "inconnu" && (
        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide uppercase ring-1 ${open.state === "ouvert" ? "bg-emerald-400/15 text-emerald-200 ring-emerald-400/30" : open.state.startsWith("ferme") ? "bg-rose-400/15 text-rose-200 ring-rose-400/30" : "bg-amber-300/15 text-amber-200 ring-amber-300/30"}`} title={open.detail ?? undefined} data-ouverture={open.state}>
          {open.label}
        </span>
      )}
    </>
  );
}

export function Explorer({
  initial,
  saved: savedInitial,
  realSource,
  demoCities,
  countries,
  googlePhone = false,
  demoAllowed = false,
}: {
  /** Espace de démonstration : la source « Démo » (commerces fictifs) est proposée. */
  demoAllowed?: boolean;
  /** La recherche des numéros sur Google Places est activée pour ce compte. */
  googlePhone?: boolean;
  initial: Params;
  saved: Record<string, string>;
  realSource: "google" | "osm";
  demoCities: { name: string; cp: string }[];
  countries: string[];
}) {
  const [form, setForm] = useState<Params>(initial);
  const [data, setData] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [enriching, setEnriching] = useState(false);
  const searchTurn = useRef(0);
  // Recherche du site des commerces affichés « sans site » : résultat par commerce, commerces déjà demandés, appels en cours.
  const [lookups, setLookups] = useState<Record<string, SiteLookup>>({});
  const lookupAsked = useRef(new Set<string>());
  const [lookupBusy, setLookupBusy] = useState(0);
  const [lookupPaused, setLookupPaused] = useState(false);
  const [shown, setShown] = useState(PAGE);
  // Par défaut on ne montre que les commerces qu'on peut appeler (dès qu'au moins un numéro est connu).
  const [phoneWanted, setWithPhone] = useState(true);
  const [withPhotos, setWithPhotos] = useState(false);
  // Commerces ouverts depuis moins d'un an : on peut n'afficher qu'eux (même sans numéro connu).
  const [onlyNew, setOnlyNew] = useState(false);
  // « Avec site internet » : par défaut, seuls les sites où l'analyse a relevé des points à améliorer.
  const [improvOnly, setImprovOnly] = useState(true);
  // Commerces cochés pour l'import, et import en attente de confirmation (le coût exact y est affiché).
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  const [toImport, setToImport] = useState<{ b: Business; zone?: string }[] | null>(null);
  const credits = useCredits();
  // Requête de la dernière recherche (lots suivants, page suivante de l'index).
  const [lastQs, setLastQs] = useState<string | null>(null);
  const [lotBusy, setLotBusy] = useState(false);
  // Ce que le dernier « Charger la suite » a apporté (pour ne jamais laisser un clic sans réponse).
  const [moreNote, setMoreNote] = useState<string | null>(null);
  const [filed, setFiled] = useState<ImportDone | null>(null);
  // Critères de la dernière recherche réelle (pour la mettre en veille) et état de cette veille.
  const [searched, setSearched] = useState<Params | null>(null);
  const [watching, setWatching] = useState<"non" | "envoi" | "oui">("non");
  const [now] = useState(() => Date.now());
  const [hoverId, setHoverId] = useState<string | null>(null);
  // Recherche des numéros sur Google : commerce (ou « lot ») en cours, et message du résultat.
  const [phoneBusy, setPhoneBusy] = useState<string | null>(null);
  const [phoneNote, setPhoneNote] = useState<string | null>(null);
  // Commerces dont la fiche Google a été consultée sans donner de numéro : affiché clairement, avec la date.
  const [phoneChecks, setPhoneChecks] = useState<Record<string, string>>({});
  // Recherche sur plusieurs villes : n'afficher qu'une des villes.
  const [cityFilter, setCityFilter] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stage, setStage] = useState<"globe" | "plan">("globe");
  const [saved, setSaved] = useState(savedInitial);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const [creatingId, setCreatingId] = useState<string | null>(null);
  const router = useRouter();
  const listRef = useRef<HTMLUListElement>(null);
  const zoomTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const syncUrl = (p: Params) => {
    const cities = citiesOf(p);
    const url = new URLSearchParams({ q: cities[0] ?? "", pays: p.pays.trim(), source: p.source });
    if (cities.length > 1) url.set("villes", cities.slice(1).join(";"));
    if (p.metier.trim()) url.set("metier", p.metier.trim());
    if (p.cible !== "sans") url.set("cible", p.cible);
    window.history.replaceState(null, "", `?${url}`);
  };

  // Pendant l'analyse, toute la page s'efface (menu compris) : il ne reste que le ciel, les planètes et la nuée d'étoiles.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-analyse", loading);
    return () => document.documentElement.removeAttribute("data-analyse");
  }, [loading]);

  const run = useCallback(async (input: Params) => {
    // La ville en cours de saisie et les villes ajoutées forment une seule liste.
    const cities = citiesOf(input);
    // Plusieurs villes : elles sont toutes en étiquettes ; une seule : elle reste dans le champ.
    const p: Params = cities.length > 1 ? { ...input, q: "", villes: cities } : { ...input, q: cities[0] ?? "", villes: [] };
    if (!place(p)) {
      setError("Indiquez un pays ou une ville.");
      return;
    }
    setLoading(true);
    setOnlyNew(false);
    setFiled(null);
    setPicked(new Set());
    setWatching("non");
    setEnriching(false);
    setError(null);
    setSelectedId(null);
    setCityFilter(null);
    setShown(PAGE);
    if (zoomTimer.current) clearTimeout(zoomTimer.current);
    setForm(p);
    syncUrl(p);
    const qs = new URLSearchParams({ q: p.q.trim(), pays: p.pays.trim(), rayon: String(RADIUS_KM), metier: p.metier.trim(), source: p.source });
    setLastQs(qs.toString());
    setMoreNote(null);
    const turn = ++searchTurn.current;
    // Nouvelle recherche : les vérifications de site restées sans conclusion pourront être refaites.
    setLookupPaused(false);
    setLookups((prev) => {
      const keptLookups = Object.fromEntries(Object.entries(prev).filter(([, r]) => r.state !== "incertain"));
      lookupAsked.current = new Set(Object.keys(keptLookups));
      return keptLookups;
    });
    if (cities.length > 1) {
      // Plusieurs villes : une recherche par ville, en parallèle, puis les résultats sont réunis.
      const fetchCities = (rapide: boolean) =>
        Promise.all(
          cities.map(async (city) => {
            const one = new URLSearchParams({ q: city, pays: p.pays.trim(), rayon: String(RADIUS_KM), metier: p.metier.trim(), source: p.source });
            try {
              const r = await fetch(`/api/commerces?${one}${rapide ? "&rapide=1" : ""}`);
              const j = await r.json();
              return r.ok ? { city, res: j as Result } : { city, error: String(j.error ?? "Recherche impossible.") };
            } catch {
              return { city, error: "Connexion impossible." };
            }
          }),
        );
      try {
        const parts = await fetchCities(true);
        const merged = mergeCities(parts);
        if (!merged) {
          setData(null);
          setError(parts.map((x) => ("error" in x ? x.error : "")).find(Boolean) ?? "Recherche impossible.");
          return;
        }
        setData(merged);
        setStage("globe");
        zoomTimer.current = setTimeout(() => setStage("plan"), 3000);
        setSearched(null);
        if (p.source !== "demo" && parts.some((x) => "res" in x && x.res?.source === "sirene")) {
          setEnriching(true);
          fetchCities(false)
            .then((full) => {
              if (searchTurn.current !== turn) return;
              setData(mergeCities(full) ?? merged);
            })
            .finally(() => {
              if (searchTurn.current === turn) setEnriching(false);
            });
        }
      } finally {
        setLoading(false);
      }
      return;
    }
    try {
      // D'abord la liste, tout de suite ; les téléphones et les sites se complètent ensuite sans faire attendre.
      const res = await fetch(`/api/commerces?${qs}&rapide=1`);
      const json = await res.json();
      if (!res.ok) {
        setData(null);
        setError(json.error ?? "Recherche impossible.");
      } else {
        setData(json);
        // La planète vole vers la zone ; pour une ville, on enchaîne sur le plan détaillé.
        setStage("globe");
        if (zoomTimer.current) clearTimeout(zoomTimer.current);
        if ((json as Result).scope === "ville") zoomTimer.current = setTimeout(() => setStage("plan"), 3000);
        setSearched(p.source === "demo" ? null : p);
        // Pays entier : la réponse est déjà complète (lot de pages du registre), pas de seconde passe.
        if (p.source !== "demo" && (json as Result).source === "sirene" && (json as Result).scope === "ville") {
          setEnriching(true);
          fetch(`/api/commerces?${qs}`)
            .then((r) => (r.ok ? r.json() : null))
            .then((full) => {
              if (searchTurn.current !== turn) return;
              if (full) setData(full);
            })
            .catch(() => undefined)
            .finally(() => {
              if (searchTurn.current === turn) setEnriching(false);
            });
        }
      }
    } catch {
      setError("Connexion impossible. Réessayez.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Recherche initiale uniquement (paramètres de l'URL)
    if (!initial.q && !initial.villes.length && !initial.autorun) return;
    const t = setTimeout(() => void run({ ...form }), 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Flèche de retour : des résultats vers l'écran de recherche, sans rien effacer de ce qui a été saisi. */
  const backToSearch = () => {
    searchTurn.current += 1;
    if (zoomTimer.current) clearTimeout(zoomTimer.current);
    setEnriching(false);
    setSelectedId(null);
    setPicked(new Set());
    setError(null);
    setStage("globe");
    setData(null);
  };

  // Retour depuis la création d'un site : la fiche du commerce choisi se rouvre une fois la recherche revenue.
  useEffect(() => {
    if (!data) return;
    const t = setTimeout(() => {
      try {
        const kept = JSON.parse(sessionStorage.getItem(FICHE_KEY) ?? "null") as { search: string; id: string } | null;
        if (!kept) return;
        if (kept.search !== window.location.search) return sessionStorage.removeItem(FICHE_KEY);
        if (data.results.some((r) => r.externalId === kept.id)) {
          sessionStorage.removeItem(FICHE_KEY);
          setSelectedId(kept.id);
          setStage("plan");
        }
      } catch {
        /* stockage indisponible */
      }
    }, 0);
    return () => clearTimeout(t);
  }, [data]);

  // Chaque commerce tel que la recherche de son site l'a établi (site trouvé, ou aucun site après recherche).
  const all = useMemo(() => (data?.results ?? []).map((b) => (lookups[b.externalId] ? applyLookup(b, lookups[b.externalId]) : b)), [data, lookups]);
  const counts = useMemo(
    () => ({
      sans: all.filter((r) => siteCategory(r) === "sans").length,
      avec: all.filter((r) => siteCategory(r) === "avec").length,
      faible: all.filter((r) => siteCategory(r) === "avec" && r.siteStatus === "faible").length,
    }),
    [all],
  );
  const phoneCount = useMemo(() => all.filter((r) => r.phone).length, [all]);
  // Aucun numéro trouvé (pays entier, ou commerces sans numéro public) : le filtre « Avec téléphone » masquerait tout.
  // Plusieurs villes : une ville où aucun commerce n'a de numéro public garde tous ses commerces affichés.
  const phonelessZones = useMemo(() => {
    if (!data?.zones || enriching) return new Set<string>();
    const has = new Set(all.filter((r) => r.phone).map((r) => data.zoneOf?.[r.externalId]));
    return new Set(data.zones.map((z) => z.label).filter((l) => !has.has(l)));
  }, [all, data, enriching]);
  const noPhones = (Boolean(data) && phoneCount === 0 && !enriching) || Boolean(cityFilter && phonelessZones.has(cityFilter));
  const withPhone = phoneWanted && !noPhones;
  /** Le commerce correspond-il à la famille choisie (sans site, avec site à améliorer) ? */
  const inFamily = (r: Business) => (siteCategory(r) === "sans" ? form.cible !== "avec" : form.cible !== "sans" && (!improvOnly || r.siteStatus === "faible"));
  /** Le commerce passe-t-il les filtres d'affichage ? */
  const passes = (r: Business) =>
    // Règle de la maison : un prospect doit pouvoir être appelé. Sans numéro, il n'est pas listé
    // (sauf pendant la recherche des numéros, ou si on demande explicitement à tout voir).
    Boolean(onlyNew ? isNew(r.openedAt, now) : !withPhone || enriching || r.phone || phonelessZones.has(data?.zoneOf?.[r.externalId] ?? "")) &&
    (!withPhotos || hasPhotos(r)) &&
    inFamily(r);
  const ranked = useMemo(() => {
    const list = all.filter(passes);
    // D'abord ceux qu'on peut appeler et qui ont déjà des photos en ligne, puis ceux qu'on peut appeler, puis les autres
    // (l'ordre de proximité est conservé dans chaque groupe).
    // Un commerce qui vient d'ouvrir et qu'on peut appeler passe tout en haut : c'est le meilleur moment pour lui proposer un site.
    // Les établissements d'un réseau dont le site dépend du siège restent listés, mais en dernier.
    const rank = (r: Business) =>
      classifyOrg({ name: r.name, presence: r.presence ?? {} }).decision === "siege" ? 5 : r.phone ? (isNew(r.openedAt, now) ? 0 : hasPhotos(r) ? 1 : 2) : hasPhotos(r) ? 3 : 4;
    // Les sites sans point relevé passent après ceux qui ont une piste d'amélioration.
    const sorted = [0, 1, 2, 3, 4, 5].flatMap((k) => list.filter((r) => rank(r) === k));
    return [...sorted.filter((r) => effectiveStatus(r) !== "correct"), ...sorted.filter((r) => effectiveStatus(r) === "correct")];
    // eslint-disable-next-line react-hooks/exhaustive-deps -- « passes » ne dépend que des valeurs listées ici
  }, [all, form.cible, improvOnly, withPhone, withPhotos, enriching, onlyNew, now, phonelessZones, data]);
  // Plusieurs villes : nombre de commerces affichés par ville, puis la ville choisie.
  const zoneCounts = useMemo(() => {
    const n: Record<string, number> = {};
    for (const r of ranked) {
      const z = data?.zoneOf?.[r.externalId];
      if (z) n[z] = (n[z] ?? 0) + 1;
    }
    return n;
  }, [ranked, data]);
  const results = useMemo(() => (cityFilter ? ranked.filter((r) => data?.zoneOf?.[r.externalId] === cityFilter) : ranked), [ranked, cityFilter, data]);
  // Commerces trouvés dans la ville affichée, et combien les filtres en masquent : le titre dit les deux.
  const scopeTotal = useMemo(() => (cityFilter ? all.filter((r) => data?.zoneOf?.[r.externalId] === cityFilter).length : all.length), [all, cityFilter, data]);
  const hidden = Math.max(0, scopeTotal - results.length);
  const hiddenBy = [
    form.cible === "avec" ? "« Sans site internet » décoché" : form.cible === "sans" ? "« Avec site internet » décoché" : "",
    form.cible !== "sans" && improvOnly ? "« Sites à améliorer uniquement »" : "",
    onlyNew ? "« Nouveaux commerces »" : withPhone ? "« Avec téléphone »" : "",
    withPhotos ? "« Avec photos en ligne »" : "",
  ].filter(Boolean);
  // Commerces de la famille choisie écartés seulement parce qu'aucun numéro n'est connu (le registre n'en fournit pas).
  const phoneless = withPhone && !onlyNew && !enriching ? all.filter((r) => !r.phone && inFamily(r) && (!withPhotos || hasPhotos(r)) && (!cityFilter || data?.zoneOf?.[r.externalId] === cityFilter)).length : 0;
  // Index du pays : commerces repérés qui restent à charger.
  // Tant que l'index n'est pas lu jusqu'au bout : ceux qui ne sont pas encore dans la liste.
  const indexLeft = data?.indexTotal != null && (data.indexLoaded ?? all.length) < data.indexTotal ? Math.max(0, data.indexTotal - all.length) : 0;
  const newCount = useMemo(() => all.filter((r) => isNew(r.openedAt, now)).length, [all, now]);
  const photoCount = useMemo(() => all.filter(hasPhotos).length, [all]);
  // Affichage progressif : une recherche réelle peut renvoyer des milliers de commerces.
  const visible = useMemo(() => results.slice(0, shown), [results, shown]);
  const points: GlobePoint[] = useMemo(
    () => visible.map((r) => ({ id: r.externalId, name: r.name, lat: r.lat, lng: r.lng, status: effectiveStatus(r) })),
    [visible],
  );
  // La cible ne change que si le lieu change : compléter la liste ne relance pas le vol de la planète.
  const lat = data?.center.lat;
  const lng = data?.center.lng;
  const scope = data?.scope;
  const target: GlobeTarget | null = useMemo(
    () => (lat == null || lng == null || !scope ? null : { lat, lng, scope }),
    [lat, lng, scope],
  );

  const select = useCallback((id: string, fromStage: boolean) => {
    setSelectedId(id);
    // Zoom sur le commerce : on passe au plan détaillé.
    if (zoomTimer.current) clearTimeout(zoomTimer.current);
    setStage("plan");
    // Sur téléphone, la carte est au-dessus de la liste : on y remonte pour voir la fiche.
    if (!fromStage && window.innerWidth < 1024) window.scrollTo({ top: 0, behavior: "smooth" });
    if (fromStage) {
      requestAnimationFrame(() =>
        listRef.current?.querySelector(`[data-id="${id}"]`)?.scrollIntoView({ behavior: "smooth", block: "nearest" }),
      );
    }
  }, []);
  const selectFromStage = useCallback((id: string) => select(id, true), [select]);

  // Ville sous laquelle un commerce enregistré à la main est rangé : celle de la recherche en cours.
  const zoneLabel = data ? (data.scope === "ville" ? data.center.label : form.pays.trim() || data.center.label) : undefined;
  const zoneFor = (b: Business) => data?.zoneOf?.[b.externalId] ?? zoneLabel;

  const save = (b: Business) => {
    setSavingId(b.externalId);
    startTransition(async () => {
      try {
        const { id } = await saveProspect(b, zoneFor(b));
        setSaved((s) => ({ ...s, [b.externalId]: id }));
      } catch (e) {
        setError(errorText(e));
      } finally {
        setSavingId(null);
      }
    });
  };

  // Sélection pour l'import : ce qui est affiché, pas encore dans le CRM, 300 commerces au plus à la fois.
  const importable = useMemo(() => results.filter((b) => !saved[b.externalId] && (demoAllowed || !b.fictitious)), [results, saved, demoAllowed]);
  const chosen = useMemo(() => all.filter((b) => picked.has(b.externalId) && !saved[b.externalId]), [all, picked, saved]);
  const allChosen = importable.length > 0 && importable.slice(0, IMPORT_MAX).every((b) => picked.has(b.externalId));
  const pick = (id: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (chosen.length < IMPORT_MAX) next.add(id);
      return next;
    });
  const pickAll = () => setPicked(allChosen ? new Set() : new Set(importable.slice(0, IMPORT_MAX).map((b) => b.externalId)));
  const counted = Boolean(credits?.info.counted);
  const imported = (r: ImportDone) => {
    setSaved((prev) => ({ ...prev, ...r.ids }));
    setPicked(new Set());
    setToImport(null);
    setFiled(r);
  };

  /** « Créer son site » : enregistre le commerce si besoin, puis lance la création de son site. */
  const createSiteFor = (b: Business) => {
    setCreatingId(b.externalId);
    startTransition(async () => {
      try {
        const id = saved[b.externalId] ?? (await saveProspect(b, zoneFor(b))).id;
        setSaved((s) => ({ ...s, [b.externalId]: id }));
        try {
          sessionStorage.setItem(FICHE_KEY, JSON.stringify({ search: window.location.search, id: b.externalId }));
        } catch {
          /* stockage indisponible */
        }
        router.push(`/app/prospects/${id}/demo`);
      } catch (e) {
        setError(errorText(e));
        setCreatingId(null);
      }
    });
  };

  /** Cherche sur Google le numéro des commerces qui n'en ont pas (25 au plus), puis range ceux qui en ont un dans les prospects. */
  const lookupPhones = (list: Business[], key: string) => {
    const todo = list.filter((b) => !b.phone && !b.fictitious && !phoneChecks[b.externalId]).slice(0, 25);
    if (!todo.length) return;
    setPhoneBusy(key);
    setPhoneNote(null);
    findPhones(todo.map((b) => ({ externalId: b.externalId, name: b.name, address: b.address, postalCode: b.postalCode, city: b.city, lat: b.lat, lng: b.lng })))
      .then(({ found, status, checkedAt, checked, cached, left }) => {
        const n = Object.keys(found).length;
        const count = (...which: string[]) => Object.values(status).filter((v) => which.includes(v)).length;
        const none = count("sans_numero", "introuvable");
        const capped = count("plafond");
        const failed = count("erreur");
        setData((d) => d && { ...d, results: d.results.map((r) => (found[r.externalId] ? { ...r, phone: found[r.externalId] } : r)) });
        setPhoneChecks((c) => ({ ...c, ...Object.fromEntries(Object.entries(status).filter(([, v]) => v === "sans_numero" || v === "introuvable").map(([id]) => [id, checkedAt[id] ?? new Date().toISOString()])) }));
        const s = (k: number) => (k > 1 ? "s" : "");
        const parts = [
          n ? `${n} numéro${s(n)} trouvé${s(n)} sur Google` : null,
          none ? `${none} commerce${s(none)} sans numéro sur Google` : null,
          capped ? `${capped} non cherché${s(capped)} : le plafond de recherches Google du mois est atteint` : null,
          failed ? `${failed} sans réponse de Google, à réessayer plus tard` : null,
        ].filter(Boolean);
        setPhoneNote(
          `${parts.join(" · ") || `Aucun résultat pour ${checked > 1 ? `ces ${checked} commerces` : "ce commerce"}`}.${cached ? ` ${cached} réponse${s(cached)} déjà connue${s(cached)}, sans nouvelle recherche.` : ""}${capped ? "" : ` Encore ${left} recherche${s(left)} ce mois-ci.`}`,
        );
      })
      .catch((e) => setPhoneNote(errorText(e, "La recherche sur Google n'a pas abouti.")))
      .finally(() => setPhoneBusy(null));
  };
  const googleButton = (list: Business[], key: string, text: string) =>
    googlePhone && list.some((b) => !b.phone && !b.fictitious && !phoneChecks[b.externalId]) ? (
      <button type="button" disabled={phoneBusy !== null} onClick={(e) => { e.stopPropagation(); lookupPhones(list, key); }} className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/15 disabled:opacity-50" data-google-tel={key}>
        {phoneBusy === key ? "Recherche sur Google…" : text}
      </button>
    ) : null;

  /** France entière : lit le lot suivant de pages du registre (les commerces s'ajoutent à l'index sans doublon). */
  const nextLot = async () => {
    if (!data?.coverage || !lastQs) return;
    setLotBusy(true);
    setError(null);
    try {
      const r = await fetch(`/api/commerces?${lastQs}&lot=${data.coverage.lot + 1}`);
      const j = await r.json();
      if (!r.ok) setError(j.error ?? "Lecture du registre impossible. Réessayez.");
      else {
        setData(j as Result);
        setMoreNote(null);
        setShown(PAGE);
      }
    } catch {
      setError("Connexion impossible. Réessayez.");
    } finally {
      setLotBusy(false);
    }
  };
  /** France entière : page suivante de l'index des commerces repérés. */
  const moreIndex = async () => {
    if (!data) return;
    setLotBusy(true);
    setMoreNote(null);
    try {
      // On repart du nombre de lignes de l'index déjà lues (et non du nombre de commerces affichés, qui mêle le lot en cours).
      const from = data.indexLoaded ?? data.results.length;
      const r = await fetch(`/api/commerces/index?${new URLSearchParams({ metier: form.metier.trim(), offset: String(from) })}`);
      const j = (await r.json()) as { items?: Business[]; total?: number; error?: string };
      if (!r.ok || !j.items) setError(j.error ?? "Lecture impossible.");
      else {
        const items = j.items;
        const seen = new Set(data.results.map((b) => b.externalId));
        const added = items.filter((b) => !seen.has(b.externalId));
        const total = j.total ?? data.indexTotal ?? 0;
        // Page vide : l'index est entièrement lu, le bouton disparaît.
        const loaded = items.length ? from + items.length : total;
        setData((d) => (d ? { ...d, results: [...d.results, ...added], indexTotal: Math.max(total, loaded), indexLoaded: loaded } : d));
        setShown((n) => n + PAGE * 2);
        const fits = added.filter((b) => passes(b)).length;
        setMoreNote(
          added.length === 0
            ? "Tous les commerces repérés sont maintenant chargés : il n'y en avait pas d'autre à ajouter."
            : fits === added.length
              ? `${added.length.toLocaleString("fr-FR")} commerce${added.length > 1 ? "s" : ""} de plus chargé${added.length > 1 ? "s" : ""}.`
              : `${added.length.toLocaleString("fr-FR")} commerce${added.length > 1 ? "s" : ""} de plus chargé${added.length > 1 ? "s" : ""}, dont ${fits.toLocaleString("fr-FR")} affiché${fits > 1 ? "s" : ""} : les autres sont masqués par vos filtres.`,
        );
      }
    } catch {
      setError("Connexion impossible. Réessayez.");
    } finally {
      setLotBusy(false);
    }
  };

  const update = <K extends keyof Params>(k: K, v: Params[K]) => setForm((f) => ({ ...f, [k]: v }));
  /** Choix des familles : la liste, l'adresse de la page et la proposition d'ajout au CRM suivent. */
  /** Retire tous les filtres d'affichage : les deux familles, sans condition de site, de téléphone, de photos ni de date. */
  const showAll = () => {
    setImprovOnly(false);
    setWithPhone(false);
    setWithPhotos(false);
    setOnlyNew(false);
    setCible("deux");
  };
  const setCible = (c: Cible) => {
    const next = { ...form, cible: c };
    setShown(PAGE);
    setForm(next);
    if (data) syncUrl(next);
  };
  const quick = (name: string) => {
    const next = name === "France" ? { ...form, pays: "France", q: "", villes: [] } : { ...form, pays: "France", q: name, villes: [] };
    setForm(next);
    void run(next);
  };
  const activeId = hoverId ?? selectedId;
  const selected = results.find((r) => r.externalId === selectedId) ?? null;

  // Avant de dire « sans site », on cherche : les commerces affichés sans site connu (ou dont l'adresse enregistrée
  // ne mène nulle part) sont vérifiés par paquets, le commerce ouvert en premier. Rien n'est facturé.
  const lookupTodo = useMemo(() => {
    const list = selected ? [selected, ...visible.filter((b) => b.externalId !== selected.externalId)] : visible;
    return list.filter((b) => !lookups[b.externalId] && lookupReason(b));
  }, [visible, selected, lookups]);
  useEffect(() => {
    if (!data || loading || enriching || lookupBusy >= 2 || lookupPaused) return;
    const batch = lookupTodo.filter((b) => !lookupAsked.current.has(b.externalId)).slice(0, 6);
    if (!batch.length) return;
    const t = setTimeout(() => {
      const items = batch.filter((b) => !lookupAsked.current.has(b.externalId));
      if (!items.length) return;
      for (const b of items) lookupAsked.current.add(b.externalId);
      setLookupBusy((n) => n + 1);
      const unsure = () => Object.fromEntries(items.map((b) => [b.externalId, { state: "incertain" } as SiteLookup]));
      fetch("/api/commerces/sites", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: items.map(lookupInput) }) })
        .then((r) => {
          // Limite d'appels atteinte : on n'insiste pas, les commerces restants gardent « Site à vérifier ».
          if (r.status === 429) setLookupPaused(true);
          return r.ok ? (r.json() as Promise<{ results?: Record<string, SiteLookup> }>) : null;
        })
        .then((json) => setLookups((prev) => ({ ...prev, ...unsure(), ...(json?.results ?? {}) })))
        .catch(() => setLookups((prev) => ({ ...prev, ...unsure() })))
        .finally(() => setLookupBusy((n) => n - 1));
    }, 0);
    return () => clearTimeout(t);
  }, [data, loading, enriching, lookupBusy, lookupTodo, lookupPaused]);
  // Commerce ouvert sans numéro : une fois la recherche de son site terminée (elle peut déjà donner le numéro), sa fiche
  // Google est consultée d'elle-même, une seule fois, quand la recherche Google est activée sur ce compte.
  const googleAsked = useRef(new Set<string>());
  const sitePending = Boolean(selected && !lookups[selected.externalId] && lookupReason(selected) && !lookupPaused);
  useEffect(() => {
    if (!googlePhone || !selected || selected.phone || selected.fictitious || sitePending || phoneBusy !== null) return;
    if (googleAsked.current.has(selected.externalId)) return;
    const t = setTimeout(() => {
      if (googleAsked.current.has(selected.externalId)) return;
      googleAsked.current.add(selected.externalId);
      lookupPhones([selected], selected.externalId);
    }, 0);
    return () => clearTimeout(t);
    // `lookupPhones` est recréée à chaque rendu ; seuls ces états décident de l'appel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [googlePhone, selected, sitePending, phoneBusy]);
  /** Libellé et couleur de l'état du site, selon que la recherche a eu lieu ou non. */
  const siteLabel = (b: Business): { label: string; pending: boolean } => {
    const eff = effectiveStatus(b);
    if (eff !== "aucun") return { label: STATUS[eff].label, pending: false };
    const r = lookups[b.externalId];
    if (r?.state === "aucun") return { label: "Aucun site trouvé", pending: false };
    if (r?.state === "possible") return { label: "Site possible, à confirmer", pending: false };
    if (b.fictitious || b.source === "demo") return { label: STATUS.aucun.label, pending: false };
    if (!r && lookupReason(b) && !lookupPaused) return { label: "Recherche de son site…", pending: true };
    return { label: "Site à vérifier", pending: false };
  };
  const lookupLeft = lookupPaused ? 0 : lookupTodo.length;
  const lookupFound = useMemo(() => all.filter((b) => lookups[b.externalId]?.state === "trouve").length, [all, lookups]);
  const selectedIndex = selected ? results.indexOf(selected) : -1;
  /** Passe au commerce précédent ou suivant de la liste, sans quitter la fiche. */
  const step = (dir: 1 | -1) => {
    const next = results[selectedIndex + dir];
    if (!next) return;
    if (selectedIndex + dir >= shown) setShown((n) => n + PAGE);
    select(next.externalId, true);
  };
  const potential = results.reduce<[number, number]>(
    (sum, r) => {
      const e = estimatePrice(r.trade, effectiveStatus(r));
      return e ? [sum[0] + e[0], sum[1] + e[1]] : sum;
    },
    [0, 0],
  );
  const demo = form.source === "demo";

  const searchForm = (compact: boolean) => (
    <form
      className={`grid grid-cols-2 gap-3 text-left ${compact ? "" : `mt-5 rounded-3xl border border-white/15 bg-[#080c20]/60 p-4 backdrop-blur-md sm:p-5 xl:grid-cols-[0.8fr_1.1fr_1.1fr_auto_auto]`}`}
      onSubmit={(e) => {
        e.preventDefault();
        void run(form);
      }}
    >
      <div>
        <label htmlFor="pays" className={lbl}>Pays</label>
        <input id="pays" list="liste-pays" value={form.pays} onChange={(e) => update("pays", e.target.value)} placeholder="Ex. France" className={field} autoComplete="off" />
        <datalist id="liste-pays">
          {countries.map((c) => <option key={c} value={c} />)}
        </datalist>
      </div>
      <div>
        <label htmlFor="q" className={lbl}>{form.villes.length ? `Villes (${citiesOf(form).length}/${MAX_CITIES})` : "Ville"}</label>
        {form.villes.length > 0 && (
          <ul className="mb-2 flex flex-wrap gap-1.5" data-villes-choisies>
            {form.villes.map((v) => (
              <li key={v} className="inline-flex items-center gap-1 rounded-full bg-ciel/20 py-0.5 pr-0.5 pl-2.5 text-xs font-semibold text-white ring-1 ring-ciel-300/40">
                {v}
                <button type="button" onClick={() => update("villes", form.villes.filter((x) => x !== v))} aria-label={`Retirer ${v}`} className="grid size-5 place-items-center rounded-full text-white/70 hover:bg-white/15 hover:text-white">×</button>
              </li>
            ))}
          </ul>
        )}
        <input id="q" list="lieux" value={form.q} onChange={(e) => update("q", e.target.value)} placeholder={form.villes.length ? "Une autre ville…" : "Toutes les villes"} className={field} autoComplete="off" />
        {citiesOf(form).length < MAX_CITIES && (
          <button
            type="button"
            disabled={!form.q.trim()}
            onClick={() => setForm((f) => ({ ...f, q: "", villes: citiesOf(f) }))}
            className="mt-1.5 text-xs font-semibold text-ciel-200 transition hover:text-white disabled:text-white/35"
            data-ajouter-ville
          >
            + Ajouter une ville
          </button>
        )}
        {demo && isFrance(form.pays) && (
          <datalist id="lieux">
            {demoCities.map((c) => <option key={c.name} value={c.name} />)}
          </datalist>
        )}
      </div>
      <div className={compact ? "col-span-2" : "col-span-2 xl:col-span-1"}>
        <label htmlFor="metier" className={lbl}>Type de commerce</label>
        <input id="metier" list="metiers" value={form.metier} onChange={(e) => update("metier", e.target.value)} placeholder="Tous les commerces" className={field} autoComplete="off" />
        <datalist id="metiers">
          {TRADE_IDEAS.map((t) => <option key={t} value={t} />)}
        </datalist>
      </div>
      {demoAllowed && (
        <div className="col-span-2 xl:col-span-1">
          <span className={lbl}>Source</span>
          <div className="grid grid-cols-2 rounded-xl bg-white/[0.07] p-1 text-sm font-semibold">
            {([realSource, "demo"] as const).map((s) => (
              <button type="button" key={s} onClick={() => update("source", s)} className={`rounded-lg px-3 py-1.5 ${form.source === s ? "bg-white text-encre shadow-sm" : "text-white/60"}`}>
                {s === "demo" ? "Démo" : "Réelle"}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className={`flex items-end ${compact ? "col-span-2" : "col-span-2 xl:col-span-1"}`}>
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-ciel px-6 py-2.5 text-sm font-semibold text-white shadow-[0_0_30px_-6px_rgb(61_123_240/0.9),inset_0_1px_0_rgb(255_255_255/0.35)] transition hover:bg-ciel-400 disabled:opacity-60">
          {loading ? "Recherche…" : "Rechercher"}
        </button>
      </div>
    </form>
  );
  const sourceBadge = (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${demo ? "bg-amber-400/15 text-amber-200 ring-amber-300/30" : "bg-emerald-400/15 text-emerald-200 ring-emerald-300/30"}`}>
      {demo ? "Données de démo — commerces fictifs" : form.source === "google" ? "Données réelles — Google Places" : "Commerces réels — registre SIRENE et © OpenStreetMap"}
    </span>
  );
  const alert = error && <p role="alert" className="mt-4 rounded-xl bg-rose-500/15 px-4 py-3 text-left text-sm text-rose-200 ring-1 ring-rose-400/30">{error}</p>;

  return (
    <div className={`dv-day relative isolate flex min-h-screen flex-col overflow-clip font-ui text-white lg:min-h-[calc(100vh-var(--dv-top,3.5rem))] ${data ? "lg:h-[calc(100vh-var(--dv-top,3.5rem))] lg:min-h-0" : ""}`}>
      {/* Pas de fond ici : le ciel animé de la galaxie (posé par l'espace de travail) se voit derrière la planète. */}

      {/* Accueil de l'explorateur : la recherche au-dessus de la planète */}
      {!data && (
        <div className="dv-hide pointer-events-none relative z-20 px-4 pt-8 pb-10 sm:px-6 sm:pt-12">
          <div className="pointer-events-auto mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-bold tracking-[-0.03em] text-balance [text-shadow:0_2px_24px_rgb(4_5_12/0.9)] sm:text-[2.6rem] sm:leading-[1.1]">
              Où cherchez-vous vos prochains clients ?
            </h1>
            <div className="mt-3">{sourceBadge}</div>
            <p className="mx-auto mt-3 max-w-xl text-white/80 [text-shadow:0_1px_12px_rgb(4_5_12/0.95)]">
              Choisissez qui vous cherchez, puis un pays, une ville et un type de commerce.
            </p>
            <TargetCards value={form.cible} onChange={setCible} />
            {searchForm(false)}
            {demo && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
                <span className="text-white/45">Essayer :</span>
                {["France", ...demoCities.slice(0, 8).map((c) => c.name)].map((c) => (
                  <button key={c} type="button" onClick={() => quick(c)} className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-white/85 transition hover:border-ciel-300 hover:bg-white/10">
                    {c}
                  </button>
                ))}
              </div>
            )}
            {alert}
          </div>
        </div>
      )}

      <div className={data ? "relative flex min-h-0 flex-1 flex-col-reverse lg:block" : "absolute inset-0 z-10"}>
        {/* Résultats : panneau flottant au-dessus de la carte */}
        {data && (
          <aside className="dv-hide relative z-20 flex min-h-0 flex-col border-white/12 bg-[#080c20] lg:absolute lg:top-4 lg:bottom-4 lg:left-4 lg:w-[420px] lg:overflow-y-auto lg:overscroll-contain lg:rounded-3xl dv-scroll lg:border lg:bg-[#080c20]/75 lg:shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)] lg:backdrop-blur-xl">
            <div className="border-b border-white/10 p-4">
              <div className="mb-3 hidden lg:block"><BackStep onBack={backToSearch} tone="sombre" /></div>
              {searchForm(true)}
              {alert}
            </div>
            <div className="border-b border-white/10 px-4 py-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h1 className="text-lg font-bold tracking-tight">
                  {data.indexTotal != null && data.indexTotal > results.length
                    ? <><span data-affiches={results.length}>{results.length.toLocaleString("fr-FR")} affiché{results.length > 1 ? "s" : ""}</span> <span className="text-sm font-semibold text-white/55" data-reperes={data.indexTotal}>sur {data.indexTotal.toLocaleString("fr-FR")} commerces repérés</span>{" "}</>
                    : hidden > 0
                      ? <><span data-affiches={results.length}>{results.length.toLocaleString("fr-FR")} affiché{results.length > 1 ? "s" : ""}</span> <span className="text-sm font-semibold text-white/55" data-trouves={scopeTotal}>sur {scopeTotal.toLocaleString("fr-FR")} commerces trouvés</span>{" "}</>
                      : <>{results.length.toLocaleString("fr-FR")} commerce{results.length > 1 ? "s" : ""}{" "}</>}
                  {data.zones && data.zones.length > 1 ? (cityFilter ? `autour de ${cityFilter}` : `dans ${data.zones.length} villes`) : data.scope === "pays" ? (data.where ?? `en ${data.center.label}`) : `autour de ${data.center.label}`}
                </h1>
              </div>
              {hidden > 0 && !enriching && (
                <p className="mt-1.5 text-xs leading-relaxed text-white/65" data-masques>
                  {data.indexTotal != null && data.indexTotal > scopeTotal
                    ? <>{scopeTotal.toLocaleString("fr-FR")} commerces chargés sur {data.indexTotal.toLocaleString("fr-FR")} repérés</>
                    : <>La recherche a trouvé {scopeTotal.toLocaleString("fr-FR")} commerce{scopeTotal > 1 ? "s" : ""}</>} : {counts.sans.toLocaleString("fr-FR")} sans site internet et {counts.avec.toLocaleString("fr-FR")} avec un site
                  {counts.avec > 0 ? ` (dont ${counts.faible.toLocaleString("fr-FR")} à améliorer)` : ""}. {hidden.toLocaleString("fr-FR")} {hidden > 1 ? "sont masqués" : "est masqué"} par vos filtres ({hiddenBy.join(", ")}).{" "}
                  <button type="button" onClick={showAll} className="font-semibold text-white underline" data-tout-afficher>
                    Tout afficher
                  </button>
                </p>
              )}
              {phoneless > 0 && (
                <p className="mt-1.5 text-xs leading-relaxed text-white/65" data-sans-numero={phoneless}>
                  <strong className="font-semibold text-white">{phoneless.toLocaleString("fr-FR")} commerce{phoneless > 1 ? "s" : ""} sans numéro de téléphone connu</strong> {phoneless > 1 ? "ne sont pas affichés" : "n'est pas affiché"} : le registre des entreprises ne fournit pas les numéros, seuls ceux retrouvés sur OpenStreetMap{googlePhone ? " ou sur Google" : ""} en ont un.{" "}
                  <button type="button" onClick={() => { setWithPhone(false); setShown(PAGE); }} className="font-semibold text-white underline" data-afficher-sans-numero>
                    Afficher aussi les commerces sans numéro
                  </button>
                </p>
              )}
              {data.coverage && (
                <div className="mt-2 rounded-2xl bg-white/[0.05] p-3 text-xs leading-relaxed text-white/70 ring-1 ring-white/10" data-couverture data-lot={data.coverage.lot}>
                  <p>
                    <strong className="text-white">Couverture réelle :</strong> {data.coverage.pagesRead.toLocaleString("fr-FR")} page{data.coverage.pagesRead > 1 ? "s" : ""} du registre lue{data.coverage.pagesRead > 1 ? "s" : ""} sur {data.coverage.pagesTotal.toLocaleString("fr-FR")}
                    {data.coverage.registry ? ` (${data.coverage.registry.toLocaleString("fr-FR")} entreprises recensées)` : ""}.
                    {data.indexTotal != null && <> {data.indexTotal.toLocaleString("fr-FR")} commerce{data.indexTotal > 1 ? "s" : ""} de ce métier repéré{data.indexTotal > 1 ? "s" : ""} en France{data.addedThisLot ? `, dont ${data.addedThisLot.toLocaleString("fr-FR")} nouveau${data.addedThisLot > 1 ? "x" : ""} avec ce lot` : ""}.</>}
                  </p>
                  <p className="mt-1 text-white/50">Le registre ne détaille pour un pays entier que le siège de chaque entreprise : les autres établissements d&apos;un réseau apparaissent en cherchant par ville.</p>
                  {data.coverage.more ? (
                    <button type="button" disabled={lotBusy} onClick={() => void nextLot()} className="mt-2 rounded-full bg-white/10 px-3 py-1.5 font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/15 disabled:opacity-50" data-lot-suivant>
                      {lotBusy ? "Lecture du lot suivant…" : "Lire le lot suivant du registre"}
                    </button>
                  ) : (
                    <p className="mt-1 font-semibold text-emerald-200">Toutes les pages accessibles du registre ont été lues pour ce métier.</p>
                  )}
                </div>
              )}
              {filed && (
                <p role="status" className="mt-2 rounded-xl bg-emerald-400/12 px-3 py-2 text-sm text-emerald-100 ring-1 ring-emerald-300/25" data-ranges>
                  {filed.added > 0 ? `${filed.added.toLocaleString("fr-FR")} prospect${filed.added > 1 ? "s" : ""} ajouté${filed.added > 1 ? "s" : ""} à votre CRM` : "Aucun nouveau prospect ajouté"}
                  {counted ? ` · ${filed.charged.toLocaleString("fr-FR")} crédit${filed.charged > 1 ? "s" : ""} utilisé${filed.charged > 1 ? "s" : ""}` : ""}
                  {filed.known > 0 ? ` · ${filed.known.toLocaleString("fr-FR")} déjà présent${filed.known > 1 ? "s" : ""}` : ""}.{" "}
                  <Link href="/app/prospects" className="font-semibold underline">Voir mes prospects</Link>
                </p>
              )}
              {data.zones && data.zones.length > 1 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Filtrer par ville" data-villes>
                  {[{ label: null as string | null, n: ranked.length }, ...data.zones.map((z) => ({ label: z.label as string | null, n: zoneCounts[z.label] ?? 0 }))].map((z) => (
                    <button
                      key={z.label ?? "toutes"}
                      type="button"
                      aria-pressed={cityFilter === z.label}
                      onClick={() => {
                        setCityFilter(z.label);
                        setSelectedId(null);
                        setShown(PAGE);
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 transition ${cityFilter === z.label ? "bg-white text-encre ring-white" : "bg-white/[0.06] text-white/80 ring-white/15 hover:bg-white/10"}`}
                    >
                      {z.label ?? "Toutes les villes"} <span className="tabular-nums opacity-60">{z.n}</span>
                    </button>
                  ))}
                </div>
              )}
              {data.missed && data.missed.length > 0 && (
                <p className="mt-2 text-xs text-amber-200">Rien trouvé pour : {data.missed.join(", ")}. Vérifiez l&apos;orthographe de la ville.</p>
              )}
              {searched && (
                <button
                  type="button"
                  disabled={watching !== "non"}
                  onClick={() => {
                    setWatching("envoi");
                    addWatch({ q: searched.q, pays: searched.pays, metier: searched.metier, known: all.map((b) => b.externalId) })
                      .then(() => setWatching("oui"))
                      .catch((e) => {
                        setWatching("non");
                        setError(errorText(e, "La veille n'a pas pu être enregistrée."));
                      });
                  }}
                  className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition ${watching === "oui" ? "bg-emerald-400/15 text-emerald-200 ring-emerald-300/30" : "bg-white/[0.06] text-white ring-white/20 hover:bg-white/10"}`}
                  data-veille
                >
                  {watching === "oui" ? "🔔 Recherche en veille : vous serez prévenu des nouveaux commerces" : watching === "envoi" ? "Enregistrement…" : "🔔 Mettre cette recherche en veille"}
                </button>
              )}
              {potential[1] > 0 && (
                <p className="mt-0.5 text-sm text-white/65">
                  Potentiel estimé : <strong className="font-semibold text-emerald-300">{euros(potential[0])} à {euros(potential[1])}</strong>
                </p>
              )}
              {enriching && (
                <p className="mt-1 flex items-center gap-2 text-xs text-white/55" data-complement>
                  <span className="size-1.5 animate-pulse rounded-full bg-ciel-300" /> Téléphones et sites internet en cours de vérification…
                </p>
              )}
              {!enriching && (lookupLeft > 0 || lookupFound > 0) && (
                <p className="mt-1 flex items-center gap-2 text-xs text-white/55" data-recherche-sites aria-live="polite">
                  {lookupLeft > 0 && <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-ciel-300" />}
                  <span>
                    {lookupLeft > 0 ? `Recherche du site de ${lookupLeft.toLocaleString("fr-FR")} commerce${lookupLeft > 1 ? "s" : ""} affiché${lookupLeft > 1 ? "s" : ""} sans site connu…` : "Sites vérifiés pour les commerces affichés."}
                    {lookupFound > 0 && ` ${lookupFound.toLocaleString("fr-FR")} site${lookupFound > 1 ? "s" : ""} trouvé${lookupFound > 1 ? "s" : ""} : ${lookupFound > 1 ? "ces commerces sont passés" : "ce commerce est passé"} dans « Avec site internet ».`}
                  </span>
                </p>
              )}
              <TargetCards value={form.cible} onChange={setCible} counts={{ sans: counts.sans, avec: improvOnly ? counts.faible : counts.avec }} compact />
              <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Affiner la liste">
                {form.cible !== "sans" && (
                  <button
                    type="button"
                    aria-pressed={improvOnly}
                    onClick={() => {
                      setImprovOnly((v) => !v);
                      setShown(PAGE);
                    }}
                    title="Sites où l'analyse de la page d'accueil a relevé des points à améliorer"
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 transition ${improvOnly ? "bg-white text-encre ring-white" : "bg-white/[0.05] text-white/75 ring-white/15 hover:ring-white/40"}`}
                    data-a-ameliorer
                  >
                    <span className={`h-2 w-2 rounded-full ${STATUS.faible.dot}`} />
                    Sites à améliorer uniquement <span className="tabular-nums opacity-60">{counts.faible}</span>
                  </button>
                )}
                <button
                  type="button"
                  aria-pressed={withPhone}
                  onClick={() => {
                    setWithPhone((v) => !v);
                    setShown(PAGE);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 transition ${withPhone ? "bg-emerald-300 text-encre ring-emerald-300" : "bg-white/[0.05] text-white/75 ring-white/15 hover:bg-white/10"}`}
                >
                  📞 Avec téléphone <span className="tabular-nums opacity-60">{phoneCount}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={withPhotos}
                  onClick={() => {
                    setWithPhotos((v) => !v);
                    setShown(PAGE);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 transition ${withPhotos ? "bg-emerald-300 text-encre ring-emerald-300" : "bg-white/[0.05] text-white/75 ring-white/15 hover:bg-white/10"}`}
                >
                  📷 Avec photos en ligne <span className="tabular-nums opacity-60">{photoCount}</span>
                </button>
                {newCount > 0 && (
                  <button
                    type="button"
                    aria-pressed={onlyNew}
                    onClick={() => {
                      setOnlyNew((v) => !v);
                      setShown(PAGE);
                    }}
                    title="Commerces ouverts depuis moins d'un an, d'après le registre des entreprises"
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 transition ${onlyNew ? "bg-amber-300 text-encre ring-amber-300" : "bg-amber-300/10 text-amber-100 ring-amber-300/30 hover:bg-amber-300/20"}`}
                    data-nouveaux
                  >
                    🆕 Nouveaux commerces <span className="tabular-nums opacity-70">{newCount}</span>
                  </button>
                )}
              </div>
              {noPhones && all.length > 0 && (
                <p className="mt-2 rounded-xl bg-ciel-300/10 px-3 py-2 text-xs leading-relaxed text-white/80 ring-1 ring-ciel-300/25" data-pays-sans-tel>
                  {data.scope === "pays"
                    ? "Sur un pays entier, les commerces viennent du registre des entreprises, sans leur numéro. Indiquez une ville pour obtenir les téléphones et l'analyse de leur site."
                    : "Aucun de ces commerces n'a de numéro public dans le registre des entreprises ni sur OpenStreetMap. Ils sont tous affichés : ouvrez une fiche pour chercher son numéro en un clic."}
                  {data.scope !== "pays" && <><br />{googleButton(results, "lot", `Chercher leurs numéros sur Google (${Math.min(25, results.filter((b) => !b.phone).length)} premiers)`)}</>}
                </p>
              )}
              {!enriching && withPhone && all.length > phoneCount && (
                <p className="mt-2 rounded-xl bg-amber-400/10 px-3 py-2 text-xs leading-relaxed text-amber-100 ring-1 ring-amber-300/25" data-sans-tel>
                  {phoneCount === 0
                    ? "Aucun numéro de téléphone n'a pu être récupéré pour cette recherche : la source des coordonnées ne répond pas en ce moment. "
                    : `Seuls les ${phoneCount.toLocaleString("fr-FR")} commerces avec un numéro de téléphone sont listés. `}
                  <button type="button" onClick={() => { setWithPhone(false); setShown(PAGE); }} className="font-semibold underline">
                    Afficher aussi les {(all.length - phoneCount).toLocaleString("fr-FR")} sans numéro
                  </button>
                  {data.scope !== "pays" && <><br />{googleButton(all.filter((b) => !cityFilter || data.zoneOf?.[b.externalId] === cityFilter), "lot", "Chercher les numéros manquants sur Google (25 premiers)")}</>}
                </p>
              )}
              {phoneNote && <p role="status" className="mt-2 text-xs text-emerald-200" data-google-note>{phoneNote}</p>}
              <div className="mt-3">{sourceBadge}</div>
              {(data.source === "osm" || data.source === "sirene") && (
                <p className="mt-2 text-xs leading-relaxed text-white/50">
                  {data.total && data.total > all.length
                    ? `${data.total.toLocaleString("fr-FR")} commerces trouvés, les ${all.length.toLocaleString("fr-FR")} ${data.scope === "ville" ? "plus proches" : "premiers"} sont listés : précisez la ville ou le type de commerce pour tout voir. `
                    : ""}
                  Websolt cherche le site de chaque commerce affiché sans site. Un site au nom très différent de celui du commerce peut lui échapper : vérifiez avant d&apos;appeler.
                </p>
              )}
            </div>
            {importable.length > 0 && !enriching && (
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-white/10 px-4 py-2.5 text-sm" data-selection>
                <label className="flex min-h-9 cursor-pointer items-center gap-2.5 font-semibold">
                  <input type="checkbox" checked={allChosen} onChange={pickAll} className="h-5 w-5 accent-emerald-500" data-tout-selectionner />
                  {importable.length > IMPORT_MAX ? `Sélectionner les ${IMPORT_MAX} premiers` : `Tout sélectionner (${importable.length.toLocaleString("fr-FR")})`}
                </label>
                <span className="text-xs text-white/60">{counted ? "1 crédit par nouveau prospect" : "La recherche ne coûte rien"}</span>
              </div>
            )}
            <ul ref={listRef} className="min-h-0 flex-1 space-y-2 p-3 lg:flex-none">
              {visible.map((b) => {
                const isActive = activeId === b.externalId;
                const prospectId = saved[b.externalId];
                const eff = effectiveStatus(b);
                const st = STATUS[eff];
                const price = estimatePrice(b.trade, eff);
                return (
                  <li
                    key={b.externalId}
                    data-id={b.externalId}
                    data-categorie={siteCategory(b)}
                    onMouseEnter={() => setHoverId(b.externalId)}
                    onMouseLeave={() => setHoverId(null)}
                    onClick={() => select(b.externalId, false)}
                    className={`cursor-pointer rounded-2xl border p-3.5 transition ${selectedId === b.externalId ? "border-ciel-300 bg-white/[0.09] shadow-[0_0_30px_-8px_rgb(61_123_240/0.9)]" : isActive ? "border-white/25 bg-white/[0.07]" : "border-white/8 bg-white/[0.03] hover:border-white/20"}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      {!prospectId && (demoAllowed || !b.fictitious) && (
                        <input type="checkbox" checked={picked.has(b.externalId)} onChange={() => pick(b.externalId)} onClick={(e) => e.stopPropagation()} aria-label={`Sélectionner ${b.name}`} className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-emerald-500" data-cocher />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-semibold text-white">{b.name}</h2>
                          {b.fictitious && <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white/60 uppercase">Fictif</span>}
                          {b.openedAt && isNew(b.openedAt, now) && <span className="rounded bg-amber-300/15 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-amber-200 uppercase ring-1 ring-amber-300/30">Nouveau · {openedLabel(b.openedAt)}</span>}
                          <BusinessChips b={b} now={now} />
                        </div>
                        <p className="mt-0.5 flex items-center gap-1.5 text-sm text-white/70">
                          <span className={`h-2 w-2 rounded-full ${st.dot}`} />
                          {b.activity} · {data.scope === "pays" ? b.city : `${b.distanceKm} km`}
                        </p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ${siteLabel(b).pending ? "bg-white/8 text-white/60 ring-white/15" : st.pill}`} data-etat-site={siteLabel(b).pending ? "recherche" : lookups[b.externalId]?.state ?? eff}>{siteLabel(b).label}</span>
                    </div>
                    <p className="mt-1.5 text-sm text-white/50">{b.address}, {b.postalCode} {b.city}</p>
                    <p className="text-sm text-white/50">
                      {b.phone ?? (
                        b.fictitious ? <span className="text-white/35 italic">Téléphone non disponible</span> : (
                          <span className="text-white/45" data-numero={phoneChecks[b.externalId] ? "introuvable" : "a-trouver"}>
                            {phoneChecks[b.externalId] ? `Numéro introuvable sur Google (vérifié le ${shortDay(phoneChecks[b.externalId])}) · chercher : ` : "Numéro à trouver : "}
                            {phoneLookup(b).map((l, k) => (
                              <span key={l.label}>
                                {k > 0 && " · "}
                                <a href={l.href} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="font-medium text-ciel-300 underline hover:text-white">{l.label}</a>
                              </span>
                            ))}
                          </span>
                        )
                      )}
                    </p>
                    {eff === "faible" && (
                      <ul className="mt-1.5 space-y-0.5 text-xs text-rose-200/85">
                        {b.siteIssues.map((s) => <li key={s}>• {s}</li>)}
                      </ul>
                    )}
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] text-white/50 ring-1 ring-white/10">Source : {b.sourceLabel}</span>
                      {price && <span className="text-sm font-semibold text-emerald-300 tabular-nums">{euros(price[0]).replace(" €", "")} à {euros(price[1])}</span>}
                    </div>
                    <div className="mt-2.5" onClick={(e) => e.stopPropagation()}>
                      {prospectId ? (
                        <Link href={`/app/prospects/${prospectId}`} className={`${small} border-emerald-400/40 bg-emerald-400/15 text-emerald-200`}>
                          ✓ Voir la fiche
                        </Link>
                      ) : (
                        <button onClick={() => save(b)} disabled={savingId === b.externalId} className={`${small} border-white/20 bg-white/[0.06] text-white hover:border-ciel-300 hover:bg-white/10`}>
                          {savingId === b.externalId ? "…" : counted ? "+ Enregistrer · 1 crédit" : "+ Enregistrer comme prospect"}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
              {moreNote && <li className="rounded-2xl bg-white/[0.05] px-4 py-2.5 text-xs text-white/75 ring-1 ring-white/10" data-suite-note role="status">{moreNote}</li>}
              {results.length <= visible.length && indexLeft > 0 && (
                <li>
                  <button type="button" disabled={lotBusy} onClick={() => void moreIndex()} className="w-full rounded-2xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm font-semibold text-white transition hover:border-ciel-300 hover:bg-white/10 disabled:opacity-50" data-index-suite>
                    {lotBusy ? "Chargement…" : `Charger la suite des commerces repérés (${indexLeft.toLocaleString("fr-FR")} restant${indexLeft > 1 ? "s" : ""})`}
                  </button>
                </li>
              )}
              {results.length > visible.length && (
                <li>
                  <button type="button" onClick={() => setShown((n) => n + PAGE * 2)} className="w-full rounded-2xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm font-semibold text-white transition hover:border-ciel-300 hover:bg-white/10">
                    Afficher plus ({(results.length - visible.length).toLocaleString("fr-FR")} restants)
                  </button>
                </li>
              )}
              {results.length === 0 && (
                <li className="px-4 py-12 text-center text-white/50">Aucun commerce ne correspond. Changez de ville, de type de commerce ou de filtre.</li>
              )}
            </ul>
            {chosen.length > 0 && (
              <div className="sticky bottom-0 z-10 flex items-center gap-2 border-t border-white/15 bg-[#0a1130]/95 p-3 backdrop-blur" data-barre-import>
                <button type="button" onClick={() => setPicked(new Set())} className="min-h-11 rounded-xl px-3 text-sm font-semibold text-white/75 hover:text-white">Annuler</button>
                <button type="button" onClick={() => setToImport(chosen.slice(0, IMPORT_MAX).map((b) => ({ b, zone: zoneFor(b) })))} className="min-h-11 flex-1 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-[#04160f] transition hover:bg-emerald-400" data-importer>
                  Importer {chosen.length > 1 ? `les ${chosen.length.toLocaleString("fr-FR")} commerces` : "ce commerce"}{counted ? ` · ${chosen.length.toLocaleString("fr-FR")} crédit${chosen.length > 1 ? "s" : ""}` : ""}
                </button>
              </div>
            )}
          </aside>
        )}

        {/* Scène : la planète, puis le plan détaillé */}
        <div className={data ? `relative isolate z-0 ${selected ? "h-[max(52vh,30rem)]" : "h-[52vh]"} shrink-0 lg:absolute lg:inset-0 lg:h-auto` : "absolute inset-0"} data-zone-carte>
          <div className={`absolute inset-0 ${stage === "plan" && data && !loading ? "invisible" : ""}`}>
            <Globe target={target} searching={loading} points={points} activeId={activeId} onSelect={selectFromStage} onHover={setHoverId} />
          </div>
          {data && !loading && stage === "plan" && (
            <div className="absolute inset-0">
              <ExplorerMap results={visible} center={data.center} activeId={activeId} focusId={selectedId} onSelect={selectFromStage} onHover={setHoverId} />
            </div>
          )}
          {data && !loading && (
            <>
              {/* Sur téléphone, la carte est en haut de page : la flèche de retour s'y pose, en haut à gauche. */}
              <BackStep onBack={backToSearch} tone="sombre" hideLabel className="absolute top-3 left-3 z-[1100] bg-[#080c20]/70 backdrop-blur lg:hidden" />
              <div className="absolute top-3 right-3 z-[1100] grid grid-cols-2 rounded-full bg-[#080c20]/70 p-1 text-xs font-semibold ring-1 ring-white/15 backdrop-blur">
                {(["globe", "plan"] as const).map((v) => (
                  <button key={v} type="button" aria-pressed={stage === v} onClick={() => { if (zoomTimer.current) clearTimeout(zoomTimer.current); setStage(v); }} className={`rounded-full px-3.5 py-1.5 ${stage === v ? "bg-white text-encre" : "text-white/70"}`}>
                    {v === "globe" ? "Planète" : "Plan détaillé"}
                  </button>
                ))}
              </div>
              <div className={`absolute left-3 z-[1100] flex-wrap gap-x-4 gap-y-1 rounded-2xl bg-[#080c20]/70 px-3.5 py-2 text-xs text-white/80 ring-1 ring-white/15 backdrop-blur lg:left-[452px] ${selected ? "hidden lg:flex" : "flex"} bottom-3`}>
                {(["aucun", "faible", "correct"] as const).map((s) => (
                  <span key={s} className="inline-flex items-center gap-1.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${STATUS[s].dot}`} />
                    {STATUS[s].label}
                  </span>
                ))}
              </div>
            </>
          )}

          {/* Fiche du commerce sélectionné */}
          {data && !loading && selected && (() => {
            const eff = effectiveStatus(selected);
            const st = STATUS[eff];
            const price = estimatePrice(selected.trade, eff);
            return (
              // La fiche ne dépasse jamais la carte : son titre reste en haut, le reste défile à l'intérieur
              // (sur téléphone, une fiche plus haute que la carte passait sous les barres du haut, nom invisible).
              <div role="dialog" aria-label={selected.name} className="absolute inset-x-3 bottom-3 z-[1200] flex max-h-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#080c20]/85 shadow-[0_30px_80px_-10px_rgb(0_0_0/0.9)] backdrop-blur-xl lg:inset-x-auto lg:top-1/2 lg:bottom-auto lg:left-auto lg:right-14 lg:max-h-[calc(100%-2rem)] lg:w-[350px] lg:-translate-y-1/2" data-fiche-commerce>
                <div className="flex shrink-0 items-start justify-between gap-3 px-5 pt-5 pb-1">
                  <h2 className="text-xl leading-tight font-bold tracking-tight" data-fiche-nom>{selected.name}</h2>
                  <button type="button" onClick={() => setSelectedId(null)} aria-label="Fermer la fiche" className="-mt-1 -mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white">✕</button>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5" data-fiche-corps>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                  <span className="text-white/65">{selected.activity}</span>
                  <span className={`inline-flex items-center gap-1.5 font-semibold ${eff === "aucun" ? "text-emerald-300" : eff === "faible" ? "text-rose-300" : "text-white/60"}`}>
                    <span className={`h-2 w-2 rounded-full ${siteLabel(selected).pending ? "animate-pulse bg-ciel-300" : st.dot}`} />
                    <span data-fiche-etat-site>{siteLabel(selected).label}</span>
                  </span>
                </p>
                <p className="mt-2 inline-block rounded-full bg-white/[0.07] px-2.5 py-1 text-xs text-white/60 ring-1 ring-white/10">
                  {selected.fictitious ? "Commerce fictif — " : ""}Source : {selected.sourceLabel}
                </p>
                <div className="mt-3 space-y-1.5 border-t border-white/10 pt-3 text-sm text-white/80">
                  <p>📍 {selected.address}, {selected.postalCode} {selected.city}</p>
                  <p>
                    📞 {selected.phone ?? (
                      selected.fictitious ? <span className="text-white/40 italic">Téléphone non disponible</span> : (
                        <span className="text-white/60" data-numero={phoneChecks[selected.externalId] ? "introuvable" : "a-trouver"}>
                          {phoneChecks[selected.externalId] ? `Numéro introuvable sur Google (vérifié le ${shortDay(phoneChecks[selected.externalId])}). Chercher ailleurs : ` : "Chercher le numéro : "}
                          {phoneLookup(selected).map((l, k) => (
                            <span key={l.label}>{k > 0 && " · "}<a href={l.href} target="_blank" rel="noreferrer" className="font-medium text-ciel-300 underline hover:text-white">{l.label}</a></span>
                          ))}
                          <br />
                          {googleButton([selected], selected.externalId, "Trouver le numéro sur sa fiche Google")}
                          {phoneNote && phoneBusy === null && <span className="mt-1 block text-xs text-white/55">{phoneNote}</span>}
                        </span>
                      )
                    )}
                  </p>
                  {selected.website && (
                    <p className="truncate text-white/55">
                      🔗 <a href={selected.website} target="_blank" rel="noreferrer" className="underline decoration-white/30 hover:text-white">{selected.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</a>
                    </p>
                  )}
                </div>
                {lookupNote(lookups[selected.externalId]) && (
                  <p className="mt-2 rounded-xl bg-white/[0.06] px-3 py-2 text-xs leading-relaxed text-white/70 ring-1 ring-white/10" data-fiche-recherche-site>
                    {lookupNote(lookups[selected.externalId])}
                    {lookups[selected.externalId]?.state === "possible" && (
                      <>
                        {" "}
                        <a href={(lookups[selected.externalId] as { url: string }).url} target="_blank" rel="noreferrer" className="font-medium text-ciel-300 underline hover:text-white">Ouvrir ce site</a>
                      </>
                    )}
                  </p>
                )}
                {eff === "faible" && (
                  <ul className="mt-2 space-y-0.5 text-xs text-rose-200/85">
                    {selected.siteIssues.map((s) => <li key={s}>• {s}</li>)}
                  </ul>
                )}
                {price && (
                  <div className="mt-3 border-t border-white/10 pt-3">
                    <p className="text-[11px] font-semibold tracking-wider text-white/50 uppercase">Prix de vente estimé</p>
                    <p className="mt-0.5 text-3xl font-bold tracking-tight text-emerald-300 tabular-nums">
                      {euros(price[0]).replace(" €", "")} – {euros(price[1])}
                    </p>
                    <p className="text-xs text-white/40">Fourchette indicative, à ajuster à votre offre.</p>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => createSiteFor(selected)}
                  disabled={creatingId === selected.externalId}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-ciel px-6 py-3 font-semibold text-white shadow-[0_0_36px_-6px_rgb(61_123_240/0.95),inset_0_1px_0_rgb(255_255_255/0.35)] transition hover:bg-ciel-400 disabled:opacity-60"
                >
                  ✦ {creatingId === selected.externalId ? "Ouverture…" : eff === "aucun" ? "Créer son site" : "Refaire son site"}
                </button>
                {counted && !saved[selected.externalId] && <p className="mt-2 text-center text-xs text-white/60">Ajoute ce commerce à votre CRM (1 crédit). Le jeton n&apos;est utilisé qu&apos;au moment où vous choisissez un modèle.</p>}
                {saved[selected.externalId] ? (
                  <Link href={`/app/prospects/${saved[selected.externalId]}`} className="mt-2 flex min-h-11 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-400/15 text-sm font-semibold text-emerald-200">Dans votre CRM · voir la fiche</Link>
                ) : (demoAllowed || !selected.fictitious) && (
                  <button type="button" onClick={() => pick(selected.externalId)} aria-pressed={picked.has(selected.externalId)} className="mt-2 flex min-h-11 w-full items-center justify-center rounded-2xl border border-white/20 bg-white/[0.06] text-sm font-semibold transition hover:bg-white/10" data-cocher-fiche>
                    {picked.has(selected.externalId) ? "✓ Sélectionné pour l'import" : "Ajouter à la sélection"}
                  </button>
                )}
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-3 text-sm" data-fiche-nav>
                  <button type="button" onClick={() => step(-1)} disabled={selectedIndex <= 0} aria-label="Prospect précédent" className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold text-white/75 ring-1 ring-white/15 transition hover:bg-white/10 hover:text-white disabled:opacity-30">
                    <span aria-hidden>←</span> Précédent
                  </button>
                  <span className="text-xs text-white/45 tabular-nums">{(selectedIndex + 1).toLocaleString("fr-FR")} / {results.length.toLocaleString("fr-FR")}</span>
                  <button type="button" onClick={() => step(1)} disabled={selectedIndex >= results.length - 1} aria-label="Prospect suivant" className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3 py-1.5 font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/15 disabled:opacity-30" data-suivant>
                    Suivant <span aria-hidden>→</span>
                  </button>
                </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
      {toImport && <ImportDialog items={toImport} what={form.metier.trim() || "commerces"} onClose={() => setToImport(null)} onDone={imported} />}
      {/* Recherche en cours : au-dessus de tout, au centre de l'écran, à droite de la barre de navigation. */}
      {loading && (
        <div className={`dv-swirl pointer-events-none fixed inset-0 z-[1300] flex items-center justify-center px-4 lg:left-64 ${data ? "lg:pl-[452px]" : ""}`} role="status" aria-live="polite" data-analyse>
          <SearchLoader />
        </div>
      )}
    </div>
  );
}
