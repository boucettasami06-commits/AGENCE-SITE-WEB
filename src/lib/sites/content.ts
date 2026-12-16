import type { Accent, DayHours, Prospect, ServiceItem, SiteContent, SiteStyle, SiteWords, TemplateId, Trade } from "../types";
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

/** Horaires plausibles selon le type de commerce (toujours « à vérifier » avant d'envoyer la démo). */
const HOURS = {
  commerce: [d(true), d(false, ["09:30", "19:00"]), d(false, ["09:30", "19:00"]), d(false, ["09:30", "19:00"]), d(false, ["09:30", "19:00"]), d(false, ["09:30", "19:00"]), d(true)],
  boulangerie: [d(true), d(false, ["07:00", "19:30"]), d(false, ["07:00", "19:30"]), d(false, ["07:00", "19:30"]), d(false, ["07:00", "19:30"]), d(false, ["07:00", "19:30"]), d(false, ["07:00", "13:00"])],
  snack: [d(false, ["11:30", "14:30"], ["18:30", "23:00"]), d(false, ["11:30", "14:30"], ["18:30", "23:00"]), d(false, ["11:30", "14:30"], ["18:30", "23:00"]), d(false, ["11:30", "14:30"], ["18:30", "23:00"]), d(false, ["11:30", "14:30"], ["18:30", "00:00"]), d(false, ["11:30", "00:00"]), d(false, ["18:00", "23:00"])],
  cafe: [d(false, ["08:00", "18:30"]), d(false, ["08:00", "18:30"]), d(false, ["08:00", "18:30"]), d(false, ["08:00", "18:30"]), d(false, ["08:00", "18:30"]), d(false, ["09:00", "18:30"]), d(true)],
  bar: [d(true), d(false, ["17:00", "01:00"]), d(false, ["17:00", "01:00"]), d(false, ["17:00", "01:00"]), d(false, ["17:00", "02:00"]), d(false, ["17:00", "02:00"]), d(false, ["17:00", "00:00"])],
} satisfies Record<string, Omit<DayHours, "day">[]>;

export type Kind = {
  re: RegExp;
  titles: string[];
  services: [string, string, string][];
  cta?: string;
  /** Présentations écrites pour ce métier (sinon, celles de la famille). */
  intros?: string[];
  /** Vocabulaire du site : titres de rubriques, bouton, parcours en images. */
  words?: SiteWords;
  hours?: keyof typeof HOURS;
};

