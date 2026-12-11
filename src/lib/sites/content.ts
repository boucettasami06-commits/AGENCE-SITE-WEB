import type { Accent, DayHours, Prospect, ServiceItem, SiteContent, SiteStyle, TemplateId, Trade } from "../types";
import { photosFor, pickPhotos } from "./photos";
import { makeStyle, rng } from "./style";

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

/* ---------- Contenu propre à chaque commerce ---------- */

type Kind = { re: RegExp; titles: string[]; services: [string, string, string][]; cta?: string };

/** Spécialités reconnues dans l'activité : titres et prestations adaptés. */
const KINDS: Record<TemplateId, Kind[]> = {
  restaurant: [
    {
      re: /pizz/i,
      titles: ["Des pizzas au feu de bois à {city}", "La pizza comme en Italie, à {city}", "Pâte maison, four brûlant : {name}"],
      services: [["Margherita", "Tomate San Marzano, mozzarella fior di latte, basilic", "11 €"], ["Regina", "Jambon blanc, champignons frais, mozzarella", "13 €"], ["Quatre fromages", "Mozzarella, gorgonzola, chèvre, parmesan", "14 €"], ["Tiramisu maison", "Préparé chaque matin", "7 €"]],
    },
    {
      re: /cr[êe]p|galette/i,
      titles: ["Galettes et crêpes maison à {city}", "La crêperie de {city}", "Sarrasin, beurre salé et bonne humeur"],
      services: [["Galette complète", "Jambon, œuf, emmental", "10 €"], ["Galette du moment", "Garniture de saison", "13 €"], ["Crêpe caramel beurre salé", "Caramel maison", "6 €"], ["Bolée de cidre", "Cidre fermier brut ou doux", "4 €"]],
    },
    {
      re: /burger|snack|kebab|tacos|fast/i,
      titles: ["Des burgers faits maison à {city}", "Généreux, frais, sur place ou à emporter", "{name} : le goût du fait maison"],
      services: [["Le classique", "Bœuf, cheddar, oignons confits, sauce maison", "12 €"], ["Le signature", "La recette de la maison", "14 €"], ["Frites maison", "Pommes de terre fraîches", "4 €"], ["Menu complet", "Burger, frites et boisson", "16 €"]],
      cta: "Commander par téléphone",
    },
    {
      re: /sushi|japon|asia|tha[iï]|chin|viet/i,
      titles: ["Les saveurs d'Asie à {city}", "Frais, précis, préparé devant vous", "{name}, le voyage sans quitter {city}"],
      services: [["Plateau découverte", "Assortiment de la maison", "18 €"], ["Spécialité du chef", "La recette signature", "16 €"], ["Menu midi", "Entrée, plat et thé", "15 €"], ["Dessert maison", "Selon l'inspiration du jour", "6 €"]],
    },
    {
      re: /caf|th[ée]|brunch|coffee|glac/i,
      titles: ["Votre pause gourmande à {city}", "Café de spécialité et douceurs maison", "{name}, l'adresse où l'on prend son temps"],
      services: [["Café de spécialité", "Espresso, allongé ou filtre", "3 €"], ["Pâtisserie du jour", "Faite maison", "5 €"], ["Brunch", "Salé, sucré et boisson chaude", "22 €"], ["Formule déjeuner", "Plat et boisson", "14 €"]],
      cta: "Nous appeler",
    },
    {
      re: /boulang|p[âa]tiss/i,
      titles: ["Pain et pâtisseries maison à {city}", "Pétri, façonné et cuit sur place", "{name}, votre artisan boulanger"],
      services: [["Baguette de tradition", "Farine française, longue fermentation", "1,30 €"], ["Pains spéciaux", "Campagne, céréales, seigle", "à partir de 2,80 €"], ["Viennoiseries", "Pur beurre, chaque matin", "à partir de 1,20 €"], ["Pâtisseries", "Classiques et créations de saison", "à partir de 3,50 €"]],
      cta: "Commander",
    },
  ],
  coiffure: [
    {
      re: /barb/i,
      titles: ["Votre barbier à {city}", "Coupe nette, barbe soignée", "{name} : l'art du rasoir à {city}", "Le rendez-vous des hommes soignés"],
      services: [["Coupe homme", "Shampoing, coupe et coiffage", "25 €"], ["Taille de barbe", "Contours au rasoir et soin", "18 €"], ["Coupe + barbe", "La formule complète", "38 €"], ["Rasage à l'ancienne", "Serviette chaude et rasoir droit", "30 €"]],
    },
    {
      re: /esth[ée]t|beaut|ongl|institut/i,
      titles: ["Votre institut de beauté à {city}", "Un moment rien que pour vous", "{name}, la beauté en toute simplicité"],
      services: [["Soin du visage", "Diagnostic et soin adapté à votre peau", "55 €"], ["Épilation", "Cire tiède, tous types de peau", "à partir de 12 €"], ["Manucure", "Soin des mains et pose de vernis", "32 €"], ["Modelage", "Détente du dos ou du corps", "à partir de 45 €"]],
    },
  ],
  artisan: [
    { re: /[ée]lec/i, titles: ["Votre électricien à {city}", "Installation, dépannage, mise aux normes", "{name} : l'électricité en toute sécurité"], services: [["Mise aux normes électriques", "Diagnostic complet et remise en conformité", "Sur devis"], ["Dépannage et recherche de panne", "Intervention rapide, prix annoncé avant travaux", "Sur devis"], ["Tableaux, prises et éclairage", "Conseil, fourniture et pose", "Sur devis"]] },
    { re: /menuis|charp|[ée]b[ée]n/i, titles: ["Menuiserie sur mesure à {city}", "Le bois travaillé dans les règles de l'art", "{name} : du sur-mesure, du solide"], services: [["Agencement sur mesure", "Placards, dressings, bibliothèques", "Sur devis"], ["Portes et fenêtres", "Fourniture et pose soignée", "Sur devis"], ["Escaliers et parquets", "Création et rénovation", "Sur devis"]] },
    { re: /peint|fa[çc]ad|d[ée]cor/i, titles: ["Votre peintre à {city}", "Des finitions impeccables, pièce après pièce", "{name} redonne de l'éclat à vos murs"], services: [["Peinture intérieure", "Murs, plafonds et boiseries", "Sur devis"], ["Ravalement de façade", "Nettoyage, réparation et peinture", "Sur devis"], ["Revêtements muraux", "Papier peint et toile de verre", "Sur devis"]] },
    { re: /serrur/i, titles: ["Votre serrurier à {city}", "Ouverture de porte et sécurisation", "{name} : rapide, soigné, sans surprise"], services: [["Ouverture de porte", "Sans dégât chaque fois que c'est possible", "Sur devis"], ["Changement de serrure", "Toutes marques, pose immédiate", "Sur devis"], ["Blindage et sécurisation", "Portes, fenêtres et accès", "Sur devis"]] },
    { re: /ma[çc]on|carrel|r[ée]nov|b[âa]ti|couv|toit/i, titles: ["Vos travaux à {city}, de A à Z", "Rénovation soignée, délais tenus", "{name} bâtit et rénove à {city}"], services: [["Rénovation complète", "Un seul interlocuteur du début à la fin", "Sur devis"], ["Maçonnerie et carrelage", "Neuf et rénovation", "Sur devis"], ["Petits travaux", "Réparations et finitions", "Sur devis"]] },
    { re: /jardin|paysag|[ée]lag/i, titles: ["Votre paysagiste à {city}", "Des jardins entretenus toute l'année", "{name} prend soin de vos extérieurs"], services: [["Entretien de jardin", "Tonte, taille et désherbage", "Sur devis"], ["Création d'espaces verts", "Plantations, massifs et pelouses", "Sur devis"], ["Élagage", "Taille et abattage en sécurité", "Sur devis"]] },
    { re: /plomb|chauff|sanit/i, titles: ["Votre plombier à {city}", "Fuite, chauffe-eau, salle de bain", "{name} : dépannage rapide à {city}"], services: [["Dépannage fuite et débouchage", "Diagnostic rapide, prix annoncé avant travaux", "Sur devis"], ["Installation sanitaire", "Salle de bain, cuisine, WC", "Sur devis"], ["Chauffe-eau et chaudière", "Remplacement et entretien", "Sur devis"]] },
  ],
};

