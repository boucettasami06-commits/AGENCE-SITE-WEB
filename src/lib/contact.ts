/** Liens de recherche du numéro d'un commerce (ouverts dans un nouvel onglet). */
export function phoneLookup(b: { name: string; city: string; postalCode?: string }) {
  const where = [b.postalCode, b.city].filter(Boolean).join(" ");
  const links = [{ label: "Google", href: `https://www.google.com/search?q=${encodeURIComponent(`"${b.name}" ${where} téléphone`)}` }];
  if (/^\d{5}$/.test(b.postalCode ?? ""))
    links.push({ label: "Pages Jaunes", href: `https://www.pagesjaunes.fr/annuaire/chercherlespros?quoiqui=${encodeURIComponent(b.name)}&ou=${encodeURIComponent(where)}` });
  return links;
}
