import type { Accent, DayHours, Prospect, ServiceItem, SiteContent, TemplateId, Trade } from "../types";
import { photosFor } from "./photos";

export const TEMPLATES: { id: TemplateId; name: string; label: string; pitch: string; trade: Trade }[] = [
  { id: "restaurant", name: "Table", label: "Restaurant", pitch: "Grande photo d'ambiance, carte avec prix, horaires et appel pour réserver.", trade: "restaurant" },
  { id: "coiffure", name: "Ligne", label: "Salon de coiffure", pitch: "Mise en page aérée, grille tarifaire claire et prise de rendez-vous en un geste.", trade: "coiffure" },
  { id: "artisan", name: "Chantier", label: "Artisan", pitch: "Mise en avant du dépannage, zone d'intervention et demande de devis gratuite.", trade: "artisan" },
];

export const ACCENTS: { id: Accent; label: string; color: string }[] = [
  { id: "cuivre", label: "Cuivre", color: "#b8692e" },
  { id: "encre", label: "Bleu encre", color: "#22345c" },
  { id: "sauge", label: "Sauge", color: "#5f7a5c" },
  { id: "bordeaux", label: "Bordeaux", color: "#7c2d3a" },
];

export const accentColor = (a: Accent) => ACCENTS.find((x) => x.id === a)?.color ?? "#b8692e";

export const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

const d = (closed: boolean, ...slots: [string, string][]): Omit<DayHours, "day"> => ({
  closed,
  slots: slots.map(([from, to]) => ({ from, to })),
});

const DEFAULT_HOURS: Record<TemplateId, Omit<DayHours, "day">[]> = {
  restaurant: [
    d(true), d(false, ["12:00", "14:00"], ["19:00", "22:30"]), d(false, ["12:00", "14:00"], ["19:00", "22:30"]),
    d(false, ["12:00", "14:00"], ["19:00", "22:30"]), d(false, ["12:00", "14:00"], ["19:00", "23:00"]),
    d(false, ["12:00", "14:30"], ["19:00", "23:00"]), d(false, ["12:00", "15:00"]),
  ],
  coiffure: [
    d(true), d(false, ["09:30", "19:00"]), d(false, ["09:30", "19:00"]), d(false, ["09:30", "20:00"]),
    d(false, ["09:30", "19:00"]), d(false, ["09:00", "18:00"]), d(true),
  ],
  artisan: [
    d(false, ["08:00", "18:00"]), d(false, ["08:00", "18:00"]), d(false, ["08:00", "18:00"]),
    d(false, ["08:00", "18:00"]), d(false, ["08:00", "17:00"]), d(false, ["09:00", "12:00"]), d(true),
  ],
};

let counter = 0;
export const newId = () => `${Date.now().toString(36)}${(counter++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const svc = (name: string, description: string, price: string): ServiceItem => ({ id: newId(), name, description, price });

function starterServices(t: TemplateId, activity: string): ServiceItem[] {
  if (t === "restaurant")
    return [
      svc("Entrée du moment", "Selon le marché et la saison", "9 €"),
      svc("Plat signature", "La recette qui fait revenir les habitués", "19 €"),
      svc("Formule du midi", "Entrée + plat ou plat + dessert, du mardi au vendredi", "17 €"),
      svc("Dessert maison", "Préparé chaque matin en cuisine", "8 €"),
    ];
  if (t === "coiffure")
    return activity.toLowerCase().includes("barb")
      ? [
          svc("Coupe homme", "Shampoing, coupe et coiffage", "25 €"),
          svc("Taille de barbe", "Contours au rasoir et soin", "18 €"),
          svc("Coupe + barbe", "La formule complète", "38 €"),
          svc("Rasage à l'ancienne", "Serviette chaude et rasoir droit", "30 €"),
        ]
      : [
          svc("Coupe & brushing", "Diagnostic, shampoing, coupe et mise en forme", "45 €"),
          svc("Couleur", "Coloration complète, soin inclus", "à partir de 55 €"),
          svc("Balayage", "Éclaircissement naturel, patine incluse", "à partir de 85 €"),
          svc("Coupe enfant", "Jusqu'à 12 ans", "18 €"),
        ];
  const a = activity.toLowerCase();
  const métier = a.includes("élec")
    ? ["Mise aux normes électriques", "Dépannage et recherche de panne", "Installation de tableaux et prises"]
    : a.includes("menuis") || a.includes("charp")
      ? ["Agencement sur mesure", "Pose de portes et fenêtres", "Escaliers et parquets"]
      : a.includes("peint")
        ? ["Peinture intérieure", "Ravalement de façade", "Pose de revêtements muraux"]
        : a.includes("serrur")
          ? ["Ouverture de porte", "Changement de serrure", "Blindage et sécurisation"]
          : ["Dépannage fuite et débouchage", "Installation sanitaire", "Chauffe-eau et chaudière"];
  return [
    svc(métier[0], "Intervention soignée et conforme aux normes", "Sur devis"),
    svc(métier[1], "Diagnostic rapide, prix annoncé avant travaux", "Sur devis"),
    svc(métier[2], "Conseil, fourniture et pose", "Sur devis"),
  ];
}

export function starterTexts(t: TemplateId, name: string, activity: string, city: string) {
  if (t === "restaurant")
    return {
      title: `Une cuisine de saison au cœur de ${city}`,
      intro: `${name} vous accueille midi et soir dans une ambiance simple et chaleureuse. Les produits viennent des producteurs de la région, la carte change au fil du marché et tout est fait maison. Réservez votre table par téléphone ou passez nous voir.`,
      ctaLabel: "Réserver une table",
    };
  if (t === "coiffure")
    return {
      title: `Votre ${activity.toLowerCase().includes("barb") ? "barbier" : "salon de coiffure"} à ${city}`,
      intro: `Chez ${name}, chaque rendez-vous commence par un vrai temps d'écoute. Coupe, couleur ou simple rafraîchissement : nous prenons le temps de comprendre ce que vous aimez pour un résultat qui vous ressemble, facile à coiffer au quotidien.`,
      ctaLabel: "Prendre rendez-vous",
    };
  return {
    title: `${activity} à ${city} et alentours`,
    intro: `${name} intervient chez les particuliers et les professionnels de ${city} et des communes voisines. Devis gratuit, prix annoncé avant travaux et chantier laissé propre : nous privilégions un travail durable et des explications claires.`,
    ctaLabel: "Demander un devis gratuit",
  };
}

