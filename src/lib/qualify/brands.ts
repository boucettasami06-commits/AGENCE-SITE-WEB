/**
 * Enseignes connues présentes en France : chaînes nationales et internationales dont le site internet
 * est en général géré par le siège ou le réseau. Sert à repérer qu'un résultat appartient à un réseau ;
 * la décision locale (franchisé autonome ou non) reste à vérifier au cas par cas.
 * « strict » : le nom doit commencer par l'enseigne (évite « Chez Paul » pour « Paul »).
 */
export interface Brand {
  name: string;
  scope: "international" | "national";
  /** Réseau surtout composé de franchisés (sinon surtout de succursales). */
  franchise?: boolean;
  strict?: boolean;
  aliases?: string[];
}

export const BRANDS: Brand[] = [
  // Restauration
  { name: "McDonald's", scope: "international", franchise: true, aliases: ["mcdonalds", "mc donald s", "mcdo"] },
  { name: "Burger King", scope: "international", franchise: true },
  { name: "KFC", scope: "international", franchise: true },
  { name: "Quick", scope: "national", franchise: true, strict: true },
  { name: "Subway", scope: "international", franchise: true },
  { name: "Domino's", scope: "international", franchise: true, aliases: ["dominos", "domino s pizza"] },
  { name: "Pizza Hut", scope: "international", franchise: true },
  { name: "Five Guys", scope: "international" },
  { name: "Starbucks", scope: "international", franchise: true },
  { name: "Paul", scope: "international", franchise: true, strict: true },
  { name: "Brioche Dorée", scope: "national", franchise: true },
  { name: "Marie Blachère", scope: "national", franchise: true },
  { name: "Boulangerie Ange", scope: "national", franchise: true, aliases: ["ange boulangerie"] },
  { name: "La Mie Câline", scope: "national", franchise: true },
  { name: "Columbus Café", scope: "national", franchise: true },
  { name: "Class'Croute", scope: "national", franchise: true, aliases: ["class croute"] },
  { name: "Pomme de Pain", scope: "national", franchise: true },
  { name: "Flunch", scope: "national" },
  { name: "Buffalo Grill", scope: "national", franchise: true },
  { name: "Hippopotamus", scope: "national", franchise: true },
  { name: "Courtepaille", scope: "national" },
  { name: "Del Arte", scope: "national", franchise: true },
  { name: "Léon de Bruxelles", scope: "national", aliases: ["leon"] , strict: true },
  { name: "Au Bureau", scope: "national", franchise: true, strict: true },
  { name: "O'Tacos", scope: "national", franchise: true, aliases: ["o tacos"] },
  { name: "Pitaya", scope: "national", franchise: true, strict: true },
  { name: "Sushi Shop", scope: "international", franchise: true },
  { name: "Planet Sushi", scope: "national", franchise: true },
  { name: "Big Fernand", scope: "national", franchise: true },
  { name: "Bagelstein", scope: "national", franchise: true },
  { name: "Exki", scope: "international" },
  { name: "Pret A Manger", scope: "international", aliases: ["pret a manger"] },
  { name: "Le Pain Quotidien", scope: "international", franchise: true },
  { name: "Boulangerie Louise", scope: "national", franchise: true },
  { name: "Feuillette", scope: "national", franchise: true, strict: true },
  { name: "Chick'n Ritas", scope: "national", strict: true, aliases: [] },
  { name: "Popeyes", scope: "international", franchise: true },
  { name: "Tim Hortons", scope: "international", franchise: true },
  { name: "Café Coton", scope: "national", strict: true },
  { name: "Memphis Coffee", scope: "national", franchise: true },
  { name: "Holly's Diner", scope: "national", franchise: true, aliases: ["hollys diner"] },
  { name: "La Boucherie", scope: "national", franchise: true, strict: true },
  { name: "Bistro Régent", scope: "national", franchise: true, aliases: ["bistro regent"] },
  { name: "Poivre Rouge", scope: "national", franchise: true },
  { name: "Volfoni", scope: "national", franchise: true },
  { name: "Pizza Cosy", scope: "national", franchise: true },
  { name: "Speed Burger", scope: "national", franchise: true },
  { name: "Yogurt Factory", scope: "national", franchise: true },
  // Beauté
  { name: "Franck Provost", scope: "international", franchise: true },
  { name: "Jean Louis David", scope: "international", franchise: true },
  { name: "Dessange", scope: "international", franchise: true, aliases: ["jacques dessange"] },
  { name: "Camille Albane", scope: "national", franchise: true },
  { name: "Saint Algue", scope: "national", franchise: true },
  { name: "Tchip", scope: "national", franchise: true, strict: true },
  { name: "Coiff&Co", scope: "national", franchise: true, aliases: ["coiff co", "coiff and co"] },
  { name: "Fabio Salsa", scope: "national", franchise: true },
  { name: "Shampoo", scope: "national", franchise: true, strict: true },
  { name: "Self'Coiff", scope: "national", franchise: true, aliases: ["self coiff"] },
  { name: "Yves Rocher", scope: "international", franchise: true },
  { name: "Sephora", scope: "international" },
  { name: "Marionnaud", scope: "international" },
  { name: "Nocibé", scope: "national" },
  { name: "L'Occitane", scope: "international", aliases: ["l occitane", "occitane en provence"] },
  { name: "Body Minute", scope: "national", franchise: true },
  { name: "Esthetic Center", scope: "national", franchise: true },
  { name: "Point Soleil", scope: "national", franchise: true },
  { name: "Nail Bar", scope: "national", strict: true },
  // Boutiques et grande distribution
  { name: "Adidas", scope: "international" },
  { name: "Nike", scope: "international", strict: true },
  { name: "Zara", scope: "international", strict: true },
  { name: "H&M", scope: "international", aliases: ["h m", "h and m"], strict: true },
  { name: "Uniqlo", scope: "international" },
  { name: "Primark", scope: "international" },
  { name: "Celio", scope: "international", franchise: true, strict: true },
  { name: "Jules", scope: "national", franchise: true, strict: true },
  { name: "Kiabi", scope: "international", franchise: true },
  { name: "Decathlon", scope: "international" },
  { name: "Intersport", scope: "international", franchise: true },
  { name: "Go Sport", scope: "national" },
  { name: "Foot Locker", scope: "international" },
  { name: "Courir", scope: "national" },
  { name: "JD Sports", scope: "international" },
  { name: "Fnac", scope: "international", strict: true },
  { name: "Darty", scope: "national", franchise: true, strict: true },
  { name: "Boulanger", scope: "national", strict: true },
  { name: "Carrefour", scope: "international", franchise: true, aliases: ["carrefour city", "carrefour express", "carrefour market", "carrefour contact"] },
  { name: "Monoprix", scope: "national" },
  { name: "Monop'", scope: "national", aliases: ["monop"], strict: true },
  { name: "Franprix", scope: "national", franchise: true },
  { name: "Lidl", scope: "international" },
  { name: "Aldi", scope: "international" },
  { name: "Auchan", scope: "international" },
  { name: "E.Leclerc", scope: "national", franchise: true, aliases: ["e leclerc", "leclerc"] },
  { name: "Intermarché", scope: "national", franchise: true },
  { name: "Super U", scope: "national", franchise: true, aliases: ["u express", "hyper u", "marche u"] },
  { name: "Casino", scope: "national", franchise: true, strict: true, aliases: ["petit casino", "casino shop"] },
  { name: "Spar", scope: "international", franchise: true, strict: true },
  { name: "Vival", scope: "national", franchise: true, strict: true },
  { name: "Proxi", scope: "national", franchise: true, strict: true },
  { name: "Picard", scope: "national", franchise: true, strict: true },
  { name: "Biocoop", scope: "national", franchise: true },
  { name: "Naturalia", scope: "national" },
  { name: "La Vie Claire", scope: "national", franchise: true },
  { name: "Grand Frais", scope: "national" },
  { name: "Nicolas", scope: "national", franchise: true, strict: true },
  { name: "V and B", scope: "national", franchise: true, aliases: ["v b", "v&b"] },
  { name: "Optic 2000", scope: "national", franchise: true },
  { name: "Alain Afflelou", scope: "international", franchise: true, aliases: ["afflelou"] },
  { name: "Krys", scope: "national", franchise: true, strict: true },
  { name: "Grand Optical", scope: "national" },
  { name: "Générale d'Optique", scope: "national", franchise: true, aliases: ["generale d optique"] },
  { name: "Atol", scope: "national", franchise: true, strict: true },
  { name: "Lissac", scope: "national", franchise: true, strict: true },
  { name: "Histoire d'Or", scope: "national", aliases: ["histoire d or"] },
  { name: "Marc Orian", scope: "national" },
  { name: "Pandora", scope: "international", strict: true },
  { name: "Swarovski", scope: "international" },
  { name: "Claire's", scope: "international", aliases: ["claires"], strict: true },
  { name: "Nature & Découvertes", scope: "national", aliases: ["nature et decouvertes", "nature decouvertes"] },
  { name: "Action", scope: "international", strict: true },
  { name: "Gifi", scope: "national", franchise: true, strict: true },
  { name: "Maisons du Monde", scope: "international" },
  { name: "Ikea", scope: "international" },
  { name: "Leroy Merlin", scope: "international" },
  { name: "Castorama", scope: "national" },
  { name: "Brico Dépôt", scope: "national", aliases: ["brico depot"] },
  { name: "Mr.Bricolage", scope: "national", franchise: true, aliases: ["mr bricolage", "monsieur bricolage"] },
  { name: "Weldom", scope: "national", franchise: true },
  { name: "Bricomarché", scope: "national", franchise: true },
  { name: "Jardiland", scope: "national", franchise: true },
  { name: "Truffaut", scope: "national" },
  { name: "Botanic", scope: "national", strict: true },
  { name: "Cultura", scope: "national" },
  { name: "Orange", scope: "international", strict: true },
  { name: "SFR", scope: "national", strict: true },
  { name: "Bouygues Telecom", scope: "national" },
  { name: "Free", scope: "national", strict: true },
  { name: "Mister Minit", scope: "international", franchise: true },
  { name: "Cordonnerie Multiservice", scope: "national", strict: true },
  { name: "5àsec", scope: "international", franchise: true, aliases: ["5 a sec", "5asec"] },
  { name: "Interflora", scope: "international", franchise: true },
  { name: "Monceau Fleurs", scope: "national", franchise: true },
  { name: "Au Nom de la Rose", scope: "national", franchise: true },
  { name: "Rapid'Flore", scope: "national", franchise: true, aliases: ["rapid flore"] },
  { name: "Le Jardin des Fleurs", scope: "national", franchise: true, strict: true },
  // Automobile
  { name: "Norauto", scope: "international" },
  { name: "Midas", scope: "international", franchise: true },
  { name: "Speedy", scope: "national", franchise: true },
  { name: "Feu Vert", scope: "national", franchise: true },
  { name: "Point S", scope: "international", franchise: true },
  { name: "Euromaster", scope: "international", franchise: true },
  { name: "Carglass", scope: "international" },
  { name: "Dekra", scope: "international", franchise: true },
  { name: "Autosur", scope: "national", franchise: true },
  { name: "Securitest", scope: "national", franchise: true },
  { name: "Renault Minute", scope: "national", franchise: true },
  { name: "Motrio", scope: "international", franchise: true },
  { name: "Ad Garage", scope: "national", franchise: true, aliases: ["ad expert", "garage ad"] },
  { name: "Top Carrosserie", scope: "national", franchise: true },
  { name: "Europcar", scope: "international", franchise: true },
  { name: "Hertz", scope: "international", franchise: true },
  { name: "Avis", scope: "international", franchise: true, strict: true },
  { name: "Sixt", scope: "international", franchise: true },
  { name: "Ada", scope: "national", franchise: true, strict: true },
  { name: "Rent A Car", scope: "national", franchise: true },
  // Immobilier et services
  { name: "Century 21", scope: "international", franchise: true },
  { name: "Orpi", scope: "national", franchise: true },
  { name: "Laforêt", scope: "national", franchise: true, aliases: ["laforet"] },
  { name: "Foncia", scope: "national" },
  { name: "Guy Hoquet", scope: "national", franchise: true },
  { name: "ERA Immobilier", scope: "international", franchise: true, aliases: ["era"] , strict: true },
  { name: "Stéphane Plaza Immobilier", scope: "national", franchise: true, aliases: ["stephane plaza"] },
  { name: "Nestenn", scope: "national", franchise: true },
  { name: "Square Habitat", scope: "national" },
  { name: "Citya", scope: "national" },
  { name: "Nexity", scope: "national" },
  { name: "Optimhome", scope: "national" },
  { name: "Ecole de conduite ECF", scope: "national", franchise: true, aliases: ["ecf"], strict: true },
  // Hébergement
  { name: "Ibis", scope: "international", franchise: true },
  { name: "Novotel", scope: "international", franchise: true },
  { name: "Mercure", scope: "international", franchise: true },
  { name: "Campanile", scope: "international", franchise: true },
  { name: "Kyriad", scope: "national", franchise: true },
  { name: "B&B Hotel", scope: "international", franchise: true, aliases: ["b b hotel", "b&b hotels"] },
  { name: "Première Classe", scope: "international", franchise: true, aliases: ["premiere classe"] },
  { name: "Best Western", scope: "international", franchise: true },
  { name: "Holiday Inn", scope: "international", franchise: true },
  { name: "Hôtel F1", scope: "national", aliases: ["hotelf1", "hotel f1"] },
  { name: "Appart'City", scope: "national", aliases: ["appart city"] },
  { name: "Adagio", scope: "international" },
  // Sport
  { name: "Basic-Fit", scope: "international", aliases: ["basic fit"] },
  { name: "Fitness Park", scope: "national", franchise: true },
  { name: "L'Orange Bleue", scope: "national", franchise: true, aliases: ["l orange bleue", "orange bleue"] },
  { name: "Keep Cool", scope: "national", franchise: true },
  { name: "Neoness", scope: "national" },
  { name: "On Air", scope: "national", strict: true },
  { name: "Magic Form", scope: "national", franchise: true },
  { name: "Club Med Gym", scope: "national" },
  { name: "Urban Soccer", scope: "national", franchise: true },
  { name: "Le Five", scope: "national", franchise: true, strict: true },
];