const GENERIC_TITLES: Record<TemplateId, string[]> = {
  restaurant: ["Une cuisine de saison au cœur de {city}", "La table des habitués à {city}", "Du frais, du fait maison, du goût", "{name}, une adresse à partager"],
  coiffure: ["Votre salon de coiffure à {city}", "Une coupe qui vous ressemble", "{name}, le salon où l'on vous écoute", "Coupe, couleur et soin à {city}"],
  artisan: ["{activity} à {city} et alentours", "Un artisan de confiance à {city}", "{name} : le travail bien fait", "Devis gratuit, travail soigné à {city}"],
};

const INTROS: Record<TemplateId, string[]> = {
  restaurant: [
    "{name} vous accueille dans une ambiance simple et chaleureuse. Les produits viennent des producteurs de la région, la carte change au fil du marché et tout est fait maison.\n\nPour un déjeuner entre collègues ou un dîner en famille, réservez votre table par téléphone.",
    "Chez {name}, on cuisine comme on aime manger : des produits frais, des recettes sincères et des assiettes généreuses. À {city}, l'adresse se transmet de bouche à oreille.\n\nLa salle est petite, pensez à réserver.",
    "À {city}, {name} défend une cuisine faite maison, préparée chaque jour avec les produits du marché. Ici, pas de carte à rallonge : peu de plats, mais bien faits.\n\nAppelez-nous pour réserver ou connaître les suggestions du jour.",
  ],
  coiffure: [
    "Chez {name}, chaque rendez-vous commence par un vrai temps d'écoute. Nous prenons le temps de comprendre ce que vous aimez pour un résultat qui vous ressemble.\n\nLe salon vous reçoit sur rendez-vous, à {city}.",
    "{name} vous reçoit à {city} dans un lieu pensé pour la détente. Des gestes précis, des produits choisis avec soin et des conseils simples à refaire chez vous.\n\nPrenez rendez-vous par téléphone, nous trouvons le créneau qui vous arrange.",
    "Un passage chez {name}, c'est un moment pour vous. L'équipe vous conseille selon votre visage, votre style et le temps que vous avez chaque matin.\n\nNous vous accueillons à {city}, avec ou sans idée précise en tête.",
  ],
  artisan: [
    "{name} intervient chez les particuliers et les professionnels de {city} et des communes voisines. Devis gratuit, prix annoncé avant travaux et chantier laissé propre.\n\nNous privilégions le travail bien fait et la relation de confiance.",
    "Installé à {city}, {name} met son savoir-faire au service de vos projets, petits ou grands. Vous avez un seul interlocuteur, du premier appel à la fin du chantier.\n\nLe devis est gratuit et détaillé, sans mauvaise surprise.",
    "Un dépannage urgent ou un chantier à prévoir ? {name} se déplace à {city} et dans les environs. Nous expliquons ce que nous faisons, nous respectons les délais et nous laissons les lieux propres.\n\nAppelez-nous : nous vous rappelons dans la journée.",
  ],
};

