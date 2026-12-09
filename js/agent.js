// Agent de prospection — moteur simulé (v1).
// Il cherche des entreprises locales dont la présence web est faible, les score,
// génère une maquette de site pour chacune et rédige le message d'approche.
// Pour la production : remplacer `search` par une vraie source (Google Places API, API SIRENE / Pappers)
// et `writeMessage` par un appel LLM côté serveur.

const Agent = (() => {
  const CITIES = ['Paris', 'Lyon', 'Marseille', 'Toulouse', 'Bordeaux', 'Lille', 'Nantes', 'Nice', 'Grenoble', 'Montpellier', 'Rennes', 'Strasbourg', 'Annecy', 'Clermont-Ferrand'];
  const NAMES = {
    'Restaurant': ['Le Bistrot de {c}', 'La Table d\'{f}', 'Chez {f}', 'L\'Atelier Gourmand', 'Le Petit Zinc'],
    'Boulangerie': ['Boulangerie {l}', 'Au Fournil de {f}', 'La Mie Dorée', 'Le Pain de {c}'],
    'Plombier': ['{l} Plomberie', 'SOS Plomberie {c}', 'Plomberie {f}', 'Aqua Services {c}'],
    'Électricien': ['{l} Électricité', 'Élec Pro {c}', 'Volt & Co', 'Électricité {f}'],
    'Coiffeur': ['Salon {f}', 'L\'Atelier Coiffure', 'Hair Studio {c}', 'Ciseaux d\'Or'],
    'Coach sportif': ['{f} Coaching', 'Move Fit {c}', 'Studio Forme {c}', 'Body Lab'],
    'Avocat': ['Cabinet {l}', 'Maître {f} {l}', '{l} Avocats', 'Cabinet {l} & Associés'],
    'Agence immobilière': ['{l} Immobilier', 'Immo {c}', 'L\'Agence du Centre', 'Clé d\'Or Immobilier'],
    'Garage auto': ['Garage {l}', 'Auto Services {c}', 'Garage du Centre', '{l} Automobiles'],
    'Photographe': ['{f} {l} Photographie', 'Studio {c}', 'Objectif {f}', 'Lumière & Image'],
    'Cabinet dentaire': ['Cabinet dentaire {l}', 'Centre dentaire {c}', 'Dr {l}, chirurgien-dentiste']
  };
  const FIRST = ['Marie', 'Nicolas', 'Camille', 'Antoine', 'Léa', 'Hugo', 'Sarah', 'Julien', 'Manon', 'Mehdi', 'Chloé', 'Pierre', 'Inès', 'Romain', 'Yasmine', 'Olivier'];
  const LAST = ['Bernard', 'Moreau', 'Laurent', 'Fournier', 'Girard', 'Bonnet', 'Mercier', 'Faure', 'Blanc', 'Guérin', 'Mallet', 'Leroy', 'Colin', 'Vidal', 'Perrin', 'Roux'];
  // Signal : [texte, points, état du site]
  const WEB = [
    ['aucun site internet', 35, 'Aucun'],
    ['seulement une page Facebook', 30, 'Facebook seul'],
    ['site non adapté au mobile', 25, 'Obsolète'],
    ['site lent (> 6 s) et sans HTTPS', 22, 'Obsolète'],
    ['site correct et récent', -20, 'Correct']
  ];
  const EXTRA = [
    ['excellente note Google ({r}★, {n} avis)', 15],
    ['beaucoup d\'avis mais peu visible sur Google', 12],
    ['établissement ouvert depuis moins de 2 ans', 10],
    ['recrute en ce moment', 6],
    ['concurrent direct avec un site moderne', 10]
  ];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => Math.floor(a + Math.random() * (b - a + 1));

  function search(c) {
    const out = [], used = new Set();
    let guard = 0;
    while (out.length < c.count && guard++ < 500) {
      const f = pick(FIRST), l = pick(LAST);
      const org = pick(NAMES[c.activity]).replace('{f}', f).replace('{l}', l).replace('{c}', c.city);
      if (used.has(org)) continue; used.add(org);
      const web = c.onlyNoSite ? pick(WEB.slice(0, 2)) : pick(WEB);
      const extras = [...EXTRA].sort(() => Math.random() - .5).slice(0, rnd(1, 2))
        .map(([t, p]) => [t.replace('{r}', (4 + Math.random() * .9).toFixed(1)).replace('{n}', rnd(40, 400)), p]);
      out.push({ org, name: `${f} ${l}`, activity: c.activity, city: c.city, web: web[2], signals: [web[0], ...extras.map((e) => e[0])], base: web[1] + extras.reduce((a, e) => a + e[1], 0) });
    }
    return out;
  }

  function enrich(p) {
    const slug = slugify(p.org).replace(/-/g, '');
    return { ...p, email: `contact@${slug}.fr`, phone: `0${rnd(1, 7)} ${rnd(10, 99)} ${rnd(10, 99)} ${rnd(10, 99)} ${rnd(10, 99)}`, address: `${rnd(1, 120)} rue ${pick(['de la République', 'Victor Hugo', 'Pasteur', 'du Commerce', 'Jean Jaurès'])}, ${p.city}` };
  }

  function writeMessage(p, c) {
    const first = p.name.split(' ')[0];
    const problem = p.signals[0];
    return {
      subject: `${p.org} : j'ai préparé une maquette de votre futur site`,
      body:
`Bonjour ${first},

En cherchant « ${p.activity.toLowerCase()} ${p.city} » sur Google, je suis tombé sur ${p.org}. Petit constat : ${problem}.

Aujourd'hui, 7 clients sur 10 regardent le site d'un commerce avant de l'appeler. J'ai donc pris l'initiative de vous préparer une maquette gratuite, à votre nom :
👉 [lien vers votre maquette]

${c.offer}. Si elle vous plaît, elle peut être en ligne cette semaine.

Je vous appelle jeudi pour en parler, ou répondez simplement à ce message.

Bonne journée,
${c.sender}`,
      followups: [
        { day: 3, text: `Avez-vous pu jeter un œil à la maquette de ${p.org} ? Je peux changer les couleurs ou les textes en 5 minutes.` },
        { day: 7, text: `Dernier message : la maquette reste disponible 7 jours. Après, je la libère pour un autre ${p.activity.toLowerCase()} de ${p.city}.` }
      ]
    };
  }

  async function run(c, onLog) {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    onLog(`Recherche : <b>${c.activity}</b> à <b>${c.city}</b>${c.onlyNoSite ? ' · sans site uniquement' : ''}`);
    await wait(600);
    const found = search(c).map(enrich);
    onLog(`${found.length} établissements trouvés et enrichis (téléphone, e-mail, adresse)`, true);
    await wait(700);
    onLog('Audit de la présence web de chaque établissement…');
    await wait(800);
    const noSite = found.filter((p) => p.web !== 'Correct').length;
    onLog(`${noSite} sans site ou avec un site obsolète`, true);
    found.forEach((p) => (p.score = Math.max(5, Math.min(98, 30 + p.base + rnd(-6, 6)))));
    onLog('Score d\'opportunité calculé', true);
    await wait(500);
    onLog('Génération d\'une maquette de site pour chaque prospect…');
    await wait(900);
    onLog(`${found.length} maquettes prêtes`, true);
    onLog('Rédaction des messages personnalisés…');
    found.forEach((p) => (p.message = writeMessage(p, c)));
    await wait(600);
    onLog('Terminé. Rien n\'est envoyé : à vous de valider.', true);
    return found.sort((a, b) => b.score - a.score)
      .map((p) => ({ ...p, id: uid('p'), status: 'À valider', createdAt: new Date().toISOString().slice(0, 10), style: pick(['Moderne', 'Élégant', 'Audacieux']), color: pick(['#2563eb', '#16a34a', '#db2777', '#ea580c', '#7c3aed', '#0891b2']) }));
  }

  return { run, CITIES };
})();