const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " ").replace(/['’]/g, " ").replace(/[^a-z0-9]+/g, " ").trim();

const INDEX = BRANDS.flatMap((b) => [b.name, ...(b.aliases ?? [])].map((k) => ({ b, k: norm(k) })))
  .filter((x) => x.k)
  // Les noms les plus longs d'abord : « orange bleue » avant « orange ».
  .sort((a, b) => b.k.length - a.k.length);

/** Mots qui, juste après l'enseigne, montrent qu'il s'agit d'un autre nom (« Jules et Jim », « La Boucherie du coin »). */
const LINKS = new Set(["et", "de", "du", "des", "d", "le", "la", "les", "l", "chez", "a", "au", "aux", "en", "sur"]);

export interface BrandMatch {
  brand: Brand;
  /** Nom identique à l'enseigne (sinon : il commence ou se termine par l'enseigne). */
  exact: boolean;
}

/** Enseigne reconnue dans un nom (ou une marque déclarée). */
export function findBrand(...names: (string | null | undefined)[]): BrandMatch | null {
  for (const raw of names) {
    const n = norm(raw ?? "");
    if (!n) continue;
    for (const { b, k } of INDEX) {
      if (n === k) return { brand: b, exact: true };
      const after = n.startsWith(`${k} `) ? n.slice(k.length + 1).split(" ")[0] : null;
      if (after !== null && !LINKS.has(after)) return { brand: b, exact: false };
      if (!b.strict && (n.endsWith(` ${k}`) || n.includes(` ${k} `))) return { brand: b, exact: false };
    }
  }
  return null;
}
