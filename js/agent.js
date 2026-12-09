// Agent de prospection — moteur simulé (v1).
// Le moteur génère des prospects fictifs pour la démonstration.
// Pour la production, remplacer `searchOrganizations` par une vraie source
// (API SIRENE / Pappers / LinkedIn Sales Navigator) et `writeMessage` par un appel LLM côté serveur.

const Agent = (() => {
  const SECTORS = {
    'Santé': { kinds: ['Clinique', 'Centre médical', 'Laboratoire', 'Cabinet', 'Groupe hospitalier'], suffix: ['Santé', 'Médical', 'Care', 'Vital'] },
    'Industrie': { kinds: ['Ateliers', 'Industries', 'Usinage', 'Composites'], suffix: ['Tech', 'Process', 'Métal', 'Systèmes'] },
    'Tech / SaaS': { kinds: ['', 'Studio', 'Labs'], suffix: ['Cloud', 'Data', 'Soft', 'IO', 'App'] },
    'Formation': { kinds: ['Institut', 'École', 'Académie', 'Centre de formation'], suffix: ['Pro', 'Compétences', 'Campus', 'Avenir'] },
    'BTP': { kinds: ['Bâtiment', 'Constructions', 'Rénovation'], suffix: ['Habitat', 'Bâti', 'Structures'] },
    'Associatif': { kinds: ['Fédération', 'Association', 'Union', 'Réseau'], suffix: ['Solidaire', 'Ensemble', 'Initiative', 'Horizon'] }
  };
  const ROOTS = ['Alpha', 'Rhône', 'Atlas', 'Lumière', 'Océan', 'Arverne', 'Cèdre', 'Nova', 'Vauban', 'Garonne', 'Iris', 'Mistral', 'Azur', 'Loire', 'Orion', 'Pyrène', 'Sequana', 'Helios'];
  const CITIES = {
    'Île-de-France': ['Paris', 'Boulogne', 'Versailles', 'Créteil', 'Saint-Denis'],
    'Auvergne-Rhône-Alpes': ['Lyon', 'Grenoble', 'Clermont-Ferrand', 'Annecy', 'Saint-Étienne'],
    'Nouvelle-Aquitaine': ['Bordeaux', 'Limoges', 'Pau', 'La Rochelle'],
    'Occitanie': ['Toulouse', 'Montpellier', 'Nîmes', 'Perpignan'],
    'Hauts-de-France': ['Lille', 'Amiens', 'Roubaix', 'Arras'],
    'PACA': ['Marseille', 'Nice', 'Aix-en-Provence', 'Toulon'],
    'Grand Est': ['Strasbourg', 'Metz', 'Nancy', 'Reims'],
    'Bretagne / Pays de la Loire': ['Rennes', 'Nantes', 'Brest', 'Angers']
  };
  const FIRST = ['Marie', 'Nicolas', 'Camille', 'Antoine', 'Léa', 'Hugo', 'Sarah', 'Julien', 'Manon', 'Mehdi', 'Chloé', 'Pierre', 'Inès', 'Romain', 'Yasmine', 'Olivier'];
  const LAST = ['Bernard', 'Moreau', 'Laurent', 'Fournier', 'Girard', 'Bonnet', 'Mercier', 'Faure', 'Blanc', 'Guerin', 'Mallet', 'Benali', 'Leroy', 'Colin', 'Vidal', 'Perrin'];
  const SIGNALS = [
    'a recruté 3 personnes ces 6 derniers mois',
    'a publié sur les sujets de votre prochain congrès',
    'a exposé dans un salon concurrent l\'an dernier',
    'vient d\'ouvrir un nouvel établissement',
    'a un dirigeant actif sur LinkedIn',
    'est déjà en lien avec deux de vos membres',
    'a levé des fonds récemment',
    'cherche à renforcer sa marque employeur'
  ];

  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  const SIZE_RANGES = { '1-10': [2, 10], '10-50': [10, 50], '50-250': [50, 250], '250+': [250, 2000] };

  function searchOrganizations(c) {
    const s = SECTORS[c.sector];
    const cities = CITIES[c.region];
    const used = new Set();
    const out = [];
    while (out.length < c.count) {
      const name = `${pick(s.kinds)} ${pick(ROOTS)} ${pick(s.suffix)}`.trim();
      if (used.has(name)) continue;
      used.add(name);
      const [lo, hi] = SIZE_RANGES[c.size];
      out.push({ org: name, city: pick(cities), employees: rnd(lo, hi), sector: c.sector });
    }
    return out;
  }

  function enrich(o, c) {
    const fn = pick(FIRST), ln = pick(LAST);
    const slug = o.org.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]+/g, '');
    const sig = [...SIGNALS].sort(() => Math.random() - .5).slice(0, rnd(1, 3));
    return { ...o, name: `${fn} ${ln}`, role: c.role, email: `${fn[0].toLowerCase()}.${ln.toLowerCase()}@${slug}.fr`, website: `www.${slug}.fr`, signals: sig };
  }

  function score(p) {
    let s = 40 + p.signals.length * 12 + rnd(-8, 14);
    s = Math.max(15, Math.min(98, s));
    return s;
  }

  function writeMessage(p, c, sender) {
    const hook = p.signals[0];
    const subject = `${p.org} × ${sender} — ${c.goal}`;
    const body =
`Bonjour ${p.name.split(' ')[0]},

J'ai vu que ${p.org} ${hook}. C'est ce qui m'a donné envie de vous écrire.

Chez ${sender}, nous réunissons plus de 1 200 professionnels du secteur ${p.sector.toLowerCase()}. ${c.pitch || 'Nous pensons que votre structure aurait toute sa place dans notre réseau.'}

Concrètement, nous vous proposons : ${c.goal.toLowerCase()}.

Auriez-vous 15 minutes la semaine prochaine pour en parler ?

Bien cordialement,
L'équipe ${sender}`;
    const followups = [
      { day: 3, text: `Petit rappel concernant mon message sur ${c.goal.toLowerCase()} : je vous envoie volontiers notre plaquette.` },
      { day: 8, text: `Dernier message de ma part : si le sujet n'est pas prioritaire, pouvez-vous me rediriger vers la bonne personne chez ${p.org} ?` }
    ];
    return { subject, body, followups };
  }

  // Exécution pas à pas, avec callback de log pour l'interface
  async function run(criteria, onLog) {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const sender = 'Assemblia';
    onLog(`Analyse de la cible : <b>${criteria.sector}</b> · <b>${criteria.region}</b> · ${criteria.size} salariés`);
    await wait(600);
    const orgs = searchOrganizations(criteria);
    onLog(`${orgs.length} organisations correspondantes trouvées`, true);
    await wait(700);
    onLog(`Recherche des décideurs (${criteria.role})…`);
    const enriched = orgs.map((o) => enrich(o, criteria));
    await wait(800);
    onLog(`Contacts enrichis : e-mail, site, signaux d'intérêt`, true);
    await wait(500);
    onLog('Calcul du score de pertinence…');
    enriched.forEach((p) => (p.score = score(p)));
    await wait(600);
    const hot = enriched.filter((p) => p.score >= 70).length;
    onLog(`${hot} prospects très pertinents (score ≥ 70)`, true);
    onLog('Rédaction des messages personnalisés…');
    enriched.forEach((p) => (p.message = writeMessage(p, criteria, sender)));
    await wait(800);
    onLog(`${enriched.length} séquences de 3 messages prêtes. En attente de votre validation.`, true);
    return enriched
      .sort((a, b) => b.score - a.score)
      .map((p) => ({ ...p, id: uid('p'), status: 'À valider', goal: criteria.goal, createdAt: new Date().toISOString().slice(0, 10) }));
  }

  return { run, SECTORS: Object.keys(SECTORS), REGIONS: Object.keys(CITIES) };
})();