/** Spécialités reconnues dans l'activité : titres et prestations adaptés. */
const KINDS: Record<TemplateId, Kind[]> = {
  restaurant: [
    {
      re: /pizz/i,
      titles: ["Des pizzas au feu de bois à {city}", "La pizza comme en Italie, à {city}", "Pâte maison, four brûlant : {name}"],
      services: [["Margherita", "Tomate San Marzano, mozzarella fior di latte, basilic", "11 €"], ["Regina", "Jambon blanc, champignons frais, mozzarella", "13 €"], ["Quatre fromages", "Mozzarella, gorgonzola, chèvre, parmesan", "14 €"], ["Tiramisu maison", "Préparé chaque matin", "7 €"]],
      intros: [
        "Chez {name}, la pâte repose longuement avant de passer au four. Tomates, mozzarella, charcuteries : les produits sont choisis avec soin, et chaque pizza est étalée à la main, à la commande.\n\nSur place ou à emporter : appelez pour réserver une table ou commander.",
        "À {city}, {name} prépare ses pizzas comme en Italie : une pâte fine et légère, une cuisson vive, des garnitures généreuses. Pas de surgelé, pas de raccourci.\n\nPassez commande par téléphone, vos pizzas vous attendent à l'heure dite.",
      ],
      words: { listKicker: "Sorties du four", listNote: "Pâte maison, étalée à la main. Sur place ou à emporter.", book: "Réservation & à emporter", captions: ["La salle", "Devant le four"], journey: ["La pâte a reposé toute la nuit.", "Le four est brûlant.", "Votre pizza y passe à peine deux minutes.", "Sur place ou à emporter, elle est prête."] },
    },
    {
      re: /cr[êe]p|galette/i,
      titles: ["Galettes et crêpes maison à {city}", "La crêperie de {city}", "Sarrasin, beurre salé et bonne humeur"],
      services: [["Galette complète", "Jambon, œuf, emmental", "10 €"], ["Galette du moment", "Garniture de saison", "13 €"], ["Crêpe caramel beurre salé", "Caramel maison", "6 €"], ["Bolée de cidre", "Cidre fermier brut ou doux", "4 €"]],
      intros: [
        "Chez {name}, les galettes sont tournées à la demande, avec une farine de sarrasin moulue à la meule. Garnitures de saison, beurre demi-sel et cidre fermier : la Bretagne s'invite à {city}.\n\nRéservez par téléphone, surtout le week-end.",
        "{name} vous accueille à {city} autour de galettes croustillantes et de crêpes fines, préparées devant vous. Une cuisine simple, généreuse, qui plaît aux petits comme aux grands.\n\nAppelez-nous pour réserver votre table.",
      ],
      words: { listKicker: "Sur le billig", listNote: "Galettes de sarrasin et crêpes de froment, tournées à la demande.", captions: ["La salle", "Devant les billigs"], journey: ["La pâte est prête depuis ce matin.", "La galette dore sur le billig.", "On la garnit devant vous.", "Une bolée de cidre, et c'est parfait."] },
    },
    {
      re: /burger|snack|kebab|tacos|fast/i,
      titles: ["Des burgers faits maison à {city}", "Généreux, frais, sur place ou à emporter", "{name} : le goût du fait maison"],
      services: [["Le classique", "Bœuf, cheddar, oignons confits, sauce maison", "12 €"], ["Le signature", "La recette de la maison", "14 €"], ["Frites maison", "Pommes de terre fraîches", "4 €"], ["Menu complet", "Burger, frites et boisson", "16 €"]],
      cta: "Commander par téléphone",
      intros: [
        "Chez {name}, tout est préparé à la commande : pain frais, viande cuite minute, frites maison et sauces de la maison. C'est rapide, mais c'est fait pour de vrai.\n\nSur place ou à emporter : appelez pour commander, c'est prêt quand vous arrivez.",
        "{name}, c'est l'adresse de {city} pour bien manger sans attendre. Des portions généreuses, des produits frais et un accueil qui donne envie de revenir.\n\nCommandez par téléphone et passez récupérer votre repas.",
      ],
      words: { tagline: "C'est prêt quand vous arrivez", list: "Au menu", listKicker: "Préparé minute", listNote: "Préparé à la commande, sur place ou à emporter.", more: "Voir le menu", cta: "Commander", book: "Commande par téléphone", gallery: "L'adresse", captions: ["Le comptoir", "En préparation"], journey: ["Vous commandez.", "On prépare tout à la minute.", "C'est chaud, c'est généreux.", "Sur place ou à emporter, bon appétit."] },
      hours: "snack",
    },
    {
      re: /sushi|japon|asia|tha[iï]|chin|viet/i,
      titles: ["Les saveurs d'Asie à {city}", "Frais, précis, préparé devant vous", "{name}, le voyage sans quitter {city}"],
      services: [["Plateau découverte", "Assortiment de la maison", "18 €"], ["Spécialité du chef", "La recette signature", "16 €"], ["Menu midi", "Entrée, plat et thé", "15 €"], ["Dessert maison", "Selon l'inspiration du jour", "6 €"]],
      intros: [
        "Chez {name}, chaque plat est préparé à la commande, avec des produits frais livrés chaque jour. Des recettes précises, des saveurs franches et un service attentionné, à {city}.\n\nSur place, à emporter ou pour une grande tablée : appelez-nous.",
        "{name} vous fait voyager sans quitter {city}. Les recettes sont celles de la maison, les produits sont frais et tout est cuisiné devant vous.\n\nRéservez votre table ou commandez par téléphone.",
      ],
      words: { listNote: "Préparé à la commande, avec des produits frais du jour.", book: "Réservation & à emporter" },
    },
    {
      re: /caf[ée]|\bth[ée]\b|brunch|coffee|glac/i,
      titles: ["Votre pause gourmande à {city}", "Café de spécialité et douceurs maison", "{name}, l'adresse où l'on prend son temps"],
      services: [["Café de spécialité", "Espresso, allongé ou filtre", "3 €"], ["Pâtisserie du jour", "Faite maison", "5 €"], ["Brunch", "Salé, sucré et boisson chaude", "22 €"], ["Formule déjeuner", "Plat et boisson", "14 €"]],
      cta: "Nous appeler",
      intros: [
        "{name}, c'est l'adresse de {city} où l'on vient pour un café bien fait et où l'on reste pour l'ambiance. Boissons préparées avec soin, douceurs maison et de quoi déjeuner sur le pouce.\n\nPassez nous voir, seul avec un livre ou entre amis.",
        "Chez {name}, on prend le temps. Le café est choisi chez de petits torréfacteurs, les pâtisseries sortent du four chaque matin et le brunch se partage le week-end.\n\nPoussez la porte, à {city}.",
      ],
      words: { tagline: "On vous garde une place", listKicker: "À savourer", listNote: "Boissons et douceurs préparées sur place.", book: "On vous attend", cta: "Nous appeler", gallery: "Le lieu", captions: ["La salle", "Au comptoir"], journey: ["Poussez la porte.", "Choisissez votre place.", "Un café, une douceur.", "Restez autant que vous voulez."] },
      hours: "cafe",
    },
    {
      re: /boulang|p[âa]tiss/i,
      titles: ["Pain et pâtisseries maison à {city}", "Pétri, façonné et cuit sur place", "{name}, votre artisan boulanger"],
      services: [["Baguette de tradition", "Farine française, longue fermentation", "1,30 €"], ["Pains spéciaux", "Campagne, céréales, seigle", "à partir de 2,80 €"], ["Viennoiseries", "Pur beurre, chaque matin", "à partir de 1,20 €"], ["Pâtisseries", "Classiques et créations de saison", "à partir de 3,50 €"]],
      cta: "Commander",
      intros: [
        "Chez {name}, le pain est pétri, façonné et cuit sur place, chaque jour. Farines françaises, levain maison et longues fermentations : des pains qui ont du goût et qui se gardent.\n\nPour une commande de pains, de gâteaux ou de pièces pour une fête, appelez la boutique.",
        "À {city}, {name} allume son four bien avant le lever du jour. Baguettes de tradition, viennoiseries pur beurre et pâtisseries de saison sortent du fournil tout au long de la matinée.\n\nPassez nous voir, ou commandez par téléphone pour être sûr d'être servi.",
      ],
      words: { tagline: "Passez commande, on prépare tout", list: "Nos produits", listKicker: "Chaque matin", listNote: "Tout est pétri, façonné et cuit sur place.", more: "Voir nos produits", cta: "Commander", book: "Commandes", gallery: "Le fournil", captions: ["La boutique", "Au fournil"], journey: ["Le four chauffe avant l'aube.", "La pâte a pris son temps.", "Tout sort chaud du fournil.", "Il ne reste qu'à choisir."] },
      hours: "boulangerie",
    },
    {
      re: /bouch|charcut|traiteur|fromag|primeur|[ée]picer|poissonn|cave|caviste|chocolat|confis|sup[ée]rette/i,
      titles: ["Vos produits frais à {city}", "{name}, le goût des bons produits", "Des produits choisis, des conseils sincères"],
      services: [["Produits du moment", "Arrivages de la semaine, selon la saison", "Prix en boutique"], ["Spécialités maison", "Préparées sur place", "Prix en boutique"], ["Plateaux et commandes", "Pour vos repas de famille et vos réceptions", "Sur commande"], ["Conseils", "Cuisson, accords, quantités : demandez-nous", "Offert"]],
      cta: "Passer commande",
      intros: [
        "Chez {name}, les produits sont choisis un par un, auprès de producteurs que nous connaissons. Vous trouvez ici la qualité, les conseils de préparation et l'idée du jour quand l'inspiration manque.\n\nPour une commande ou un plateau, appelez la boutique à {city}.",
        "{name} sert les habitants de {city} avec le même principe depuis le premier jour : de bons produits, bien travaillés, vendus avec le sourire.\n\nCommandez par téléphone, votre commande vous attend en boutique.",
      ],
      words: { tagline: "Votre commande vous attend", list: "Nos produits", listKicker: "En boutique", listNote: "Les prix varient selon les arrivages : appelez-nous.", more: "Voir nos produits", cta: "Commander", book: "Commandes", gallery: "La boutique", captions: ["La boutique", "Au comptoir"], journey: ["Les arrivages du matin.", "Chaque produit est choisi.", "On vous conseille.", "Votre commande est prête."] },
      hours: "commerce",
    },
    {
      re: /\bbars?\b|\bpubs?\b|brasserie|bi[èe]re|cocktail|vin/i,
      titles: ["Votre bar à {city}", "{name}, le rendez-vous de {city}", "Un verre, une ambiance, de bons moments"],
      services: [["Bières pression", "Sélection de brasseurs locaux", "à partir de 4 €"], ["Cocktails maison", "Classiques et créations", "à partir de 9 €"], ["Vins au verre", "Petits producteurs", "à partir de 5 €"], ["Planches à partager", "Charcuteries et fromages", "14 €"]],
      cta: "Nous appeler",
      intros: [
        "{name}, c'est le bar de {city} où l'on se retrouve après le travail, pour un match ou pour fêter quelque chose. Bières choisies, cocktails maison et planches à partager.\n\nPour un groupe ou une soirée privée, appelez-nous.",
        "Chez {name}, l'ambiance fait le reste. Une carte courte et soignée, une équipe qui connaît ses habitués et une salle où l'on se sent bien, à {city}.\n\nPassez nous voir, ou réservez pour un groupe.",
      ],
      words: { tagline: "On vous attend au comptoir", listKicker: "Au comptoir", listNote: "La carte change au fil des saisons et des envies.", book: "Groupes et soirées", cta: "Nous appeler", gallery: "L'ambiance", captions: ["La salle", "Au comptoir"], journey: ["Poussez la porte.", "Trouvez votre place au comptoir.", "On s'occupe de votre verre.", "La soirée peut commencer."] },
      hours: "bar",
    },
  ],
  coiffure: [
    {
      re: /barb/i,
      titles: ["Votre barbier à {city}", "Coupe nette, barbe soignée", "{name} : l'art du rasoir à {city}", "Le rendez-vous des hommes soignés"],
      services: [["Coupe homme", "Shampoing, coupe et coiffage", "25 €"], ["Taille de barbe", "Contours au rasoir et soin", "18 €"], ["Coupe + barbe", "La formule complète", "38 €"], ["Rasage à l'ancienne", "Serviette chaude et rasoir droit", "30 €"]],
      intros: [
        "Chez {name}, on prend le temps de bien faire : coupe aux ciseaux ou à la tondeuse, dégradé précis, barbe taillée au rasoir. Vous repartez net, avec des conseils pour l'entretenir.\n\nAvec ou sans rendez-vous, à {city}.",
        "{name} est le barbier de {city} pour ceux qui aiment les finitions soignées. Un fauteuil, une serviette chaude, un geste sûr : le rendez-vous qu'on ne reporte pas.\n\nAppelez pour réserver votre créneau.",
      ],
      words: { listKicker: "Le barbershop", listNote: "Tarifs indicatifs. Avec ou sans rendez-vous.", galleryKicker: "Le barbershop en images", tagline: "Prenez place dans le fauteuil", visit: "Venir au barbershop", captions: ["Le barbershop"], journey: ["Entrez, installez-vous.", "On parle de ce que vous voulez.", "Ciseaux, tondeuse, rasoir.", "Vous repartez net."] },
    },
    {
      re: /spa\b|massag|bien-[êe]tre|hammam|relax/i,
      titles: ["Votre parenthèse bien-être à {city}", "{name}, le temps de souffler", "Massages et soins à {city}"],
      services: [["Massage relaxant", "Une heure pour relâcher les tensions", "70 €"], ["Massage du dos", "Nuque, épaules et dos", "45 €"], ["Soin du visage", "Nettoyage, modelage et masque", "60 €"], ["Rituel complet", "Gommage, massage et soin", "110 €"]],
      intros: [
        "Chez {name}, tout est pensé pour que vous lâchiez prise : une cabine calme, des mains expertes et des produits choisis avec soin. Chaque soin est adapté à ce dont votre corps a besoin ce jour-là.\n\nSur rendez-vous, à {city}. Les cartes cadeaux sont disponibles sur demande.",
        "{name} vous accueille à {city} pour une vraie pause. Massages, soins du visage et rituels complets : vous choisissez la durée, nous nous occupons du reste.\n\nAppelez pour réserver votre créneau.",
      ],
      words: { list: "Soins & tarifs", listKicker: "La carte des soins", listNote: "Tarifs indicatifs. Cartes cadeaux sur demande.", gallery: "Le lieu", galleryKicker: "En images", visit: "Venir nous voir", captions: ["La cabine"], journey: ["Laissez vos affaires à l'entrée.", "Installez-vous.", "Le temps s'arrête un moment.", "Vous repartez léger."] },
    },
    {
      re: /tatou|tattoo|pierc/i,
      titles: ["Votre studio de tatouage à {city}", "{name} : des pièces uniques, dessinées pour vous", "Tatouage et conseil à {city}"],
      services: [["Projet sur mesure", "Dessin original, d'après votre idée", "Sur devis"], ["Flash", "Motifs prêts à tatouer", "à partir de 80 €"], ["Recouvrement", "Reprise ou couverture d'un ancien tatouage", "Sur devis"], ["Retouche", "Offerte sur nos réalisations", "Offert"]],
      cta: "Parler de mon projet",
      intros: [
        "Chez {name}, chaque tatouage commence par une discussion : votre idée, l'emplacement, la taille. Le dessin est préparé pour vous, et rien n'est piqué avant que vous ne l'ayez validé.\n\nLe studio travaille dans le respect strict des règles d'hygiène. Sur rendez-vous, à {city}.",
        "{name} est un studio de {city} où l'on prend le temps. Matériel à usage unique, encres aux normes et conseils clairs pour la cicatrisation.\n\nAppelez pour parler de votre projet.",
      ],
      words: { listKicker: "Le studio", listNote: "Le prix dépend de la taille, de l'emplacement et du détail : demandez un devis.", galleryKicker: "Le studio en images", tagline: "Parlons de votre projet", visit: "Venir au studio", captions: ["Le studio"], journey: ["Vous venez avec une idée.", "On la dessine ensemble.", "Le tracé est validé avec vous.", "Une pièce unique, pour longtemps."] },
    },
    {
      re: /toilett|canin|animal/i,
      titles: ["Votre toiletteur à {city}", "{name} prend soin de votre compagnon", "Toilettage tout en douceur à {city}"],
      services: [["Bain et séchage", "Shampoing adapté au pelage", "à partir de 30 €"], ["Tonte ou coupe ciseaux", "Selon la race et vos souhaits", "à partir de 45 €"], ["Épilation", "Pour les poils durs", "à partir de 55 €"], ["Coupe des griffes", "Sans rendez-vous", "8 €"]],
      intros: [
        "Chez {name}, chaque animal est accueilli à son rythme. Bain, coupe, soin des griffes et des oreilles : tout est fait en douceur, avec des produits adaptés à son pelage.\n\nSur rendez-vous, à {city}.",
      ],
      words: { listKicker: "Le salon", listNote: "Tarifs indicatifs, selon la taille et l'état du pelage.", gallery: "Avant, après", tagline: "Il mérite un moment rien que pour lui", captions: ["Le salon"], journey: ["On fait connaissance.", "Un bain tout en douceur.", "Coupe et finitions.", "Il repart tout beau."] },
    },
    {
      re: /fleur/i,
      titles: ["Votre fleuriste à {city}", "{name} : des bouquets qui racontent quelque chose", "Fleurs fraîches et compositions à {city}"],
      services: [["Bouquet du moment", "Fleurs de saison, composé le jour même", "à partir de 25 €"], ["Composition sur mesure", "Selon l'occasion et votre budget", "Sur demande"], ["Mariages et événements", "Décoration florale complète", "Sur devis"], ["Deuil", "Gerbes et coussins, livrés sur place", "Sur devis"]],
      cta: "Commander un bouquet",
      intros: [
        "Chez {name}, les fleurs arrivent fraîches plusieurs fois par semaine et chaque bouquet est composé à la demande. Dites-nous pour qui, pour quelle occasion et quel budget : nous faisons le reste.\n\nCommandez par téléphone, à retirer en boutique ou à faire livrer à {city}.",
        "{name} fleurit {city} au fil des saisons. Bouquets, plantes, compositions pour un mariage ou un hommage : chaque création est faite main, avec des fleurs choisies le matin même.\n\nAppelez la boutique pour passer commande.",
      ],
      words: { list: "Nos créations", listKicker: "La boutique", listNote: "Compositions réalisées à la demande, selon la saison.", more: "Voir nos créations", cta: "Commander", book: "Commande par téléphone", gallery: "Nos bouquets", galleryKicker: "En boutique", tagline: "Dites-le avec des fleurs", visit: "Venir à la boutique", captions: ["La boutique"], journey: ["Les fleurs arrivent ce matin.", "On compose pour vous.", "Chaque bouquet est unique.", "Il n'y a plus qu'à offrir."] },
      hours: "commerce",
    },
    {
      re: /optic|lunet/i,
      titles: ["Votre opticien à {city}", "{name} : bien voir, et avec style", "Lunettes et lentilles à {city}"],
      services: [["Lunettes de vue", "Montures et verres adaptés à votre correction", "Sur devis"], ["Solaires", "À votre vue ou non", "à partir de 59 €"], ["Lentilles", "Essai et adaptation", "Sur devis"], ["Contrôle de la vue", "Sur rendez-vous", "Offert"]],
      intros: [
        "Chez {name}, on commence par vous écouter : votre vue, vos habitudes, ce que vous aimez porter. Nous vous aidons ensuite à choisir la monture et les verres qui vous conviennent, sans pousser à la dépense.\n\nTiers payant avec la plupart des mutuelles. Avec ou sans rendez-vous, à {city}.",
      ],
      words: { list: "Nos services", listKicker: "En magasin", listNote: "Devis gratuit, tiers payant avec la plupart des mutuelles.", more: "Voir nos services", gallery: "Le magasin", galleryKicker: "En images", tagline: "Passez essayer", visit: "Venir au magasin", captions: ["Le magasin"], journey: ["On parle de votre vue.", "Vous essayez les montures.", "On ajuste au millimètre.", "Vous voyez la différence."] },
      hours: "commerce",
    },
    {
      re: /yoga|pilates|fitness|sport|coach|danse|gym/i,
      titles: ["Vos cours à {city}", "{name} : bougez à votre rythme", "Un lieu pour se dépenser et se retrouver"],
      services: [["Séance découverte", "Pour essayer, sans engagement", "Offerte"], ["Cours à l'unité", "Tous niveaux", "à partir de 15 €"], ["Carnet de 10 séances", "Valable six mois", "à partir de 120 €"], ["Abonnement mensuel", "Accès à tous les cours", "Sur demande"]],
      cta: "Réserver une séance",
      intros: [
        "Chez {name}, chacun avance à son rythme. Des petits groupes, des professeurs attentifs et un planning qui s'adapte à votre semaine.\n\nLa première séance est offerte : appelez pour réserver votre place, à {city}.",
      ],
      words: { list: "Cours & tarifs", listKicker: "Le studio", listNote: "Tarifs indicatifs. Première séance offerte.", gallery: "Le studio", galleryKicker: "En images", tagline: "Venez essayer", visit: "Venir au studio", captions: ["La salle"], journey: ["Poussez la porte.", "Posez votre sac.", "Une heure rien que pour vous.", "Vous repartez en forme."] },
    },
    {
      re: /photograph|studio photo/i,
      titles: ["Votre photographe à {city}", "{name} : des images qui vous ressemblent", "Portraits, mariages et entreprises à {city}"],
      services: [["Portrait", "En studio ou en extérieur", "à partir de 90 €"], ["Mariage", "Reportage complet de la journée", "Sur devis"], ["Famille et naissance", "Une séance simple et joyeuse", "à partir de 150 €"], ["Entreprise", "Portraits d'équipe, locaux, produits", "Sur devis"]],
      cta: "Réserver une séance",
      intros: [
        "{name} photographie les moments qui comptent, à {city} et dans la région. Une séance détendue, des images naturelles et une sélection retouchée avec soin.\n\nAppelez pour parler de votre projet et réserver une date.",
      ],
      words: { listKicker: "Le studio", listNote: "Tarifs indicatifs, devis détaillé sur demande.", gallery: "Portfolio", galleryKicker: "Quelques images", tagline: "Parlons de vos images", visit: "Venir au studio", captions: ["Le studio"], journey: ["On parle de votre projet.", "La séance, sans pose forcée.", "Je sélectionne et je retouche.", "Vos images, pour longtemps."] },
    },
    {
      re: /boutique|v[êe]tement|pr[êe]t.[àa].porter|bijou|d[ée]co|librair|cadeau|chaussur|jouet|maroquin|^commerce$|magasin|concept/i,
      titles: ["Votre boutique à {city}", "{name}, une adresse à part à {city}", "Des pièces choisies, des conseils sincères"],
      services: [["Nouveautés", "La sélection de la saison", "En boutique"], ["Nos coups de cœur", "Les pièces que nous aimons le plus", "En boutique"], ["Idées cadeaux", "Pour toutes les occasions, paquet offert", "Tous budgets"], ["Commandes", "Une pièce introuvable ? Nous la cherchons pour vous", "Sur demande"]],
      cta: "Nous appeler",
      intros: [
        "{name} est une boutique indépendante de {city}. Ici, chaque pièce a été choisie : peu de références, mais des choses que l'on aime vraiment, et le temps de vous conseiller.\n\nPassez nous voir, ou appelez pour savoir si un article est disponible.",
        "Chez {name}, on vient pour une idée et on repart souvent avec une trouvaille. La sélection change au fil des saisons, les conseils sont sincères et le paquet cadeau est offert.\n\nLa boutique vous accueille à {city}.",
      ],
      words: { list: "En boutique", listKicker: "La sélection", listNote: "La sélection change souvent : appelez pour vérifier une disponibilité.", more: "Voir la sélection", cta: "Nous appeler", book: "Une question ?", gallery: "La boutique", galleryKicker: "En images", tagline: "Passez nous voir", visit: "Venir à la boutique", captions: ["La boutique"], journey: ["Poussez la porte.", "Prenez le temps de regarder.", "On vous conseille.", "Vous repartez avec une trouvaille."] },
      hours: "commerce",
    },
    {
      re: /esth[ée]t|beaut|ongl|institut/i,
      titles: ["Votre institut de beauté à {city}", "Un moment rien que pour vous", "{name}, la beauté en toute simplicité"],
      services: [["Soin du visage", "Diagnostic et soin adapté à votre peau", "55 €"], ["Épilation", "Cire tiède, tous types de peau", "à partir de 12 €"], ["Manucure", "Soin des mains et pose de vernis", "32 €"], ["Modelage", "Détente du dos ou du corps", "à partir de 45 €"]],
      intros: [
        "Chez {name}, chaque soin commence par un échange : votre peau, vos habitudes, ce que vous attendez. Soins du visage, épilations, beauté des mains et des pieds : des gestes précis, dans une cabine calme.\n\nL'institut vous reçoit sur rendez-vous, à {city}.",
        "{name} est l'institut de {city} où l'on vient pour souffler. Des produits choisis avec soin, des protocoles adaptés à chaque peau et des conseils simples à suivre chez soi.\n\nAppelez pour réserver votre soin. Cartes cadeaux sur demande.",
      ],
      words: { list: "Soins & tarifs", listKicker: "L'institut", listNote: "Tarifs indicatifs. Chaque soin commence par un échange sur vos attentes.", gallery: "L'institut", galleryKicker: "L'institut en images", visit: "Venir à l'institut", captions: ["L'institut"], journey: ["Entrez, on s'occupe de vous.", "Installez-vous en cabine.", "Le temps s'arrête un moment.", "Vous repartez détendue."] },
    },
  ],
  artisan: [
    { re: /garag|carross|m[ée]cani|pneu|automobile|\bauto\b/i, titles: ["Votre garage à {city}", "Entretien et réparation toutes marques", "{name} : votre voiture entre de bonnes mains"], cta: "Prendre rendez-vous", services: [["Entretien et révision", "Vidange, filtres, contrôle des niveaux", "Sur devis"], ["Freinage et pneus", "Disques, plaquettes, montage et équilibrage", "Sur devis"], ["Diagnostic et réparation", "Recherche de panne, toutes marques", "Sur devis"], ["Préparation au contrôle technique", "Vérification complète avant passage", "Sur devis"]], intros: ["{name} entretient et répare les véhicules de toutes marques, à {city}. Le devis est annoncé avant d'intervenir, les pièces remplacées vous sont montrées et rien n'est fait sans votre accord.\n\nAppelez pour prendre rendez-vous : nous vous disons quand la voiture sera prête."] },
    { re: /nettoy|propret|m[ée]nage|vitr/i, titles: ["Nettoyage professionnel à {city}", "{name} : des locaux impeccables", "Bureaux, commerces et particuliers à {city}"], services: [["Bureaux et commerces", "Passage régulier, horaires adaptés", "Sur devis"], ["Vitrerie", "Vitrines et baies vitrées", "Sur devis"], ["Fin de chantier", "Remise en état complète", "Sur devis"], ["Particuliers", "Ménage régulier ou ponctuel", "Sur devis"]], intros: ["{name} intervient à {city} et dans les environs pour les entreprises, les commerces et les particuliers. Une équipe stable, des produits adaptés et un contrôle après chaque passage.\n\nLe devis est gratuit : appelez-nous pour une visite."] },
    { re: /informat|ordinat|t[ée]l[ée]phon|r[ée]parat/i, titles: ["Dépannage et réparation à {city}", "{name} : on répare, on explique", "Votre réparateur de confiance à {city}"], services: [["Diagnostic", "On vous dit ce qui ne va pas, et combien ça coûte", "Offert"], ["Réparation", "Écran, batterie, connecteur, carte mère", "Sur devis"], ["Sauvegarde et transfert", "Vos données récupérées et mises à l'abri", "Sur devis"], ["Installation", "Mise en service et conseils d'utilisation", "Sur devis"]], intros: ["Chez {name}, on commence par un diagnostic clair : la panne, le prix et le délai, avant de commencer. La plupart des réparations sont faites dans la journée.\n\nPassez à l'atelier, à {city}, ou appelez-nous."] },
    { re: /[ée]lec/i, titles: ["Votre électricien à {city}", "Installation, dépannage, mise aux normes", "{name} : l'électricité en toute sécurité"], services: [["Mise aux normes électriques", "Diagnostic complet et remise en conformité", "Sur devis"], ["Dépannage et recherche de panne", "Intervention rapide, prix annoncé avant travaux", "Sur devis"], ["Tableaux, prises et éclairage", "Conseil, fourniture et pose", "Sur devis"]] },
    { re: /menuis|charp|[ée]b[ée]n/i, titles: ["Menuiserie sur mesure à {city}", "Le bois travaillé dans les règles de l'art", "{name} : du sur-mesure, du solide"], services: [["Agencement sur mesure", "Placards, dressings, bibliothèques", "Sur devis"], ["Portes et fenêtres", "Fourniture et pose soignée", "Sur devis"], ["Escaliers et parquets", "Création et rénovation", "Sur devis"]] },
    { re: /peint|fa[çc]ad|d[ée]cor/i, titles: ["Votre peintre à {city}", "Des finitions impeccables, pièce après pièce", "{name} redonne de l'éclat à vos murs"], services: [["Peinture intérieure", "Murs, plafonds et boiseries", "Sur devis"], ["Ravalement de façade", "Nettoyage, réparation et peinture", "Sur devis"], ["Revêtements muraux", "Papier peint et toile de verre", "Sur devis"]] },
    { re: /serrur/i, titles: ["Votre serrurier à {city}", "Ouverture de porte et sécurisation", "{name} : rapide, soigné, sans surprise"], services: [["Ouverture de porte", "Sans dégât chaque fois que c'est possible", "Sur devis"], ["Changement de serrure", "Toutes marques, pose immédiate", "Sur devis"], ["Blindage et sécurisation", "Portes, fenêtres et accès", "Sur devis"]] },
    { re: /ma[çc]on|carrel|r[ée]nov|b[âa]ti|couv|toit|construct|pl[âa]tr|isol/i, titles: ["Vos travaux à {city}, de A à Z", "Rénovation soignée, délais tenus", "{name} bâtit et rénove à {city}"], services: [["Rénovation complète", "Un seul interlocuteur du début à la fin", "Sur devis"], ["Maçonnerie et carrelage", "Neuf et rénovation", "Sur devis"], ["Petits travaux", "Réparations et finitions", "Sur devis"]] },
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

/** Activité non reconnue : rien n'est supposé sur le métier, le site porte simplement son nom et son activité. */
const NEUTRAL: Kind = {
  re: /^$/,
  titles: ["{activity} à {city}", "{name}, à votre service à {city}", "{name} vous accueille à {city}"],
  services: [["Conseil", "Un premier échange pour comprendre votre besoin", "Offert"], ["Nos prestations", "Détail et tarifs sur simple appel", "Sur demande"], ["Sur rendez-vous", "Nous vous recevons au moment qui vous arrange", "À convenir"]],
  cta: "Nous appeler",
  intros: [
    "{name} vous accueille à {city}. Une équipe disponible, des réponses claires et le temps de bien faire : c'est ce qui fait revenir nos clients.\n\nAppelez-nous pour toute question ou pour prendre rendez-vous.",
    "À {city}, {name} met son savoir-faire à votre service. Vous êtes reçu, écouté et conseillé, sans jargon et sans engagement.\n\nUn appel suffit pour en savoir plus.",
  ],
  words: { list: "Nos services", listKicker: "À votre service", listNote: "Détail et tarifs sur simple appel.", more: "Voir nos services", cta: "Nous appeler", book: "Contact", gallery: "En images", galleryKicker: "Chez nous", tagline: "Parlons-en", visit: "Nous trouver", captions: ["Chez nous"], journey: ["Vous nous appelez.", "On prend le temps de vous écouter.", "On vous conseille.", "Vous savez à qui vous adresser."] },
  hours: "commerce",
};

/**
 * Le modèle de site et la spécialité qui correspondent vraiment au commerce. On regarde d'abord l'activité
 * (« Fleuriste », « Boulangerie », « Institut de beauté »…) dans tous les modèles, puis le nom dans celui de sa famille.
 */
export function modelFor(p: { activity: string; name: string; trade?: Trade | null }): { template: TemplateId; kind?: Kind } {
  const own: TemplateId = p.trade === "restaurant" || p.trade === "coiffure" || p.trade === "artisan" ? p.trade : "artisan";
  const order = [own, ...(["restaurant", "coiffure", "artisan"] as TemplateId[]).filter((t) => t !== own)];
  for (const t of order) {
    const kind = KINDS[t].find((k) => k.re.test(p.activity));
    if (kind) return { template: t, kind };
  }
  const named = KINDS[own].find((k) => k.re.test(p.name));
  if (named) return { template: own, kind: named };
  // Famille connue sans spécialité : son modèle (un artisan se reconnaît à son activité).
  if (p.trade === "restaurant" || p.trade === "coiffure" || /artisan|travaux|d[ée]pann|chantier/i.test(p.activity)) return { template: own };
  // Activité que nous ne connaissons pas : un site neutre, à son nom, sans vocabulaire d'un autre métier.
  return { template: "coiffure", kind: NEUTRAL };
}

const fill = (text: string, v: { name: string; city: string; activity: string }) =>
  text.replaceAll("{name}", v.name).replaceAll("{city}", v.city).replaceAll("{activity}", v.activity);

export interface StarterOptions {
  /** Graine propre au commerce : textes, photos et style en découlent. */
  seed?: number;
  style?: SiteStyle;
  /** Vraies photos du commerce (fiche Google), utilisées avant la bibliothèque. */
  photos?: string[];
  /** Spécialité déjà déterminée (voir modelFor). */
  kind?: Kind;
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
  const kind = o.kind ?? KINDS[t].find((k) => k.re.test(p.activity)) ?? KINDS[t].find((k) => k.re.test(p.name));
  const v = { name: p.name, city: p.city, activity: p.activity };
  const library = pickPhotos(t, `${p.activity} ${p.name}`, random);
  const photos = [...(o.photos ?? []), ...library].slice(0, 4);
  return {
    ...base,
    title: fill(pick(kind?.titles ?? GENERIC_TITLES[t]), v),
    intro: fill(pick(kind?.intros ?? INTROS[t]), v),
    services: kind ? kind.services.map(([n, d, pr]) => svc(n, d, pr)) : starterServices(t, p.activity),
    ...(kind?.hours && { hours: HOURS[kind.hours].map((h, i) => ({ day: DAYS[i], ...h, slots: h.slots.map((x) => ({ ...x })) })) }),
    ...(kind?.words && { words: kind.words }),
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
