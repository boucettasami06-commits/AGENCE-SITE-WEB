"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { googleProfile } from "@/app/actions";
import { background } from "@/lib/background";
import { needsSiteCheck } from "@/lib/site-check";
import { isBooking, platformOf, type PlatformVia } from "@/lib/platforms";
import { errorText } from "@/lib/errors";
import { bestCallSlot } from "@/lib/qualify/calltime";
import { DAY_NAMES, dayText, localNow, openStatus, parseOsmHours, timeZoneAt, weekFromGoogle, type OpenState, type ParsedHours } from "@/lib/qualify/hours";
import { approach, opportunities, qualify } from "@/lib/qualify/score";
import { btn, card } from "@/components/ui/styles";
import { useCredits } from "@/components/billing/CreditsBar";
import type { GoogleSnapshot, Prospect } from "@/lib/types";

/* ---------- Petits éléments visuels ---------- */

const PATHS: Record<string, string> = {
  phone: "M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9",
  instagram: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4m5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8m5.5-1.5h.01",
  facebook: "M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v7h4v-7h3l1-4h-4V8",
  tiktok: "M14 3v11a3.5 3.5 0 1 1-3-3.5M14 3c.5 3 2.5 5 5 5",
  linkedin: "M4 9h4v11H4zM6 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4M10 9h4v1.5c.6-1 1.9-1.8 3.5-1.8 2.6 0 3.5 1.7 3.5 4.6V20h-4v-6c0-1.3-.4-2.2-1.6-2.2S14 12.8 14 14v6h-4z",
  map: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21m0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
  bell: "M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",
  note: "M5 4h14v16H5zM8 8h8M8 12h8M8 16h5",
  check: "M5 12l5 5 9-10",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2",
  spark: "M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z",
  route: "M12 3l9 9-9 9-9-9zM9.500 14v-2.500h5M12.500 9.500l2 2-2 2",
  calendar: "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4",
  share: "M8 12a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0M21 5.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0M21 18.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0M7.800 10.900l8.400-4.300M7.800 13.100l8.400 4.300",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
};
function Icon({ name, className = "h-4 w-4" }: { name: keyof typeof PATHS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  );
}

const OPEN_STYLE: Record<OpenState, string> = {
  ouvert: "bg-sauge-100 text-sauge",
  ferme_bientot: "bg-cuivre-100 text-cuivre-800",
  ouvre_bientot: "bg-cuivre-100 text-cuivre-800",
  ferme: "bg-alerte/10 text-alerte",
  ferme_aujourdhui: "bg-alerte/10 text-alerte",
  inconnu: "bg-encre/5 text-encre/60",
};
const LEVEL_STYLE = { elevee: "bg-sauge-100 text-sauge", moyenne: "bg-cuivre-100 text-cuivre-800", faible: "bg-encre/5 text-encre/60" } as const;

const fmtDate = (iso: string | undefined) => {
  const d = iso ? new Date(iso) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }) : null;
};
const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
const short = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, "")}`;

const ORIGIN_TEXT = { osm: "OpenStreetMap · non vérifié", site: "Lien sur son site officiel", registre: "Registre des entreprises", manuel: "Saisi par vous", recherche: "Trouvé et vérifié par Websolt", google: "Sa fiche Google" } as const;
/** D'où vient le numéro de téléphone. */
const PHONE_ORIGIN = { ...ORIGIN_TEXT, site: "Lu sur son site officiel", google: "Affiché sur sa fiche Google" } as const;

/** Heure courante, rafraîchie toutes les 30 secondes (seulement côté navigateur, pour un affichage juste). */
function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

/** Statut d'ouverture en direct, pour la liste des prospects. */
export function OpenBadge({ p }: { p: Pick<Prospect, "presence" | "lat" | "lng"> }) {
  const now = useNow();
  const hours = useMemo(() => parseOsmHours(p.presence.hours?.raw), [p.presence.hours?.raw]);
  if (!now || !hours) return null;
  const s = openStatus(hours, now, timeZoneAt(p.lat, p.lng));
  if (s.state === "inconnu") return null;
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${OPEN_STYLE[s.state]}`} title={s.detail ?? undefined} data-open-state={s.state}>{s.label}</span>;
}

