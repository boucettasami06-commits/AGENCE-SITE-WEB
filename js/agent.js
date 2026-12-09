// Agent de prospection — moteur simulé (v1).
// Il balaie une zone géographique, liste les commerces, audite leur présence web
// (pas de site, non référencé, design obsolète…), calcule un score et prépare
// une maquette et un message pour chacun.
// En production : remplacer `scanArea` par Google Places API (ou API SIRENE / Pappers),
// `auditWeb` par un vrai audit (position Google, PageSpeed, HTTPS, mobile) et
// `writeMessage` par un appel LLM côté serveur.

const Agent = (() => {
  const CITIES = {
    'Lyon': ['Villeurbanne', 'Vénissieux', 'Caluire-et-Cuire', 'Bron', 'Écully'],
    'Paris': ['Boulogne-Billancourt', 'Montreuil', 'Saint-Denis', 'Vincennes', 'Issy-les-Moulineaux'],
    'Marseille': ['Aubagne', 'Allauch', 'Plan-de-Cuques', 'Septèmes-les-Vallons'],
    'Toulouse': ['Blagnac', 'Colomiers', 'Balma', 'Tournefeuille'],
    'Bordeaux': ['Mérignac', 'Pessac', 'Talence', 'Bègles'],
    'Lille': ['Roubaix', 'Tourcoing', 'Villeneuve-d\'Ascq', 'Marcq-en-Barœul'],
    'Nantes': ['Rezé', 'Saint-Herblain', 'Orvault', 'Carquefou'],
    'Nice': ['Cagnes-sur-Mer', 'Saint-Laurent-du-Var', 'Villefranche-sur-Mer'],
    'Grenoble': ['Échirolles', 'Saint-Martin-d\'Hères', 'Meylan', 'Fontaine'],
    'Montpellier': ['Lattes', 'Castelnau-le-Lez', 'Pérols', 'Juvignac'],
    'Annecy': ['Seynod', 'Cran-Gevrier', 'Annecy-le-Vieux', 'Sevrier'],
    'Strasbourg': ['Schiltigheim', 'Illkirch', 'Bischheim', 'Lingolsheim']
  };
  const NAMES = {
    'Restaurant': ['Le Bistrot de {c}', 'La Table d\'{f}', 'Chez {f}', 'L\'Atelier Gourmand', 'Le Petit Zinc', 'La Brasserie du Marché'],
    'Boulangerie': ['Boulangerie {l}', 'Au Fournil de {f}', 'La Mie Dorée', 'Le Pain de {c}', 'Maison {l}'],
    'Plombier': ['{l} Plomberie', 'SOS Plomberie {c}', 'Plomberie {f}', 'Aqua Services'],
    'Électricien': ['{l} Électricité', 'Élec Pro {c}', 'Volt & Co', 'Électricité {f}'],
    'Coiffeur': ['Salon {f}', 'L\'Atelier Coiffure', 'Hair Studio {c}', 'Ciseaux d\'Or', 'Coiffure {l}'],
    'Coach sportif': ['{f} Coaching', 'Move Fit', 'Studio Forme {c}', 'Body Lab'],
    'Avocat': ['Cabinet {l}', 'Maître {f} {l}', '{l} Avocats'],
    'Agence immobilière': ['{l} Immobilier', 'Immo {c}', 'L\'Agence du Centre', 'Clé d\'Or Immobilier'],
    'Garage auto': ['Garage {l}', 'Auto Services {c}', 'Garage du Centre', '{l} Automobiles'],
    'Photographe': ['{f} {l} Photographie', 'Studio {c}', 'Objectif {f}'],
    'Cabinet dentaire': ['Cabinet dentaire {l}', 'Centre dentaire {c}', 'Dr {l}, chirurgien-dentiste']
  };
  const FIRST = ['Marie', 'Nicolas', 'Camille', 'Antoine', 'Léa', 'Hugo', 'Sarah', 'Julien', 'Manon', 'Mehdi', 'Chloé', 'Pierre', 'Inès', 'Romain', 'Yasmine', 'Olivier', 'Karim', 'Sophie'];
  const LAST = ['Bernard', 'Moreau', 'Laurent', 'Fournier', 'Girard', 'Bonnet', 'Mercier', 'Faure', 'Blanc', 'Guérin', 'Mallet', 'Leroy', 'Colin', 'Vidal', 'Perrin', 'Roux', 'Haddad', 'Morel'];
  const STREETS = ['de la République', 'Victor Hugo', 'Pasteur', 'du Commerce', 'Jean Jaurès', 'de la Gare', 'Gambetta', 'du Marché'];
  // [code état, points, détail]
  const AUDIT = [
    ['none', 38, 'aucun site internet trouvé'],
    ['social', 32, 'seulement une page Facebook / fiche Google'],
    ['unranked', 28, 'site introuvable sur Google (au-delà de la page 3 pour « {a} {c} »)'],
    ['outdated', 26, 'design daté et non adapté au mobile'],
    ['slow', 20, 'site lent (> 6 s) et sans HTTPS'],
    ['ok', -25, 'site récent, bien référencé']
  ];
  const EXTRA = [
    ['bonne réputation : {r}★ sur {n} avis Google', 12],
    ['concurrents proches bien visibles sur Google', 10],
    ['commerce ouvert depuis moins de 2 ans', 8],
    ['beaucoup de recherches locales pour ce métier', 8],
    ['pas de prise de rendez-vous / réservation en ligne', 6]
  ];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => Math.floor(a + Math.random() * (b - a + 1));

  function scanArea(c) {
    const zone = [c.city, ...(c.radius > 5 ? CITIES[c.city].slice(0, c.radius >= 20 ? 5 : 2) : [])];
    const out = [], used = new Set();
    let guard = 0;
    while (out.length < c.count && guard++ < 2000) {
      const activity = pick(c.activities), city = pick(zone), f = pick(FIRST), l = pick(LAST);
      const org = pick(NAMES[activity]).replace('{f}', f).replace('{l}', l).replace('{c}', city);
      const key = org + city;
      if (used.has(key)) continue; used.add(key);
      out.push({ org, name: `${f} ${l}`, activity, city, address: `${rnd(1, 140)} rue ${pick(STREETS)}, ${city}` });
    }
    return out;
  }

  function auditWeb(p) {
    const [web, pts, detail] = pick(AUDIT);
    const rating = +(3.9 + Math.random() * 1).toFixed(1), reviewsCount = rnd(25, 480);
    const extras = [...EXTRA].sort(() => Math.random() - .5).slice(0, rnd(1, 2))
      .map(([t, x]) => [t.replace('{r}', String(rating).replace('.', ',')).replace('{n}', reviewsCount), x]);
    const slug = slugify(p.org).replace(/-/g, '');
    return {
      ...p, web, rating, reviewsCount, webUrl: ['none', 'social'].includes(web) ? '' : `www.${slug}.fr`,
      phone: `0${pick([4, 6, 7])} ${rnd(10, 99)} ${rnd(10, 99)} ${rnd(10, 99)} ${rnd(10, 99)}`,
      email: web === 'none' && Math.random() < .4 ? '' : `contact@${slug}.fr`,
      signals: [detail.replace('{a}', p.activity.toLowerCase()).replace('{c}', p.city), ...extras.map((e) => e[0])],
      score: Math.max(5, Math.min(98, 30 + pts + extras.reduce((a, e) => a + e[1], 0) + rnd(-5, 5)))
    };
  }

  function writeMessage(p, sender) {
    const first = p.name.split(' ')[0];
    return {
      subject: `${p.org} : j'ai préparé une maquette de votre futur site`,
      body:
`Bonjour ${first},

En cherchant « ${p.activity.toLowerCase()} ${p.city} » sur Google, je suis tombé sur ${p.org}. Petit constat : ${p.signals[0]}.

Aujourd'hui, la plupart des clients regardent internet avant de pousser la porte d'un commerce. J'ai donc pris l'initiative de vous préparer une maquette gratuite, à votre nom :
👉 [lien vers votre maquette]

Deux formules possibles : un abonnement mensuel tout compris (hébergement, mises à jour, référencement), ou un paiement unique et le site est à vous.

Je passe vous voir ou je vous appelle cette semaine ?

Bonne journée,
${sender}`,
      followups: [
        { day: 3, text: `Avez-vous pu regarder la maquette de ${p.org} ? Je peux changer les couleurs, les photos ou les textes en 5 minutes.` },
        { day: 7, text: `Dernier message : la maquette reste disponible 7 jours. Si le moment n'est pas idéal, dites-le-moi simplement.` }
      ]
    };
  }

  async function run(c, onLog) {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    onLog(`Zone : <b>${c.city}</b> + ${c.radius} km · ${c.activities.length === Agent.ALL.length ? 'tous les commerces' : c.activities.join(', ')}`);
    await wait(600);
    const found = scanArea(c);
    onLog(`${found.length} commerces recensés dans la zone`, true);
    await wait(600);
    onLog('Récupération des coordonnées (gérant, téléphone, e-mail, adresse)…');
    await wait(700);
    onLog('Audit web : présence d\'un site, position Google, design, mobile, vitesse…');
    const audited = found.map(auditWeb);
    await wait(900);
    const counts = Object.keys(WEB_STATES).map((k) => [k, audited.filter((p) => p.web === k).length]).filter(([, n]) => n);
    onLog(counts.map(([k, n]) => `${n} ${WEB_STATES[k].label.toLowerCase()}`).join(' · '), true);
    const kept = c.includeOk ? audited : audited.filter((p) => p.web !== 'ok');
    if (!c.includeOk) onLog(`${audited.length - kept.length} commerces déjà bien équipés écartés`, true);
    onLog('Génération des maquettes et des messages personnalisés…');
    await wait(800);
    const dupes = new Set(DB.prospects.map((p) => p.org + p.city).concat(DB.clients.map((k) => k.org + k.city)));
    const fresh = kept.filter((p) => !dupes.has(p.org + p.city));
    if (kept.length - fresh.length) onLog(`${kept.length - fresh.length} doublons ignorés (déjà en prospect ou client)`, true);
    onLog(`<b>${fresh.length} nouveaux prospects</b> ajoutés dans l'onglet Prospects`, true);
    return fresh.sort((a, b) => b.score - a.score).map((p) => ({
      ...p, id: uid('p'), stage: 'todo', message: writeMessage(p, c.sender), createdAt: day(0),
      style: pick(['Moderne', 'Élégant', 'Audacieux']), color: pick(['#2563eb', '#16a34a', '#db2777', '#ea580c', '#7c3aed', '#0891b2']),
      history: [{ t: `Trouvé par l'agent : ${p.signals[0]}`, d: day(0) }]
    }));
  }

  const ALL = Object.keys(NAMES);
  return { run, CITIES: Object.keys(CITIES), ALL };
})();