export function starterContent(
  t: TemplateId,
  p: Pick<Prospect, "name" | "activity" | "address" | "postalCode" | "city" | "phone" | "fictitious">,
): SiteContent {
  const photos = photosFor(t);
  const texts = starterTexts(t, p.name, p.activity, p.city);
  return {
    businessName: p.name,
    activity: p.activity,
    title: texts.title,
    intro: texts.intro,
    services: starterServices(t, p.activity),
    hours: DEFAULT_HOURS[t].map((h, i) => ({ day: DAYS[i], ...h, slots: h.slots.map((s) => ({ ...s })) })),
    hoursConfirmed: false,
    photos: { hero: photos[0].src, gallery: photos.slice(1, 4).map((x) => x.src) },
    contact: { phone: p.phone ?? "", email: "", address: p.address, postalCode: p.postalCode, city: p.city },
    accent: t === "artisan" ? "encre" : t === "coiffure" ? "sauge" : "cuivre",
    ctaLabel: texts.ctaLabel,
    fictitious: p.fictitious,
    touched: [],
  };
}

export interface ChecklistItem {
  key: string;
  label: string;
  done: boolean;
  section: string;
}

/** Ce qu'il reste à compléter avant d'envoyer la démo. */
export function checklist(c: SiteContent): ChecklistItem[] {
  return [
    { key: "phone", label: "Téléphone du commerce", done: Boolean(c.contact.phone.trim()), section: "coordonnees" },
    { key: "email", label: "Adresse e-mail", done: Boolean(c.contact.email.trim()), section: "coordonnees" },
    { key: "hours", label: "Horaires vérifiés", done: c.hoursConfirmed, section: "horaires" },
    { key: "intro", label: "Présentation personnalisée", done: c.touched.includes("intro"), section: "general" },
    { key: "services", label: "Prestations et prix relus", done: c.touched.includes("services"), section: "prestations" },
    { key: "photos", label: "Photos choisies", done: c.touched.includes("photos"), section: "photos" },
  ];
}

export function formatHours(h: DayHours) {
  if (h.closed || h.slots.length === 0) return "Fermé";
  return h.slots.map((s) => `${s.from.replace(":", "h")} – ${s.to.replace(":", "h")}`).join(" · ");
}

export function sampleContent(t: TemplateId): SiteContent {
  const samples = {
    restaurant: { name: "Maison Ondine", activity: "Cuisine du marché", city: "Lyon", address: "14 rue des Orfèvres", postalCode: "69002", phone: "04 65 71 20 48" },
    coiffure: { name: "Atelier Lune Coiffure", activity: "Salon de coiffure", city: "Bordeaux", address: "3 place de la Fontaine", postalCode: "33000", phone: "05 36 49 31 07" },
    artisan: { name: "Menuiserie Bertin & Fils", activity: "Menuisier", city: "Nantes", address: "27 chemin des Vignes", postalCode: "44300", phone: "02 61 91 54 12" },
  }[t];
  const c = starterContent(t, { ...samples, fictitious: true });
  c.contact.email = `contact@${samples.name.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")}.example`;
  c.hoursConfirmed = true;
  return c;
}