/**
 * Ce qu'une vérification de fond a appris : site, téléphone et présence en ligne seulement. Le statut, les notes
 * et le reste de la fiche viennent de l'utilisateur et ne sont jamais remplacés par une lecture plus ancienne.
 */
const fromCheck = (n: Prospect): Partial<Prospect> => ({ presence: n.presence, website: n.website, phone: n.phone });

const VIA_TEXT: Record<PlatformVia, string> = { site: "lien sur son site", google: "sa fiche Google", osm: "OpenStreetMap", manuel: "ajouté par vous" };

/** Réservation en ligne : plateformes repérées (Planity, Salonkee…), avec l'endroit où le lien a été trouvé. */
function BookingLine({ p, googleSite }: { p: Prospect; googleSite?: string | null }) {
  const pr = p.presence;
  const list = (pr.platforms ?? []).filter((x) => isBooking(x.name));
  const gName = googleSite ? platformOf(googleSite) : null;
  if (gName && isBooking(gName) && !list.some((x) => x.name === gName)) list.push({ name: gName, url: googleSite!, via: "google" });
  // Fiches vérifiées avant ce relevé : seul le nom de la page vers laquelle renvoie la fiche Google est connu.
  const legacy = !list.length && pr.siteCheck?.listing && isBooking(pr.siteCheck.listing) ? pr.siteCheck.listing : null;
  // Seules les sources réellement consultées sont citées.
  const sources = [pr.checkedAt && "son site", pr.siteCheck?.google && "sa fiche Google", p.source === "osm" && "OpenStreetMap"].filter(Boolean) as string[];
  const checked = sources.length > 0;
  return (
    <p className="flex flex-wrap items-center gap-1.5 text-sm text-encre/75" data-reservation={list.length || legacy ? "oui" : checked || pr.siteCheck ? "non" : "inconnu"}>
      {list.length ? (
        list.map((x) => (
          <a key={x.name} href={x.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full bg-sauge-100 px-2.5 py-0.5 font-semibold text-sauge hover:underline" data-plateforme={x.name}>
            {x.name}
            {x.via && <span className="font-normal opacity-75">· {VIA_TEXT[x.via]}</span>}
          </a>
        ))
      ) : legacy ? (
        <span className="rounded-full bg-sauge-100 px-2.5 py-0.5 font-semibold text-sauge" data-plateforme={legacy}>{legacy} <span className="font-normal opacity-75">· sa fiche Google</span></span>
      ) : checked ? (
        <span>Aucune plateforme repérée (Planity, Salonkee, Treatwell…) · vérifié : {sources.join(", ")}</span>
      ) : pr.siteCheck ? (
        <span>Aucune plateforme repérée · aucun site ni fiche Google consultable pour le vérifier</span>
      ) : (
        <span>Pas encore vérifiée</span>
      )}
    </p>
  );
}

/* ---------- La fiche ---------- */

export function CompanyProfile({
  p,
  hasModel,
  googleEnabled,
  onPlan,
  onNote,
  onProspect,
  status: crmStatus,
  hasSite = false,
}: {
  /** Étape du prospect dans le suivi, telle qu'elle est affichée dans la fiche. */
  status?: ReactNode;
  /** Un site a déjà été créé pour ce prospect. */
  hasSite?: boolean;
  p: Prospect;
  /** Un modèle de site Websolt existe pour ce métier. */
  hasModel: boolean;
  /** La clé Google Places est configurée et le compte n'est pas un compte de démo. */
  googleEnabled: boolean;
  onPlan: () => void;
  onNote: () => void;
  onProspect: (patch: Partial<Prospect>) => void;
}) {
  const now = useNow();
  const counted = Boolean(useCredits()?.info.counted);
  const pr = p.presence;
  const tz = timeZoneAt(p.lat, p.lng);
  const [google, setGoogle] = useState<GoogleSnapshot | null>(null);
  const [gState, setGState] = useState<"idle" | "busy" | "none" | string>("idle");
  const needsRefresh = !p.fictitious && Boolean(p.externalId && /^(osm|sirene)-/.test(p.externalId)) && !pr.openDataAt;
  const [refreshing, setRefreshing] = useState(needsRefresh);
  // Site jamais vérifié par la méthode en cours : on le vérifie à l'ouverture de la fiche (recherche s'il n'en a pas de connu,
  // contrôle de l'adresse s'il en a un). Preuve exigée pour retenir un site : son numéro ou son adresse sur la page.
  const needsSite = needsSiteCheck(p);
  const [siteBusy, setSiteBusy] = useState(needsSite);
  useEffect(() => {
    if (!needsSite) return;
    let live = true;
    background<Prospect | null>("site", { id: p.id })
      .then((next) => live && next && onProspect(fromCheck(next)))
      .catch(() => {})
      .finally(() => live && setSiteBusy(false));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.id]);
  // Première ouverture d'un prospect enregistré avant ces fiches : on relit une fois ses données ouvertes.
  useEffect(() => {
    if (!needsRefresh) return;
    let live = true;
    background<Prospect>("donnees", { id: p.id })
      .then((next) => live && onProspect(fromCheck(next)))
      .catch(() => {})
      .finally(() => live && setRefreshing(false));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.id]);

  const input = { name: p.name, activity: p.activity, phone: p.phone, email: p.email, website: p.website, presence: pr, hasModel, fictitious: p.fictitious };
  const q = qualify(input);
  const opps = opportunities(input, q);

  // Horaires : la fiche Google consultée (jours exceptionnels compris) passe avant les horaires enregistrés.
  const stored = useMemo(() => parseOsmHours(pr.hours?.raw), [pr.hours?.raw]);
  const fromGoogle = useMemo<ParsedHours | null>(() => (google ? weekFromGoogle(google.current.length ? google.current : google.regular) : null), [google]);
  const regularGoogle = useMemo<ParsedHours | null>(() => (google ? weekFromGoogle(google.regular) : null), [google]);
  const hours = fromGoogle ?? stored;
  const hoursSource = fromGoogle
    ? `Fiche Google, consultée à ${fmtTime(google!.fetchedAt)}`
    : pr.hours
      ? `${pr.hours.source === "osm" ? "OpenStreetMap" : "Son site officiel"}, ${pr.hours.source === "osm" ? "renseigné ou vérifié le" : "lu le"} ${fmtDate(pr.hours.checkedAt) ?? "—"}`
      : null;
  const status = now ? openStatus(hours, now, tz) : null;
  const slot = now ? bestCallSlot(p.activity, hours, now, tz) : null;
  const today = now ? localNow(now, tz).day : -1;
  const closedForGood = google?.status === "CLOSED_PERMANENTLY";
  const closedTemp = google?.status === "CLOSED_TEMPORARILY";

  const email = p.email || pr.email || null;
  const mapsHref = google?.mapsUri ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([p.name, p.address, p.postalCode, p.city].filter(Boolean).join(" "))}`;
  const photos = google?.photos.length ? google.photos : (pr.photos ?? []).map((url) => ({ url, author: null, authorUri: null }));

  // Téléphone : sa provenance et, quand sa fiche Google a été consultée, la date de cette vérification.
  const phoneCheckDay = pr.phoneCheck ? fmtDate(pr.phoneCheck.at) : null;
  const phoneFrom = pr.origins?.phone ? PHONE_ORIGIN[pr.origins.phone] : p.source === "google" ? "Google Places" : undefined;
  const phoneOrigin = phoneFrom && pr.origins?.phone === "google" && phoneCheckDay ? `${phoneFrom} · vérifié le ${phoneCheckDay}` : phoneFrom;
  const phoneMissing = !pr.phoneCheck
    ? "Numéro à trouver"
    : pr.phoneCheck.status === "trouve"
    ? "Numéro affiché sur sa fiche Google : à consulter depuis « Coordonnées »"
    : pr.phoneCheck.status === "sans_numero"
      ? `Numéro introuvable : sa fiche Google n'en affiche aucun (vérifié le ${phoneCheckDay ?? "récemment"})`
      : `Numéro introuvable : aucune fiche Google ne correspond avec certitude (vérifié le ${phoneCheckDay ?? "récemment"})`;
  const loadGoogle = () => {
    setGState("busy");
    googleProfile(p.id)
      .then((g) => {
        setGoogle(g);
        setGState(g ? "idle" : "none");
        if (g) onProspect({ presence: { ...pr, googlePlaceId: g.placeId } });
      })
      .catch((e) => setGState(errorText(e, "La fiche Google n'a pas pu être consultée.")));
  };

  const place = [p.address, `${p.postalCode} ${p.city}`.trim()].filter(Boolean).join(", ");
  type Action = { key: string; label: string; icon: keyof typeof PATHS; href?: string; onClick?: () => void; primary?: boolean };
  const actions: Action[] = [
    ...(p.phone ? [{ key: "tel", label: "Appeler", icon: "phone" as const, href: tel(p.phone), primary: true }] : []),
    ...(place ? [{ key: "itineraire", label: "Itinéraire", icon: "route" as const, href: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${p.name} ${place}`)}` }] : []),
    { key: "rappel", label: "Rappel", icon: "bell", onClick: onPlan },
    { key: "note", label: "Note", icon: "note", onClick: onNote },
    ...(email ? [{ key: "mail", label: "E-mail", icon: "mail" as const, href: `mailto:${email}` }] : []),
    { key: "maps", label: "Voir sur Maps", icon: "map", href: mapsHref },
  ];
  const socials = ([["Instagram", "instagram", pr.instagram, pr.origins?.instagram], ["Facebook", "facebook", pr.facebook, pr.origins?.facebook], ["TikTok", "tiktok", pr.tiktok, pr.origins?.tiktok], ["LinkedIn", "linkedin", pr.linkedin, pr.origins?.linkedin]] as const).filter((x) => x[2]);
  // Ce qui manque à la fiche, avec l'endroit où le compléter plus bas.
  const missing = ([[!p.phone, "Téléphone", "#coordonnees"], [!email, "E-mail", "#coordonnees"], [!p.contactName, "Nom du gérant", "#coordonnees"], [!socials.length, "Réseaux sociaux", "#presence"]] as [boolean, string, string][]).filter((x) => x[0]);
  const sources = [
    p.source === "osm" && "OpenStreetMap (données ouvertes, © contributeurs OpenStreetMap)",
    p.source === "sirene" && "Registre des entreprises SIRENE (INSEE)",
    p.source === "google" && "Google Places",
    p.source === "manuel" && "Saisie manuelle",
    p.source === "demo" && "Commerce fictif de démonstration",
    pr.org?.establishments != null && p.source !== "sirene" && "Registre des entreprises SIRENE (INSEE)",
    pr.siteCheck && (pr.siteCheck.found ? `Recherche de site Websolt du ${fmtDate(pr.siteCheck.at)} (${pr.siteCheck.evidence ?? "preuve relevée sur la page"})` : `Recherche de site Websolt du ${fmtDate(pr.siteCheck.at)} : ${pr.siteCheck.tried ?? "plusieurs"} adresses essayées, aucune ne montre son numéro ou son adresse`),
    pr.checkedAt && `Son site officiel, analysé le ${fmtDate(pr.checkedAt)}`,
    google && `Fiche Google, consultée à ${fmtTime(google.fetchedAt)} (non enregistrée)`,
  ].filter(Boolean) as string[];

  const hasCoords = p.lat != null && p.lng != null && !p.fictitious;
  const bbox = hasCoords ? [p.lng! - 0.004, p.lat! - 0.0025, p.lng! + 0.004, p.lat! + 0.0025].join(",") : "";

  const origin = (text: string | undefined) => text && <span className={`block text-xs ${text.includes("non vérifié") ? "text-cuivre-800" : "text-encre/60"}`}>{text}</span>;
  const row = (icon: keyof typeof PATHS, label: string, body: ReactNode, key: string) => (
    <li className="flex gap-3.5 px-5 py-3" data-ligne={key}>
      <span className="mt-0.5 shrink-0 text-cuivre-800" title={label}><Icon name={icon} className="h-5 w-5" /></span>
      <div className="min-w-0 flex-1 text-[15px] text-encre"><span className="sr-only">{label} : </span>{body}</div>
    </li>
  );
  const none = (text: string) => <span className="text-encre/60">{text}</span>;
  const link = "break-words font-medium text-encre underline decoration-encre/30 underline-offset-4 hover:decoration-encre";

  return (
    <section className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]" data-fiche-entreprise>
      {/* La fiche du commerce, dans l'ordre d'une fiche d'établissement */}
      <div className={`${card} overflow-hidden`} data-fiche-commerce>
        <div className={`grid h-52 bg-encre-100 sm:h-60 ${photos.length && hasCoords ? "grid-cols-[1.4fr_1fr]" : ""}`} data-photos={photos.length}>
          {photos.length > 0 && (
            <div className="flex snap-x snap-mandatory overflow-x-auto" tabIndex={0} role="group" aria-label={`Photos de ${p.name}`}>
              {photos.slice(0, 6).map((ph) => <img key={ph.url} src={ph.url} alt="" className="h-full w-full shrink-0 snap-start object-cover" />)}
            </div>
          )}
          {hasCoords ? (
            <iframe title={`Carte : ${p.name}`} src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${p.lat},${p.lng}`} className="h-full w-full border-0" loading="lazy" data-carte />
          ) : !photos.length && (
            <div className="grid place-items-center bg-[linear-gradient(135deg,#1b2358,#0a1130)] text-6xl font-bold text-white/85" aria-hidden>{p.name.trim().charAt(0).toUpperCase()}</div>
          )}
        </div>
        {(photos.length > 0 || hasCoords) && (
          <p className="px-5 pt-2 text-[11px] text-encre/60">
            {photos.length > 0 && (google?.photos.length ? `Photos Google${google.photos.some((x) => x.author) ? ` de ${[...new Set(google.photos.map((x) => x.author).filter(Boolean))].slice(0, 3).join(", ")}` : ""}` : "Photos de son site officiel")}
            {photos.length > 0 && hasCoords ? " · " : ""}{hasCoords && "Carte © contributeurs OpenStreetMap"}
          </p>
        )}
        <div className="px-5 pt-3">
          <h1 className="text-[1.7rem] leading-tight font-semibold tracking-tight text-encre sm:text-3xl">{p.name}</h1>
          <p className="mt-1 text-[15px] text-encre/75">{google?.category ?? p.activity}{p.city ? ` · ${p.city}` : ""}</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px]">
            {status && status.state !== "inconnu" ? (
              <>
                <span className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${OPEN_STYLE[status.state]}`} data-statut-ouverture={status.state}>{status.label}</span>
                <span className="text-encre/75" data-compteur>{status.detail}</span>
              </>
            ) : <span className="text-encre/60" data-compteur="aucun">{hours?.uncertain ? "Horaires variables selon la période" : "Horaires non renseignés"}</span>}
            {google?.rating != null && <span className="inline-flex items-center gap-1 font-semibold text-cuivre-800" data-note-google><Icon name="star" className="h-4 w-4" /> {google.rating.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} · {google.ratingCount ?? 0} avis Google</span>}
            {p.fictitious && <span className="rounded bg-encre/5 px-2 py-0.5 text-xs font-semibold text-encre/70">Commerce fictif</span>}
            {closedForGood && <span className="rounded-full bg-alerte/10 px-2.5 py-0.5 text-xs font-bold text-alerte">Fermé définitivement selon Google</span>}
            {closedTemp && <span className="rounded-full bg-alerte/10 px-2.5 py-0.5 text-xs font-bold text-alerte">Fermé temporairement selon Google</span>}
          </p>
          {google?.summary && <p className="mt-2 text-sm leading-relaxed text-encre/75">{google.summary}</p>}
        </div>

        <div className="mt-4 flex gap-1 overflow-x-auto border-b border-encre/10 px-3 pb-4" data-actions-rapides>
          {actions.map((a) => {
            const inner = (
              <>
                <span className={`grid h-12 w-12 place-items-center rounded-full transition ${a.primary ? "bg-cuivre text-white group-hover:bg-cuivre-700" : "border border-encre/25 text-encre group-hover:border-encre/60"}`}><Icon name={a.icon} className="h-5 w-5" /></span>
                <span className="mt-1.5 text-center text-[13px] leading-tight font-medium text-encre">{a.label}</span>
              </>
            );
            const cls = "group flex w-[4.9rem] shrink-0 flex-col items-center";
            return a.href ? (
              <a key={a.key} href={a.href} target={a.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={cls} data-action={a.key}>{inner}</a>
            ) : (
              <button key={a.key} type="button" onClick={a.onClick} className={cls} data-action={a.key}>{inner}</button>
            );
          })}
        </div>

        <ul className="divide-y divide-encre/10" data-coordonnees>
          {row("map", "Adresse", place || none("Adresse non renseignée"), "adresse")}
          {row("phone", "Téléphone", p.phone ? <><a href={tel(p.phone)} className={link}>{p.phone}</a>{origin(phoneOrigin)}</> : google?.phone ? <><a href={tel(google.phone)} className={link}>{google.phone}</a> <span translate="no" className="text-xs text-encre/70">Google Maps</span></> : none(phoneMissing), "telephone")}
          {row("clock", "Horaires", hours ? (
            <details data-horaires>
              <summary className="cursor-pointer">{today >= 0 ? <>Aujourd&apos;hui : <strong className="font-semibold">{dayText(hours.week[today])}</strong></> : "Horaires de la semaine"}</summary>
              <ul className="mt-2 text-sm">
                {DAY_NAMES.map((d, i) => (
                  <li key={d} className={`flex justify-between gap-3 py-1 ${i === today ? "font-semibold text-encre" : "text-encre/75"}`}><span>{d}</span><span className="text-right tabular-nums">{dayText(hours.week[i])}</span></li>
                ))}
              </ul>
              {google?.specialDays.length ? <p className="mt-2 text-xs font-semibold text-cuivre-800">Horaires exceptionnels cette semaine : {google.specialDays.map((d) => new Date(`${d}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })).join(", ")}{regularGoogle ? " (déjà pris en compte ci-dessus)" : ""}.</p> : null}
              {(stored?.notes ?? []).map((n) => <p key={n} className="mt-1.5 text-xs text-encre/65">{n}.</p>)}
              <p className="mt-2 text-xs text-encre/60">{hoursSource ? `Source : ${hoursSource}. ` : ""}Heure locale ({tz === "Europe/Paris" ? "heure de Paris" : tz}).</p>
            </details>
          ) : pr.hours?.raw ? <span className="font-mono text-sm">{pr.hours.raw}</span> : none("Horaires non renseignés"), "horaires")}
          {row("globe", "Site internet", p.website ? <><a href={p.website} target="_blank" rel="noreferrer" className={link}>{short(p.website)}</a>{siteBusy ? <span className="block text-xs text-encre/60" data-recherche-site>Vérification de son site internet…</span> : origin(pr.origins?.website ? ORIGIN_TEXT[pr.origins.website] : undefined)}</> : siteBusy ? none("Recherche de son site internet…") : pr.siteCheck?.maybe ? <a href="#presence" className={link}>Site possible à confirmer</a> : none("Aucun site internet connu"), "site")}
          {row("calendar", "Réservation en ligne", <BookingLine p={p} googleSite={google?.website} />, "reservation")}
          {email && row("mail", "E-mail", <><a href={`mailto:${email}`} className={link}>{email}</a>{origin(p.email ? "Saisi par vous" : pr.origins?.email ? ORIGIN_TEXT[pr.origins.email] : undefined)}</>, "email")}
          {row("share", "Réseaux sociaux", socials.length ? (
            <span className="flex flex-wrap gap-2">
              {socials.map(([label, icon, href, o]) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" title={o ? ORIGIN_TEXT[o] : undefined} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-encre/20 px-3 text-sm font-medium hover:border-encre/50"><Icon name={icon} />{label}</a>
              ))}
            </span>
          ) : none("Aucun réseau social relevé"), "reseaux")}
          {row("star", "Avis et photos", <a href={mapsHref} target="_blank" rel="noreferrer" className={link}>Voir ses avis et ses photos sur Google Maps</a>, "avis")}
        </ul>
        {missing.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-encre/10 px-5 py-4 text-sm" data-completer>
            <span className="font-semibold text-encre">Compléter la fiche</span>
            {missing.map(([, label, href]) => <a key={label} href={href} className="inline-flex min-h-9 items-center rounded-full border border-dashed border-encre/35 px-3 text-encre/85 hover:border-encre">+ {label}</a>)}
          </div>
        )}
        {(refreshing || googleEnabled) && (
          <div className="flex flex-wrap items-center gap-3 px-5 pb-4 text-xs text-encre/65">
            {refreshing && <span data-maj>Mise à jour des données ouvertes de cet établissement…</span>}
            {googleEnabled && !p.fictitious && <button onClick={loadGoogle} disabled={gState === "busy"} className={btn.small} data-fiche-google>{gState === "busy" ? "Consultation de Google…" : google ? "Actualiser la fiche Google" : "Compléter avec la fiche Google"}</button>}
            {gState !== "idle" && gState !== "busy" && <span>{gState === "none" ? "Aucune fiche Google ne correspond avec certitude à cet établissement." : gState}</span>}
          </div>
        )}
        <details className="border-t border-encre/10 px-5 py-3 text-xs leading-relaxed text-encre/65" data-sources>
          <summary className="cursor-pointer font-semibold">Sources des informations</summary>
          <p className="mt-1.5">{sources.join(" · ") || "—"}. Les données enregistrées ne sont pas vérifiées en temps réel ; la date de chaque information est indiquée. Un réseau social n&apos;est affiché que s&apos;il est déclaré dans les données ouvertes, lié depuis son site officiel ou saisi par vous.</p>
        </details>
      </div>

      {/* Ce que l'utilisateur peut en faire */}
      <div className="min-w-0 space-y-5">
        <div className={`${card} p-5`} data-pourquoi>
          <h2 className="text-lg font-semibold text-encre">{opps[0]?.title ?? "Pas d'opportunité nette relevée"}</h2>
          {opps[0] && <ul className="mt-1.5 space-y-0.5 text-sm text-encre/75">{opps[0].evidence.map((e) => <li key={e}>{e}</li>)}</ul>}
          <p className="mt-3 text-[15px] leading-relaxed text-encre/85" data-approche><strong className="font-semibold text-encre">Approche suggérée.</strong> {approach(input, q)}</p>
          <Link href={`/app/prospects/${p.id}/demo`} className={`${btn.copper} mt-4 min-h-12 w-full`} data-creer-demo>
            {hasSite ? "Créer un autre site" : p.website ? "Refaire son site" : "Créer son site"}{counted ? " · 1 jeton" : ""}
          </Link>
          {opps.length > 1 && (
            <ul className="mt-4 space-y-3 border-t border-encre/10 pt-4">
              {opps.slice(1).map((o) => <li key={o.title} className="text-sm"><p className="font-semibold text-encre">{o.title}</p><p className="mt-0.5 text-encre/70">{o.evidence.join(" · ")}</p></li>)}
            </ul>
          )}
        </div>

        <div className={`${card} divide-y divide-encre/10 px-5`}>
          {crmStatus && <div className="flex flex-wrap items-center justify-between gap-2 py-4"><span className="text-sm text-encre/70">Étape du suivi</span>{crmStatus}</div>}
          <div className="py-4" data-meilleur-moment>
            <p className="text-sm text-encre/70">Meilleur moment pour appeler</p>
            {slot ? (
              <>
                <p className="mt-0.5 text-lg font-semibold text-encre" data-creneau>{slot.label}</p>
                <p className="text-sm text-encre/75">{slot.countdown ?? "Sans horaires officiels : pas de compte à rebours."}</p>
                <details className="mt-1.5 text-xs leading-relaxed text-encre/65">
                  <summary className="cursor-pointer">Pourquoi ce créneau (confiance : <span data-confiance>{slot.confidence}</span>)</summary>
                  <ul className="mt-1 space-y-0.5">{slot.why.map((w) => <li key={w}>{w}</li>)}</ul>
                  <p className="mt-1">Estimation : les horaires officiels ne renseignent ni l&apos;affluence réelle ni la disponibilité du gérant.</p>
                </details>
              </>
            ) : <p className="mt-0.5 text-sm text-encre/75">Aucun créneau adapté dans les 7 prochains jours d&apos;après les horaires connus.</p>}
          </div>
          <details className="group py-4" data-qualification>
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2">
              <span className="text-sm text-encre/70">Intérêt du prospect</span>
              <span className="flex items-center gap-2"><span className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${LEVEL_STYLE[q.level]}`} data-priorite={q.level}>{q.levelLabel} · {q.score}/100</span><span className="text-sm text-encre/70 underline underline-offset-4">détail</span></span>
            </summary>
            <p className="mt-3 text-sm text-encre/75" data-type-entreprise={q.org.kind}><strong className="text-encre">{q.org.label}{q.org.brand ? ` · ${q.org.brand}` : ""}.</strong> {q.org.decisionLabel} <span className="text-xs text-encre/60">(fiabilité : {q.org.reliability})</span></p>
            <ul className="mt-1 space-y-0.5 text-xs text-encre/65">{q.org.evidence.map((e) => <li key={e}>{e}</li>)}</ul>
            <ul className="mt-3 space-y-1.5 text-sm">
              {q.factors.map((f) => (
                <li key={f.label} className="flex items-start justify-between gap-3">
                  <span className="min-w-0"><span className="font-medium text-encre/90">{f.label}</span><span className="block text-xs text-encre/65">{f.detail}</span></span>
                  <span className={`shrink-0 text-xs font-bold tabular-nums ${f.points > 0 ? "text-sauge" : f.points < 0 ? "text-alerte" : "text-encre/50"}`}>{f.points > 0 ? `+${f.points}` : f.points}</span>
                </li>
              ))}
            </ul>
          </details>
          {p.calls.length > 0 && (
            <div className="py-4 text-sm" data-dernier-echange>
              <p className="text-encre/70">Dernier échange</p>
              <p className="mt-0.5 font-medium text-encre">{p.calls[0].result} · {new Date(p.calls[0].at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" })}</p>
              {p.calls[0].note && <p className="mt-0.5 line-clamp-2 text-encre/75">{p.calls[0].note}</p>}
              <a href="#historique" className="mt-1 inline-block text-encre/75 underline underline-offset-4">Voir l&apos;historique</a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
