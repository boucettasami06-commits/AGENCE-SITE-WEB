// Import d'une fiche Google (lien Google Maps et/ou texte copié-collé) → données du commerce.
// Dans le navigateur, on ne peut pas télécharger la page Google (CORS) : on analyse le lien et le texte collé.
// En production, un serveur appellera l'API Google Places (place details + photos HD) avec le lien.
const Importer = (() => {
  const CATS = [
    [/restaurant|brasserie|bistro|pizzeria|crêperie|creperie|traiteur|sushi|burger|bouchon|gastronomi|cuisine|bar à|café/i, 'Restaurant'],
    [/boulang|pâtiss|patiss|viennois/i, 'Boulangerie'],
    [/plomb|chauffagiste|sanitaire/i, 'Plombier'],
    [/électric|electric/i, 'Électricien'],
    [/coiff|barbier|barber|salon de beauté/i, 'Coiffeur'],
    [/coach|salle de sport|fitness|musculation|crossfit|yoga|pilates/i, 'Coach sportif'],
    [/avocat|juridique|notaire/i, 'Avocat'],
    [/immobili/i, 'Agence immobilière'],
    [/garage|mécani|mecani|carrosserie|pneu|automobile/i, 'Garage auto'],
    [/photograph/i, 'Photographe'],
    [/dentist|dentaire|orthodont/i, 'Cabinet dentaire']
  ];
  const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  const JUNK = /^(site web|itinéraire|itineraire|enregistrer|appeler|partager|à proximité|envoyer vers|vue d'ensemble|avis|à propos|menu|photos|réserver|commander|google|suggérer|revendiquer|horaires|adresse|téléphone|ouvert|fermé|plus|résultats|\d+([,.]\d)?|\(\s*[\d\s.]+\))$/i;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function parseUrl(url, out) {
    try {
      const u = new URL(url.trim());
      if (/google\.[a-z.]+$/.test(u.hostname) && u.pathname.includes('/maps')) {
        out.mapsUrl = u.href;
        const m = u.pathname.match(/\/place\/([^/]+)/);
        if (m) out.name = decodeURIComponent(m[1].replace(/\+/g, ' '));
        const g = u.pathname.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || u.href.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
        if (g) out.geo = { lat: +(+g[1]).toFixed(6), lng: +(+g[2]).toFixed(6) };
        return 'Lien Google Maps';
      }
      if (/goo\.gl|g\.page/.test(u.hostname)) { out.mapsUrl = u.href; return 'Lien court Google (collez aussi le texte de la fiche)'; }
      // Lien vers le site actuel du commerce
      out.oldSite = u.hostname.replace(/^www\./, '');
      if (!out.name) out.name = cap(out.oldSite.split('.')[0].replace(/[-_]/g, ' '));
      return 'Site actuel du commerce';
    } catch { return null; }
  }

  function parse(url, text) {
    const out = {}, found = [];
    if (url) { const k = parseUrl(url, out); if (k) found.push(k); }
    text = (text || '').replace(/\u202f|\u00a0/g, ' ');
    const urlsInText = text.match(/https?:\/\/[^\s"'<>]+/g) || [];
    urlsInText.forEach((u) => { if (!out.mapsUrl && /google\.[a-z.]+\/maps/.test(u)) parseUrl(u, out); });
    const photos = urlsInText.filter((u) => /\.(jpe?g|png|webp)(\?|$)|googleusercontent\.com/i.test(u));
    if (photos.length) { out.photos = photos.slice(0, 6).map((p) => p.replace(/=w\d+-h\d+[^&]*$/, '=w3840')); found.push(`${out.photos.length} photo(s)`); }
    const lines = text.split(/\n/).map((l) => l.trim()).filter(Boolean);

    // Nom
    if (!out.name) { const n = lines.find((l) => l.length > 1 && l.length < 70 && !JUNK.test(l) && !/[★⋅·]|\d{5}|^\d/.test(l)); if (n) out.name = n; }
    if (out.name) found.push('Nom');

    // Note et nombre d'avis
    const r = text.match(/(?:^|\s)([1-5][,.]\d)(?:\s*(?:\/\s*5|★|étoiles?|\n|\s*\())/m);
    if (r) { out.rating = +r[1].replace(',', '.'); found.push('Note'); }
    const rc = text.match(/\(\s*([\d][\d\s.]*)\s*\)/) || text.match(/([\d][\d\s.]*)\s*avis/i);
    if (rc) { const n = parseInt(rc[1].replace(/[\s.]/g, ''), 10); if (n > 0 && n < 1e6) { out.reviewsCount = n; found.push('Nombre d\'avis'); } }

    // Téléphone, e-mail
    const ph = text.match(/(?:\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}/);
    if (ph) { out.phone = ph[0].replace(/^\+33\s?/, '0').replace(/[\s.-]/g, '').replace(/(\d{2})(?=\d)/g, '$1 ').trim(); found.push('Téléphone'); }
    const em = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
    if (em) { out.email = em[0]; found.push('E-mail'); }

    // Adresse
    const al = lines.find((l) => /^adresse\s*:/i.test(l));
    const am = (al ? al.replace(/^adresse\s*:\s*/i, '') : '').match(/.+/) || text.match(/\d{1,4}\s?(?:bis|ter)?,?\s+[^\n,]*?(?:rue|avenue|av\.|boulevard|bd|place|quai|chemin|allée|allee|impasse|route|cours|passage|montée|rond-point)[^\n,]*,\s*\d{5}\s+[^\n,·]+/i);
    if (am) {
      out.address = am[0].trim().replace(/,\s*France$/i, '');
      const pc = out.address.match(/(\d{5})\s+(.+)$/);
      if (pc) { out.postal = pc[1]; out.city = pc[2].trim(); out.street = out.address.slice(0, out.address.indexOf(pc[1])).replace(/,\s*$/, '').trim(); }
      found.push('Adresse');
    }
    if (!out.city) { const pc = text.match(/\b\d{5}\s+([A-ZÀ-Ü][A-Za-zÀ-ÿ' -]+)/); if (pc) out.city = pc[1].trim(); }

    // Horaires
    const hours = [];
    lines.forEach((l, i) => {
      const m = l.match(new RegExp(`^(${DAYS.join('|')})\\b[\\s:\\t]*(.*)$`, 'i'));
      if (!m) return;
      let h = m[2].trim();
      if (!h && lines[i + 1] && /\d{1,2}[:h]\d{2}|fermé|ouvert 24/i.test(lines[i + 1])) h = lines[i + 1];
      if (h && !hours.some((x) => x.toLowerCase().startsWith(m[1].toLowerCase()))) hours.push(`${cap(m[1].toLowerCase())} : ${h.replace(/\s*[-–]\s*/g, '–')}`);
    });
    if (hours.length) { out.hours = hours; found.push('Horaires'); }

    // Catégorie → métier
    const catLine = lines.find((l) => CATS.some(([re]) => re.test(l)) && l.length < 80);
    const blob = (catLine || '') + ' ' + (out.name || '') + ' ' + text.slice(0, 600);
    const cat = CATS.find(([re]) => re.test(blob));
    if (cat) { out.activity = cat[1]; found.push(`Activité : ${cat[1]}`); }
    if (catLine && out.activity === 'Restaurant') { const cu = catLine.match(/restaurant\s+([a-zéèêàç-]+)/i); if (cu) out.cuisine = cap(cu[1]); }
    const pr = text.match(/(?:^|\s)(€{1,4})(?:\s|$)/m); if (pr) out.priceRange = pr[1];

    // Site existant ?
    const site = text.match(/\b(?:www\.)?([a-z0-9-]+\.(?:fr|com|net|eu|org|site|business\.site))\b/i);
    if (site && !/google|gstatic|facebook|instagram|tripadvisor|pagesjaunes|thefork|ubereats|deliveroo/i.test(site[1]) && !out.oldSite) out.oldSite = site[1].toLowerCase();
    if (out.oldSite) found.push(`Site existant : ${out.oldSite}`);

    // Avis (texte entre guillemets)
    const rv = [...text.matchAll(/[«"“]\s*([^»"”]{20,220})\s*[»"”]/g)].map((m) => ({ text: m[1].trim(), author: 'Avis Google' }));
    if (rv.length) { out.reviews = rv.slice(0, 6); found.push(`${out.reviews.length} avis`); }

    // Description
    const ds = lines.find((l) => l.length > 70 && l.length < 400 && !/[«"“]/.test(l) && !/^adresse|^horaires/i.test(l));
    if (ds) { out.about = ds; found.push('Description'); }

    return { data: out, found };
  }

  const EXAMPLE = `Le Petit Zinc
4,6
(1 248)
Restaurant français · €€
Bistrot traditionnel au cœur du Vieux Lyon : cuisine lyonnaise faite maison, produits frais du marché et belle carte des vins.
Adresse : 12 Rue Mercière, 69002 Lyon
Téléphone : 04 78 42 00 00
Horaires
lundi	Fermé
mardi	12:00–14:30, 19:00–22:30
mercredi	12:00–14:30, 19:00–22:30
jeudi	12:00–14:30, 19:00–22:30
vendredi	12:00–14:30, 19:00–23:00
samedi	12:00–15:00, 19:00–23:00
dimanche	12:00–15:00
"Le meilleur bouchon de Lyon, accueil adorable et quenelles incroyables."
"Cadre chaleureux, plats généreux, on reviendra sans hésiter !"
"Service rapide le midi, le menu du jour est une vraie affaire."`;

  return { parse, EXAMPLE };
})();
