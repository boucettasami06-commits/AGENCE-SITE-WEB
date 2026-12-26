"use client";

import { useEffect, useMemo, useState } from "react";
import { googleProfile } from "@/app/actions";
import { background } from "@/lib/background";
import { isBooking, platformOf, type PlatformVia } from "@/lib/platforms";
import { errorText } from "@/lib/errors";
import { bestCallSlot } from "@/lib/qualify/calltime";
import { DAY_NAMES, dayText, localNow, openStatus, parseOsmHours, timeZoneAt, weekFromGoogle, type OpenState, type ParsedHours } from "@/lib/qualify/hours";
import { approach, opportunities, qualify } from "@/lib/qualify/score";
import { btn, card } from "@/components/ui/styles";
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
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : null;
};
const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
const short = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, "")}`;

const ORIGIN_TEXT = { osm: "OpenStreetMap · non vérifié", site: "Lien sur son site officiel", registre: "Registre des entreprises", manuel: "Saisi par vous", recherche: "Trouvé et vérifié par Websolt" } as const;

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
    <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-encre/65" data-reservation={list.length || legacy ? "oui" : checked || pr.siteCheck ? "non" : "inconnu"}>
      <span className="font-semibold text-encre/75">Réservation en ligne :</span>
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
        <span>aucune plateforme repérée (Planity, Salonkee, Treatwell…) · vérifié : {sources.join(", ")}</span>
      ) : pr.siteCheck ? (
        <span>aucune plateforme repérée · aucun site ni fiche Google consultable pour le vérifier</span>
      ) : (
        <span>pas encore vérifiée</span>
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
}: {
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
  const pr = p.presence;
  const tz = timeZoneAt(p.lat, p.lng);
  const [google, setGoogle] = useState<GoogleSnapshot | null>(null);
  const [gState, setGState] = useState<"idle" | "busy" | "none" | string>("idle");
  const needsRefresh = !p.fictitious && Boolean(p.externalId && /^(osm|sirene)-/.test(p.externalId)) && !pr.openDataAt;
  const [refreshing, setRefreshing] = useState(needsRefresh);
  // Site jamais recherché : on le cherche à l'ouverture de la fiche (preuve exigée : son numéro ou son adresse sur la page).
  const needsSite = !p.fictitious && !p.website && (!pr.siteCheck || (googleEnabled && !pr.siteCheck.google));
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

  const loadGoogle = () => {
    setGState("busy");
    googleProfile(p.id)
      .then((g) => {
        setGoogle(g);
        setGState(g ? "idle" : "none");
        if (g && !p.phone && g.phone) onProspect({ phone: g.phone });
        if (g) onProspect({ presence: { ...pr, googlePlaceId: g.placeId } });
      })
      .catch((e) => setGState(errorText(e, "La fiche Google n'a pas pu être consultée.")));
  };

  type Action = { key: string; label: string; icon: keyof typeof PATHS; href?: string; onClick?: () => void; primary?: boolean };
  const actions: Action[] = [
    ...(p.phone ? [{ key: "tel", label: "Appeler", icon: "phone" as const, href: tel(p.phone), primary: true }] : []),
    ...(email ? [{ key: "mail", label: "E-mail", icon: "mail" as const, href: `mailto:${email}` }] : []),
    ...(p.website ? [{ key: "site", label: "Site", icon: "globe" as const, href: p.website }] : []),
    ...(pr.instagram ? [{ key: "ig", label: "Instagram", icon: "instagram" as const, href: pr.instagram }] : []),
    ...(pr.facebook ? [{ key: "fb", label: "Facebook", icon: "facebook" as const, href: pr.facebook }] : []),
    { key: "maps", label: "Google Maps", icon: "map", href: mapsHref },
    { key: "rappel", label: "Programmer un rappel", icon: "bell", onClick: onPlan },
    { key: "note", label: "Ajouter une note", icon: "note", onClick: onNote },
  ];

  const contacts: { label: string; icon: keyof typeof PATHS; value: string | null; href?: string; origin?: string }[] = [
    { label: "Téléphone", icon: "phone", value: p.phone, href: p.phone ? tel(p.phone) : undefined, origin: pr.origins?.phone ? ORIGIN_TEXT[pr.origins.phone] : p.source === "google" ? "Google Places" : undefined },
    { label: "E-mail", icon: "mail", value: email, href: email ? `mailto:${email}` : undefined, origin: p.email ? "Saisi par vous" : pr.origins?.email ? ORIGIN_TEXT[pr.origins.email] : undefined },
    { label: "Site internet", icon: "globe", value: p.website ? short(p.website) : null, href: p.website ?? undefined, origin: pr.origins?.website ? ORIGIN_TEXT[pr.origins.website] : undefined },
    { label: "Instagram", icon: "instagram", value: pr.instagram ? short(pr.instagram) : null, href: pr.instagram, origin: pr.origins?.instagram ? ORIGIN_TEXT[pr.origins.instagram] : undefined },
    { label: "Facebook", icon: "facebook", value: pr.facebook ? short(pr.facebook) : null, href: pr.facebook, origin: pr.origins?.facebook ? ORIGIN_TEXT[pr.origins.facebook] : undefined },
    { label: "TikTok", icon: "tiktok", value: pr.tiktok ? short(pr.tiktok) : null, href: pr.tiktok, origin: pr.origins?.tiktok ? ORIGIN_TEXT[pr.origins.tiktok] : undefined },
    { label: "LinkedIn", icon: "linkedin", value: pr.linkedin ? short(pr.linkedin) : null, href: pr.linkedin, origin: pr.origins?.linkedin ? ORIGIN_TEXT[pr.origins.linkedin] : undefined },
  ];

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

  return (
    <section className={`${card} mt-6 overflow-hidden`} data-fiche-entreprise>
      {/* En-tête façon fiche d'établissement */}
      <div className="flex flex-wrap items-start gap-4 p-5">
        <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#393a8f] text-xl font-bold text-white" aria-hidden>
          {photos[0] ? <img src={photos[0].url} alt="" className="h-full w-full object-cover" /> : p.name.trim().charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wide text-encre/50 uppercase">{google?.category ?? p.activity}</p>
          <p className="mt-0.5 text-sm text-encre/70">{[p.address, `${p.postalCode} ${p.city}`.trim()].filter(Boolean).join(", ") || p.city}{p.city ? " · France" : ""}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${LEVEL_STYLE[q.level]}`} data-priorite={q.level}>{q.levelLabel} · {q.score}/100</span>
            <span className="rounded-full bg-encre/5 px-2.5 py-0.5 text-xs font-semibold text-encre/75" data-type-entreprise={q.org.kind}>{q.org.label}{q.org.brand ? ` · ${q.org.brand}` : ""}</span>
            {status && <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${OPEN_STYLE[status.state]}`} data-statut-ouverture={status.state}>{status.label}</span>}
            {google?.rating != null && (
              <span className="inline-flex items-center gap-1 rounded-full bg-cuivre-100 px-2.5 py-0.5 text-xs font-semibold text-cuivre-800" data-note-google>
                <Icon name="star" className="h-3.5 w-3.5" /> {google.rating.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} · {google.ratingCount ?? 0} avis Google
              </span>
            )}
            {closedForGood && <span className="rounded-full bg-alerte/10 px-2.5 py-0.5 text-xs font-bold text-alerte">Fermé définitivement selon Google</span>}
            {closedTemp && <span className="rounded-full bg-alerte/10 px-2.5 py-0.5 text-xs font-bold text-alerte">Fermé temporairement selon Google</span>}
          </div>
          <BookingLine p={p} googleSite={google?.website} />
        </div>
        <div className="gx-potentiel" role="img" aria-label={`Potentiel commercial : ${q.score} sur 100`} data-potentiel={q.score}>
          <svg viewBox="0 0 104 104" aria-hidden fill="none" strokeLinecap="round">
            <circle cx="52" cy="52" r="44" stroke="rgb(163 169 220 / 0.16)" strokeWidth="6" />
            <circle className="gx-arc" cx="52" cy="52" r="44" pathLength="100" stroke="#8f74ff" strokeWidth="6" transform="rotate(-90 52 52)" style={{ "--v": Math.max(0, Math.min(100, q.score)) } as React.CSSProperties} />
          </svg>
          <span className="absolute inset-0 grid place-content-center text-center" aria-hidden><strong className="font-display text-[1.7rem] leading-none text-white tabular-nums">{q.score}</strong><span className="mt-1 text-[11px] text-[#b7bcda]">potentiel</span></span>
        </div>
        {googleEnabled && !p.fictitious && (
          <button onClick={loadGoogle} disabled={gState === "busy"} className={btn.small} data-fiche-google>
            {gState === "busy" ? "Consultation de Google…" : google ? "Actualiser la fiche Google" : "Compléter avec la fiche Google"}
          </button>
        )}
      </div>
      {refreshing && <p className="-mt-2 px-5 pb-3 text-xs text-encre/60" data-maj>Mise à jour des données ouvertes de cet établissement…</p>}
      {siteBusy && <p className="-mt-2 px-5 pb-3 text-xs text-encre/60" data-recherche-site>Recherche de son site internet…</p>}
      {gState !== "idle" && gState !== "busy" && <p className="-mt-2 px-5 pb-3 text-xs text-encre/60">{gState === "none" ? "Aucune fiche Google ne correspond avec certitude à cet établissement." : gState}</p>}

      {/* Actions rapides */}
      <div className="flex gap-2 overflow-x-auto border-y border-encre/10 px-5 py-3" data-actions-rapides>
        {actions.map((a) => {
          const cls = `inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition ${a.primary ? "bg-cuivre text-white hover:bg-[#8569ff]" : "border border-encre/15 text-encre hover:border-encre/40"}`;
          return a.href ? (
            <a key={a.key} href={a.href} target={a.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={cls} data-action={a.key}><Icon name={a.icon} />{a.label}</a>
          ) : (
            <button key={a.key} onClick={a.onClick} className={cls} data-action={a.key}><Icon name={a.icon} />{a.label}</button>
          );
        })}
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-sauge-100 px-3.5 py-2 text-sm font-semibold text-sauge" data-action="crm"><Icon name="check" />Dans votre CRM</span>
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-2">
        <div className="min-w-0 space-y-6">
          {/* Horaires */}
          <div data-horaires>
            <h3 className="flex items-center gap-2 font-semibold text-encre"><Icon name="clock" /> Horaires d&apos;ouverture</h3>
            {status && hours && !hours.uncertain ? (
              <p className="mt-2 text-sm" data-compteur>
                <span className={`mr-2 rounded-full px-2.5 py-0.5 text-xs font-bold ${OPEN_STYLE[status.state]}`}>{status.label}</span>
                <span className="font-semibold text-encre">{status.detail}</span>
              </p>
            ) : (
              <p className="mt-2 text-sm text-encre/60" data-compteur="aucun">{hours?.uncertain ? "Horaires variables selon la période : pas de compte à rebours." : "Horaires indisponibles dans les sources consultées."}</p>
            )}
            {hours && (
              <ul className="mt-3 divide-y divide-encre/10 rounded-xl border border-encre/10 text-sm">
                {DAY_NAMES.map((d, i) => (
                  <li key={d} className={`flex justify-between gap-3 px-3 py-1.5 ${i === today ? "bg-encre/5 font-semibold text-encre" : "text-encre/75"}`}>
                    <span>{d}{i === today ? " (aujourd'hui)" : ""}</span>
                    <span className="text-right tabular-nums">{dayText(hours.week[i])}</span>
                  </li>
                ))}
              </ul>
            )}
            {!hours && pr.hours?.raw && <p className="mt-2 rounded-xl bg-encre/5 px-3 py-2 font-mono text-xs text-encre/70">{pr.hours.raw}</p>}
            {google?.specialDays.length ? <p className="mt-2 text-xs font-semibold text-cuivre-800">Horaires exceptionnels cette semaine : {google.specialDays.map((d) => new Date(`${d}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })).join(", ")}{regularGoogle ? " (déjà pris en compte ci-dessus)" : ""}.</p> : null}
            {[...(stored?.notes ?? [])].map((n) => <p key={n} className="mt-1.5 text-xs text-encre/60">{n}.</p>)}
            <p className="mt-2 text-xs text-encre/50">{hoursSource ? `Source : ${hoursSource}. ` : ""}Heure locale de l&apos;établissement ({tz === "Europe/Paris" ? "heure de Paris" : tz}).</p>
          </div>

          {/* Meilleur moment pour appeler */}
          <div className="rounded-2xl border border-cuivre/30 bg-cuivre-100/40 p-4" data-meilleur-moment>
            <h3 className="flex items-center gap-2 font-semibold text-encre"><Icon name="phone" /> Meilleur moment pour appeler</h3>
            {slot ? (
              <>
                <p className="mt-2 text-lg font-bold text-encre" data-creneau>{slot.label}</p>
                <p className="text-sm font-semibold text-cuivre-800">{slot.countdown ?? "Sans horaires officiels : pas de compte à rebours."}</p>
                <ul className="mt-2 space-y-1 text-xs leading-relaxed text-encre/70">{slot.why.map((w) => <li key={w}>• {w}</li>)}</ul>
                <p className="mt-2 text-xs text-encre/55">
                  Confiance : <strong className="text-encre/80" data-confiance>{slot.confidence}</strong>. Estimation : les horaires officiels ne renseignent ni l&apos;affluence réelle ni la disponibilité du gérant.
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-encre/60">Aucun créneau adapté dans les 7 prochains jours d&apos;après les horaires connus.</p>
            )}
          </div>

          {/* Coordonnées vérifiables */}
          <div data-coordonnees>
            <h3 className="font-semibold text-encre">Coordonnées</h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              {contacts.map((c) => (
                <li key={c.label} className="flex items-start gap-2.5">
                  <span className="mt-0.5 text-encre/50"><Icon name={c.icon} /></span>
                  <span className="w-24 shrink-0 text-encre/55">{c.label}</span>
                  <span className="min-w-0 flex-1">
                    {c.value ? (
                      <>
                        <a href={c.href} target={c.href?.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="break-all font-semibold text-encre underline underline-offset-2">{c.value}</a>
                        {c.origin && <span className={`ml-2 text-[11px] ${c.origin.includes("non vérifié") ? "text-cuivre-800" : "text-encre/45"}`}>{c.origin}</span>}
                      </>
                    ) : (
                      <span className="text-encre/40">Non trouvé</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs leading-relaxed text-encre/50">Aucun compte n&apos;est associé sur la seule ressemblance du nom : un réseau social n&apos;est affiché que s&apos;il est déclaré dans les données ouvertes, lié depuis son site officiel ou saisi par vous.</p>
          </div>
        </div>

        <div className="min-w-0 space-y-6">
          {/* Pourquoi contacter */}
          <div data-pourquoi>
            <h3 className="flex items-center gap-2 font-semibold text-encre"><Icon name="spark" /> Pourquoi contacter cette entreprise ?</h3>
            {opps.length ? (
              <ul className="mt-2 space-y-2">
                {opps.map((o) => (
                  <li key={o.title} className="rounded-xl border border-encre/10 p-3">
                    <p className="text-sm font-semibold text-encre">{o.title}</p>
                    <ul className="mt-1 space-y-0.5 text-xs text-encre/60">{o.evidence.map((e) => <li key={e}>{e}</li>)}</ul>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-encre/60">Aucune opportunité nette relevée dans les données disponibles.</p>
            )}
            <div className="mt-3 rounded-xl bg-encre/5 p-3" data-approche>
              <p className="text-xs font-bold tracking-wide text-encre/50 uppercase">Approche suggérée</p>
              <p className="mt-1 text-sm leading-relaxed text-encre/85">{approach(input, q)}</p>
            </div>
          </div>

          {/* Qualification */}
          <div data-qualification>
            <h3 className="font-semibold text-encre">Qualification · {q.score}/100</h3>
            <p className="mt-1 text-sm text-encre/70"><strong className="text-encre">{q.org.label}</strong> — {q.org.decisionLabel} <span className="text-xs text-encre/50">(fiabilité : {q.org.reliability})</span></p>
            <ul className="mt-1 space-y-0.5 text-xs text-encre/55">{q.org.evidence.map((e) => <li key={e}>{e}</li>)}</ul>
            <ul className="mt-3 space-y-1 text-sm">
              {q.factors.map((f) => (
                <li key={f.label} className="flex items-start justify-between gap-3">
                  <span className="min-w-0"><span className="font-semibold text-encre/85">{f.label}</span><span className="block truncate text-xs text-encre/50">{f.detail}</span></span>
                  <span className={`shrink-0 tabular-nums text-xs font-bold ${f.points > 0 ? "text-sauge" : f.points < 0 ? "text-alerte" : "text-encre/40"}`}>{f.points > 0 ? `+${f.points}` : f.points}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Photos, description et carte */}
          {(photos.length > 0 || google?.summary) && (
            <div data-photos>
              {google?.summary && <p className="mb-2 text-sm leading-relaxed text-encre/75">{google.summary}</p>}
              {photos.length > 0 && (
                <>
                  <div className="flex gap-2 overflow-x-auto">
                    {photos.slice(0, 6).map((ph) => <img key={ph.url} src={ph.url} alt="" loading="lazy" className="h-24 w-36 shrink-0 rounded-xl object-cover" />)}
                  </div>
                  <p className="mt-1 text-[11px] text-encre/45">
                    {google?.photos.length ? (
                      <>Photos Google{google.photos.some((x) => x.author) ? " de " : ""}{[...new Set(google.photos.map((x) => x.author).filter(Boolean))].slice(0, 3).join(", ")}</>
                    ) : "Photos de son site officiel"}
                  </p>
                </>
              )}
            </div>
          )}
          {!google?.summary && <p className="text-xs text-encre/45">Description de l&apos;entreprise : non disponible dans les sources consultées{googleEnabled ? " (complétez avec la fiche Google)" : ""}.</p>}
          {hasCoords && (
            <div data-carte>
              <iframe
                title={`Carte : ${p.name}`}
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${p.lat},${p.lng}`}
                className="h-48 w-full rounded-xl border border-encre/10"
                loading="lazy"
              />
              <p className="mt-1 text-[11px] text-encre/45">© contributeurs OpenStreetMap · <a href={mapsHref} target="_blank" rel="noreferrer" className="underline">Ouvrir dans Google Maps</a></p>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-encre/10 px-5 py-3 text-[11px] leading-relaxed text-encre/50" data-sources>
        <strong className="text-encre/60">Sources :</strong> {sources.join(" · ") || "—"}. Les données enregistrées ne sont pas vérifiées en temps réel ; la date de chaque information est indiquée.
      </div>
    </section>
  );
}