const fill = (text: string, v: { name: string; city: string; activity: string }) =>
  text.replaceAll("{name}", v.name).replaceAll("{city}", v.city).replaceAll("{activity}", v.activity);

export interface StarterOptions {
  /** Graine propre au commerce : textes, photos et style en découlent. */
  seed?: number;
  style?: SiteStyle;
  /** Vraies photos du commerce (fiche Google), utilisées avant la bibliothèque. */
  photos?: string[];
}

export function starterContent(
  t: TemplateId,
  p: Pick<Prospect, "name" | "activity" | "address" | "postalCode" | "city" | "phone" | "fictitious">,
  o: StarterOptions = {},
): SiteContent {
  const base = {
    businessName: p.name,
    activity: p.activity,
    hours: DEFAULT_HOURS[t].map((h, i) => ({ day: DAYS[i], ...h, slots: h.slots.map((s) => ({ ...s })) })),
    hoursConfirmed: false,
    contact: { phone: p.phone ?? "", email: "", address: p.address, postalCode: p.postalCode, city: p.city },
    fictitious: p.fictitious,
    touched: [] as string[],
  };
  const texts = starterTexts(t, p.name, p.activity, p.city);
  // Sans graine : le contenu d'exemple, identique à chaque fois (page d'accueil).
  if (o.seed === undefined) {
    const photos = photosFor(t);
    return {
      ...base,
      title: texts.title,
      intro: texts.intro,
      services: starterServices(t, p.activity),
      photos: { hero: photos[0].src, gallery: photos.slice(1, 4).map((x) => x.src) },
      accent: t === "artisan" ? "encre" : t === "coiffure" ? "sauge" : "cuivre",
      ctaLabel: texts.ctaLabel,
    };
  }
  const random = rng(o.seed);
  const pick = <T,>(list: T[]) => list[Math.floor(random() * list.length)];
  const kind = KINDS[t].find((k) => k.re.test(p.activity) || k.re.test(p.name));
  const v = { name: p.name, city: p.city, activity: p.activity };
  const library = pickPhotos(t, `${p.activity} ${p.name}`, random);
  const photos = [...(o.photos ?? []), ...library].slice(0, 4);
  return {
    ...base,
    title: fill(pick(kind?.titles ?? GENERIC_TITLES[t]), v),
    intro: fill(pick(INTROS[t]), v),
    services: kind ? kind.services.map(([n, d, pr]) => svc(n, d, pr)) : starterServices(t, p.activity),
    photos: { hero: photos[0], gallery: photos.slice(1, 4) },
    accent: "cuivre",
    style: o.style ?? makeStyle(t, o.seed),
    ctaLabel: kind?.cta ?? texts.ctaLabel,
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
