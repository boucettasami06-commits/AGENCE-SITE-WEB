/**
 * Range une activité libre (« Salon de coiffure », « Restauration rapide »…) dans une grande catégorie,
 * pour afficher les métiers par familles plutôt que tous d'un coup. Sans dépendance : utilisable côté client.
 */
export const ACTIVITY_GROUPS: { id: string; label: string; test: RegExp }[] = [
  { id: "restauration", label: "Restauration", test: /\b(restau\w*|bars?|cafes?|bistrot\w*|brasseries?|burgers?|pizz\w*|kebabs?|crep\w*|snacks?|sushis?|traiteurs?|food|fast|salon de the|glaciers?|cantines?|tacos|bouchon|pub)\b/ },
  { id: "alimentation", label: "Alimentation", test: /\b(boulang\w*|patiss\w*|bouch\w*|charcut\w*|epicer\w*|supermarch\w*|superettes?|primeurs?|fromag\w*|cavistes?|chocolat\w*|poissonn\w*|alimentation|torrefact\w*|biocoop|bio)\b/ },
  { id: "beaute", label: "Beauté et bien-être", test: /\b(coiff\w*|barb\w*|instituts?|beaute|esthet\w*|ongl\w*|manucur\w*|spas?|massag\w*|tatou\w*|tattoo\w*|piercing|maquill\w*|epil\w*|bien etre|hammam|sauna|soins?)\b/ },
  { id: "sante", label: "Santé", test: /\b(dentist\w*|kine\w*|osteo\w*|medec\w*|medic\w*|pharmac\w*|optic\w*|opticien\w*|infirm\w*|podolog\w*|psycho\w*|veterin\w*|sante|orthophon\w*|dietet\w*|audio\w*|clinique)\b/ },
  { id: "sport", label: "Sport", test: /\b(sport\w*|fitness|yoga|pilates|boxe|padel|danse|coachs?|muscu\w*|escalade|piscines?|arts martiaux|crossfit|tennis|golf)\b/ },
  { id: "habitat", label: "Artisans et habitat", test: /\b(artisans?|electric\w*|plomb\w*|menuis\w*|serrur\w*|platr\w*|vitr\w*|peintr\w*|chauff\w*|macon\w*|charpent\w*|couvr\w*|carrel\w*|renov\w*|paysag\w*|jardin\w*|ebenist\w*|batiment|bricol\w*|climatis\w*|cuisinistes?|isolation|terrass\w*|demenag\w*)\b/ },
  { id: "automobile", label: "Automobile", test: /\b(garages?|auto\w*|carross\w*|motos?|pneu\w*|controle technique|concession\w*|taxis?|vtc|depann\w*)\b/ },
  { id: "hebergement", label: "Hébergement", test: /\b(hotel\w*|gites?|chambres? d hotes?|camping\w*|auberges?|residences?|location saisonniere)\b/ },
  { id: "boutiques", label: "Boutiques", test: /\b(boutiques?|vetements?|chaussur\w*|librair\w*|bijout\w*|fleur\w*|magasins?|commerces?|mode|pret a porter|decoration|jouets?|cadeaux?|parfum\w*|tabac|presse|informatique|telephon\w*|velos?|maroquin\w*|lingerie|papeter\w*|quincaill\w*|animal\w*|optique)\b/ },
  { id: "services", label: "Services", test: /\b(pressing|laveries?|photograph\w*|immobil\w*|agences?|assurances?|banques?|avocats?|notaires?|comptab\w*|conseil\w*|formation|nettoy\w*|cordonn\w*|repar\w*|imprim\w*|impression|evenement\w*|traduc\w*|auto ecole|creche|garde|pompes funebres|serruriers?)\b/ },
];

const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]+/g, " ").trim();

/** Catégorie d'une activité ; « Autres » quand aucune famille ne correspond. */
export function activityGroup(activity: string | null | undefined): { id: string; label: string } {
  const a = norm(activity || "");
  const g = a ? ACTIVITY_GROUPS.find((x) => x.test.test(a)) : undefined;
  return g ? { id: g.id, label: g.label } : { id: "autres", label: "Autres" };
}
