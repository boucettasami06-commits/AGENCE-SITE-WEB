// Données de démonstration + persistance locale (localStorage)
const STORE_KEY = 'assemblia_v1';

const STAGES = [
  { id: 'new', label: 'Nouveau' },
  { id: 'contacted', label: 'Contacté' },
  { id: 'qualified', label: 'Qualifié' },
  { id: 'proposal', label: 'Proposition' },
  { id: 'won', label: 'Gagné' },
  { id: 'lost', label: 'Perdu' }
];

function seed() {
  const today = new Date();
  const d = (n) => new Date(today.getTime() + n * 864e5).toISOString().slice(0, 10);
  return {
    events: [
      { id: 'e1', name: 'Congrès national 2027', date: d(95), place: 'Lyon — Centre de Congrès', capacity: 800, registered: 512, price: 290, status: 'Inscriptions ouvertes' },
      { id: 'e2', name: 'Journée d\'étude régionale', date: d(30), place: 'Bordeaux', capacity: 150, registered: 131, price: 60, status: 'Inscriptions ouvertes' },
      { id: 'e3', name: 'Webinaire : nouvelles normes', date: d(12), place: 'En ligne', capacity: 500, registered: 341, price: 0, status: 'Inscriptions ouvertes' },
      { id: 'e4', name: 'Gala des Prix 2026', date: d(-20), place: 'Paris — Pavillon Dauphine', capacity: 300, registered: 300, price: 120, status: 'Terminé' }
    ],
    awards: [
      { id: 'a1', name: 'Prix de l\'Innovation 2027', deadline: d(40), stage: 'Candidatures ouvertes', apps: 48, jury: 6, reviewed: 0 },
      { id: 'a2', name: 'Prix Jeune Chercheur', deadline: d(15), stage: 'Évaluation du jury', apps: 73, jury: 9, reviewed: 41 },
      { id: 'a3', name: 'Trophée de l\'Engagement associatif', deadline: d(-5), stage: 'Délibération', apps: 29, jury: 5, reviewed: 29 }
    ],
    abstracts: [
      { id: 's1', title: 'Impact de l\'IA sur la pratique clinique', author: 'Dr. Claire Martin', track: 'Innovation', score: 4.6, status: 'Accepté' },
      { id: 's2', title: 'Retour d\'expérience : télésuivi en zone rurale', author: 'Julien Roche', track: 'Terrain', score: 4.1, status: 'Accepté' },
      { id: 's3', title: 'Formation continue : modèles hybrides', author: 'Sophie Lambert', track: 'Formation', score: 3.2, status: 'En relecture' },
      { id: 's4', title: 'Données de santé et RGPD : guide pratique', author: 'Maître A. Benali', track: 'Réglementation', score: null, status: 'Soumis' },
      { id: 's5', title: 'Mesurer l\'engagement des membres', author: 'Lucas Petit', track: 'Gouvernance', score: 2.4, status: 'Refusé' },
      { id: 's6', title: 'Éco-conception des congrès', author: 'Inès Garnier', track: 'Durabilité', score: null, status: 'Soumis' }
    ],
    contacts: [
      { id: 'c1', name: 'Claire Martin', org: 'CHU de Lyon', role: 'Cheffe de service', email: 'c.martin@exemple.fr', phone: '06 12 34 56 78', type: 'Membre', tags: ['Orateur', 'Lauréat 2025'], source: 'Import', activities: [{ t: 'Inscription au Congrès national 2027', d: '2026-11-20' }, { t: 'Résumé accepté : « Impact de l\'IA… »', d: '2026-11-02' }] },
      { id: 'c2', name: 'Thomas Durand', org: 'MedEquip SAS', role: 'Directeur marketing', email: 't.durand@exemple.fr', phone: '06 98 76 54 32', type: 'Sponsor', tags: ['Exposant'], source: 'Salon', activities: [{ t: 'Appel : intérêt pour un stand premium', d: '2026-11-28' }] },
      { id: 'c3', name: 'Sophie Lambert', org: 'Institut Formasanté', role: 'Responsable pédagogique', email: 's.lambert@exemple.fr', phone: '', type: 'Membre', tags: ['Orateur'], source: 'Site web', activities: [] },
      { id: 'c4', name: 'Karim Haddad', org: 'Groupe Clinéo', role: 'DRH', email: 'k.haddad@exemple.fr', phone: '07 11 22 33 44', type: 'Prospect', tags: [], source: 'Recommandation', activities: [{ t: 'E-mail envoyé : offre adhésion entreprise', d: '2026-12-01' }] },
      { id: 'c5', name: 'Émilie Rousseau', org: 'Fondation Avenir Santé', role: 'Présidente', email: 'e.rousseau@exemple.fr', phone: '', type: 'Partenaire', tags: ['Jury'], source: 'Réseau', activities: [] }
    ],
    deals: [
      { id: 'd1', title: 'Stand premium Congrès 2027', contactId: 'c2', value: 12000, stage: 'proposal' },
      { id: 'd2', title: 'Adhésion entreprise Clinéo', contactId: 'c4', value: 4500, stage: 'contacted' },
      { id: 'd3', title: 'Mécénat Prix Jeune Chercheur', contactId: 'c5', value: 8000, stage: 'qualified' },
      { id: 'd4', title: 'Pack formation 20 places', contactId: 'c3', value: 3600, stage: 'won' }
    ],
    prospects: [],
    agentRuns: 0
  };
}

let DB = (() => {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || seed(); } catch { return seed(); }
})();
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(DB)); }
function uid(p) { return p + Math.random().toString(36).slice(2, 9); }
