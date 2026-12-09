// Données de démonstration + persistance locale (localStorage)
const STORE_KEY = 'vitrio_v1';

const STAGES = [
  { id: 'new', label: 'Nouveau' },
  { id: 'contacted', label: 'Contacté' },
  { id: 'demo', label: 'Maquette envoyée' },
  { id: 'proposal', label: 'Devis' },
  { id: 'won', label: 'Gagné' },
  { id: 'lost', label: 'Perdu' }
];

function slugify(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

function seed() {
  const day = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  return {
    sites: [
      { id: 's1', name: 'Le Comptoir Lyonnais', activity: 'Restaurant', city: 'Lyon', phone: '04 78 00 00 00', email: 'contact@comptoir.fr', style: 'Élégant', color: '#b45309', sections: ['services', 'about', 'reviews', 'contact'], status: 'En ligne', visits: 1240, createdAt: day(30), contactId: 'c1' },
      { id: 's2', name: 'Plomberie Duval', activity: 'Plombier', city: 'Grenoble', phone: '06 11 22 33 44', email: '', style: 'Moderne', color: '#0284c7', sections: ['services', 'reviews', 'contact'], status: 'En ligne', visits: 860, createdAt: day(18), contactId: 'c2' },
      { id: 's3', name: 'Studio Lumière', activity: 'Photographe', city: 'Annecy', phone: '', email: 'hello@studiolumiere.fr', style: 'Audacieux', color: '#a855f7', sections: ['services', 'about', 'contact'], status: 'Brouillon', visits: 0, createdAt: day(3), contactId: 'c3' }
    ],
    contacts: [
      { id: 'c1', name: 'Julie Moreau', org: 'Le Comptoir Lyonnais', role: 'Gérante', email: 'j.moreau@exemple.fr', phone: '06 12 34 56 78', type: 'Client', tags: ['Abonnement Pro'], source: 'Recommandation', activities: [{ t: 'Site mis en ligne', d: day(28) }, { t: 'Paiement abonnement Pro reçu', d: day(28) }] },
      { id: 'c2', name: 'Marc Duval', org: 'Plomberie Duval', role: 'Artisan', email: 'm.duval@exemple.fr', phone: '06 11 22 33 44', type: 'Client', tags: ['Abonnement Essentiel'], source: 'Agent IA', activities: [{ t: 'Maquette envoyée par l\'agent', d: day(25) }, { t: 'Devis signé', d: day(19) }] },
      { id: 'c3', name: 'Lina Benali', org: 'Studio Lumière', role: 'Photographe', email: 'l.benali@exemple.fr', phone: '', type: 'Prospect', tags: ['Maquette'], source: 'Site web', activities: [{ t: 'Maquette générée', d: day(3) }] },
      { id: 'c4', name: 'Hugo Fabre', org: 'Garage Fabre Auto', role: 'Gérant', email: 'h.fabre@exemple.fr', phone: '07 44 55 66 77', type: 'Prospect', tags: [], source: 'Salon', activities: [{ t: 'Appel : intéressé, rappeler en janvier', d: day(6) }] }
    ],
    deals: [
      { id: 'd1', title: 'Site + abonnement Pro', contactId: 'c1', value: 1490, stage: 'won' },
      { id: 'd2', title: 'Site vitrine Essentiel', contactId: 'c2', value: 690, stage: 'won' },
      { id: 'd3', title: 'Site portfolio + SEO', contactId: 'c3', value: 1200, stage: 'demo' },
      { id: 'd4', title: 'Site + prise de RDV en ligne', contactId: 'c4', value: 1800, stage: 'contacted' }
    ],
    prospects: []
  };
}

let DB = (() => {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || seed(); } catch { return seed(); }
})();
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(DB)); }
function uid(p) { return p + Math.random().toString(36).slice(2, 9); }
