import type { Presence } from "./types";

export type PlatformKind = "reservation" | "commande" | "annuaire";
/** Où le lien a été trouvé : sur son site, sur sa fiche Google, dans OpenStreetMap, ou saisi à la main. */
export type PlatformVia = "site" | "google" | "osm" | "manuel";

/** Plateformes reconnues dans les liens d'un commerce. Seuls des liens publiés par le commerce ou ses fiches publiques sont lus. */
export const PLATFORMS: [name: string, host: RegExp, kind: PlatformKind][] = [
  ["Planity", /(^|\.)planity\.com$/, "reservation"],
  ["Treatwell", /(^|\.)treatwell\.[a-z.]+$/, "reservation"],
  ["Booksy", /(^|\.)booksy\.com$/, "reservation"],
  ["Fresha", /(^|\.)fresha\.com$/, "reservation"],
  ["Kiute", /(^|\.)kiute\.[a-z]+$/, "reservation"],
  ["Salonkee", /(^|\.)salonkee\.[a-z]+$/, "reservation"],
  ["Wecasa", /(^|\.)wecasa\.[a-z]+$/, "reservation"],
  ["Vagaro", /(^|\.)vagaro\.com$/, "reservation"],
  ["SimplyBook", /(^|\.)simplybook\.(me|it|asia)$/, "reservation"],
  ["Setmore", /(^|\.)setmore\.com$/, "reservation"],
  ["Acuity", /(^|\.)acuityscheduling\.com$/, "reservation"],
  ["Timify", /(^|\.)timify\.com$/, "reservation"],
  ["ClicRDV", /(^|\.)clicrdv\.com$/, "reservation"],
  ["RDV360", /(^|\.)rdv360\.com$/, "reservation"],
  ["Mindbody", /(^|\.)mindbodyonline\.com$/, "reservation"],
  ["Doctolib", /(^|\.)doctolib\.[a-z]+$/, "reservation"],
  ["Resalib", /(^|\.)resalib\.fr$/, "reservation"],
  ["Calendly", /(^|\.)calendly\.com$/, "reservation"],
  ["TheFork", /(^|\.)(thefork|lafourchette)\.[a-z.]+$/, "reservation"],
  ["Zenchef", /(^|\.)zenchef\.com$/, "reservation"],
  ["SevenRooms", /(^|\.)sevenrooms\.com$/, "reservation"],
  ["Guestonline", /(^|\.)guestonline\.[a-z]+$/, "reservation"],
  ["Uber Eats", /(^|\.)ubereats\.com$/, "commande"],
  ["Deliveroo", /(^|\.)deliveroo\.[a-z.]+$/, "commande"],
  ["Tripadvisor", /(^|\.)tripadvisor\.[a-z.]+$/, "annuaire"],
  ["Pages Jaunes", /(^|\.)pagesjaunes\.fr$/, "annuaire"],
];

const KIND = new Map(PLATFORMS.map(([n, , k]) => [n, k]));
/** Plateforme de prise de rendez-vous ou de réservation de table. */
export const isBooking = (name: string) => KIND.get(name) === "reservation";

/** Nom de la plateforme reconnue pour une adresse (page d'un commerce, pas l'accueil du service), sinon null. */
export function platformOf(raw: string): string | null {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    const h = u.hostname.toLowerCase().replace(/^www\./, "");
    if (u.pathname.length <= 1 && !/^[^.]+\.(salonkee|simplybook|setmore|acuityscheduling|vagaro)\./.test(h)) return null;
    return PLATFORMS.find(([, re]) => re.test(h))?.[0] ?? null;
  } catch {
    return null;
  }
}

/** Ajoute à la présence la plateforme d'une adresse, avec son origine. */
export function addPlatform(url: string, into: Presence, via: PlatformVia) {
  const name = platformOf(url);
  if (!name || (into.platforms ?? []).some((p) => p.name === name)) return;
  const u = new URL(url);
  into.platforms = [...(into.platforms ?? []), { name, url: `${u.origin}${u.pathname}`.replace(/\/$/, ""), via }];
}
