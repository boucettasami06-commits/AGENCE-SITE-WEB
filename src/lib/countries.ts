/** Pays francophones couverts par l'explorateur, avec leurs grandes villes (repères pour la vue « pays »). */
export interface Country {
  code: string;
  name: string;
  /** « en France », « au Maroc »… */
  where: string;
  aliases: string[];
  cities: [name: string, lat: number, lng: number][];
}

export const COUNTRIES: Country[] = [
  { code: "fr", name: "France", where: "en France", aliases: ["fr", "toute la france", "partout"], cities: [] },
  { code: "be", name: "Belgique", where: "en Belgique", aliases: ["be", "belgium"], cities: [["Bruxelles", 50.8503, 4.3517], ["Liège", 50.6326, 5.5797], ["Charleroi", 50.4108, 4.4446], ["Namur", 50.4674, 4.872], ["Mons", 50.4542, 3.9567], ["Anvers", 51.2194, 4.4025], ["Gand", 51.0543, 3.7174]] },
  { code: "ch", name: "Suisse", where: "en Suisse", aliases: ["ch", "switzerland", "schweiz"], cities: [["Genève", 46.2044, 6.1432], ["Lausanne", 46.5197, 6.6323], ["Zurich", 47.3769, 8.5417], ["Berne", 46.948, 7.4474], ["Bâle", 47.5596, 7.5886], ["Fribourg", 46.8065, 7.162], ["Neuchâtel", 46.99, 6.9293], ["Sion", 46.2331, 7.3606], ["Lugano", 46.0037, 8.9511]] },
  { code: "lu", name: "Luxembourg", where: "au Luxembourg", aliases: ["lu"], cities: [["Luxembourg", 49.6116, 6.1319], ["Esch-sur-Alzette", 49.4958, 5.9806], ["Differdange", 49.5242, 5.8914], ["Ettelbruck", 49.8475, 6.1042]] },
  { code: "mc", name: "Monaco", where: "à Monaco", aliases: ["mc"], cities: [["Monaco", 43.7384, 7.4246]] },
  { code: "ca", name: "Canada", where: "au Canada", aliases: ["ca", "québec", "quebec"], cities: [["Montréal", 45.5019, -73.5674], ["Québec", 46.8139, -71.208], ["Laval", 45.6066, -73.7124], ["Gatineau", 45.4765, -75.7013], ["Sherbrooke", 45.4042, -71.8929], ["Trois-Rivières", 46.3432, -72.5477], ["Ottawa", 45.4215, -75.6972]] },
  { code: "ma", name: "Maroc", where: "au Maroc", aliases: ["ma", "morocco"], cities: [["Casablanca", 33.5731, -7.5898], ["Rabat", 34.0209, -6.8416], ["Marrakech", 31.6295, -7.9811], ["Fès", 34.0181, -5.0078], ["Tanger", 35.7595, -5.834], ["Agadir", 30.4278, -9.5981]] },
  { code: "dz", name: "Algérie", where: "en Algérie", aliases: ["dz", "algeria"], cities: [["Alger", 36.7538, 3.0588], ["Oran", 35.6971, -0.6308], ["Constantine", 36.365, 6.6147], ["Annaba", 36.9, 7.7667]] },
  { code: "tn", name: "Tunisie", where: "en Tunisie", aliases: ["tn", "tunisia"], cities: [["Tunis", 36.8065, 10.1815], ["Sfax", 34.7406, 10.7603], ["Sousse", 35.8256, 10.636]] },
  { code: "sn", name: "Sénégal", where: "au Sénégal", aliases: ["sn"], cities: [["Dakar", 14.7167, -17.4677], ["Thiès", 14.791, -16.9359], ["Saint-Louis", 16.0326, -16.4818]] },
  { code: "ci", name: "Côte d'Ivoire", where: "en Côte d'Ivoire", aliases: ["ci", "cote d ivoire", "cote divoire"], cities: [["Abidjan", 5.36, -4.0083], ["Yamoussoukro", 6.8276, -5.2893], ["Bouaké", 7.6906, -5.0304]] },
  { code: "cm", name: "Cameroun", where: "au Cameroun", aliases: ["cm", "cameroon"], cities: [["Douala", 4.0511, 9.7679], ["Yaoundé", 3.848, 11.5021]] },
  { code: "cd", name: "RD Congo", where: "en RD Congo", aliases: ["cd", "rdc", "congo", "republique democratique du congo"], cities: [["Kinshasa", -4.4419, 15.2663], ["Lubumbashi", -11.6876, 27.5026]] },
  { code: "mg", name: "Madagascar", where: "à Madagascar", aliases: ["mg"], cities: [["Antananarivo", -18.8792, 47.5079]] },
  { code: "ml", name: "Mali", where: "au Mali", aliases: ["ml"], cities: [["Bamako", 12.6392, -8.0029]] },
  { code: "bf", name: "Burkina Faso", where: "au Burkina Faso", aliases: ["bf", "burkina"], cities: [["Ouagadougou", 12.3714, -1.5197]] },
  { code: "bj", name: "Bénin", where: "au Bénin", aliases: ["bj"], cities: [["Cotonou", 6.3703, 2.3912]] },
  { code: "tg", name: "Togo", where: "au Togo", aliases: ["tg"], cities: [["Lomé", 6.1375, 1.2123]] },
  { code: "ga", name: "Gabon", where: "au Gabon", aliases: ["ga"], cities: [["Libreville", 0.4162, 9.4673]] },
  { code: "ht", name: "Haïti", where: "en Haïti", aliases: ["ht", "haiti"], cities: [["Port-au-Prince", 18.5944, -72.3074]] },
];

export const norm = (s: string) =>
  s.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/** Pays saisi par l'utilisateur ; champ vide = France. null si le pays n'est pas dans la liste. */
export function findCountry(text: string): Country | null {
  const t = norm(text);
  if (!t) return COUNTRIES[0];
  return COUNTRIES.find((c) => norm(c.name) === t || c.aliases.some((a) => norm(a) === t)) ?? null;
}
