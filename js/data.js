// Données de démonstration + persistance locale (localStorage)
const STORE_KEY = 'vitrio_v3';

// Étapes de prospection (colonnes du pipeline)
const STAGES = [
  { id: 'todo', label: 'À contacter' },
  { id: 'contacted', label: 'Contacté' },
  { id: 'demo', label: 'Maquette envoyée' },
  { id: 'quote', label: 'Devis envoyé' },
  { id: 'lost', label: 'Perdu' }
];

// État du site actuel détecté par l'agent
const WEB_STATES = {
  none: { label: 'Aucun site', cls: 'bad' },
  social: { label: 'Facebook / Google seul', cls: 'bad' },
  unranked: { label: 'Site non référencé', cls: 'warn' },
  outdated: { label: 'Design obsolète', cls: 'warn' },
  slow: { label: 'Site lent / non sécurisé', cls: 'warn' },
  ok: { label: 'Site correct', cls: 'ok' }
};

// Étapes de mise en ligne d'un client : quand tout est fait, le client est « actif »
const LAUNCH_STEPS = [
  ['pay', 'Paiement validé'],
  ['domain', 'Nom de domaine réservé'],
  ['dns', 'DNS configurés'],
  ['ssl', 'Certificat SSL (HTTPS)'],
  ['deploy', 'Site déployé en ligne'],
  ['gbp', 'Site relié à la fiche Google Business'],
  ['gsc', 'Sitemap envoyé à Google Search Console'],
  ['index', 'Indexation Google demandée']
];
const ALL_STEPS = LAUNCH_STEPS.map((s) => s[0]);

function slugify(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

function seed() {
  return {
    offers: [
      { id: 'o1', name: 'Vitrine Essentiel', mode: 'abonnement', price: 39, period: 'mois', desc: 'Site vitrine, hébergement, nom de domaine, maintenance' },
      { id: 'o2', name: 'Vitrine Pro', mode: 'abonnement', price: 69, period: 'mois', desc: 'Essentiel + référencement local (Google), modifications illimitées' },
      { id: 'o3', name: 'Vitrine Pro annuel', mode: 'abonnement', price: 690, period: 'an', desc: 'Vitrine Pro payé à l\'année (2 mois offerts)' },
      { id: 'o4', name: 'Site clé en main', mode: 'unique', price: 990, period: '', desc: 'Création du site, paiement unique, le client devient propriétaire' },
      { id: 'o5', name: 'Site Premium', mode: 'unique', price: 1690, period: '', desc: 'Clé en main + rédaction, photos, référencement initial' }
    ],
    sites: [
      { id: 's1', name: 'Le Comptoir Lyonnais', activity: 'Restaurant', city: 'Lyon', phone: '04 78 00 00 00', email: 'contact@comptoir.fr', style: 'Élégant', color: '#b45309', sections: Generator.DEFAULT_SECTIONS, domain: 'lecomptoirlyonnais.fr', rating: 4.7, reviewsCount: 386, status: 'En ligne', visits: 1240, createdAt: day(-60), ownerType: 'client', ownerId: 'k1' },
      { id: 's2', name: 'Plomberie Duval', activity: 'Plombier', city: 'Villeurbanne', phone: '06 11 22 33 44', email: '', style: 'Moderne', color: '#0284c7', sections: Generator.DEFAULT_SECTIONS, domain: 'plomberie-duval.fr', rating: 4.9, reviewsCount: 112, status: 'En ligne', visits: 860, createdAt: day(-40), ownerType: 'client', ownerId: 'k2' },
      { id: 's3', name: 'Salon Camille', activity: 'Coiffeur', city: 'Lyon', phone: '04 72 11 22 33', email: '', style: 'Élégant', color: '#db2777', sections: Generator.DEFAULT_SECTIONS, domain: 'saloncamille-lyon.fr', status: 'Suspendu', visits: 310, createdAt: day(-120), ownerType: 'client', ownerId: 'k3' },
      { id: 's4', name: 'Boulangerie Faure', activity: 'Boulangerie', city: 'Lyon', phone: '04 78 99 88 77', email: '', style: 'Moderne', color: '#d97706', sections: Generator.DEFAULT_SECTIONS, domain: 'boulangeriefaure.fr', rating: 4.6, reviewsCount: 203, status: 'En ligne', visits: 540, createdAt: day(-25), ownerType: 'client', ownerId: 'k4' }
    ],
    clients: [
      { id: 'k1', domain: 'lecomptoirlyonnais.fr', steps: [...ALL_STEPS], launchedAt: day(-20), org: 'Le Comptoir Lyonnais', name: 'Julie Moreau', activity: 'Restaurant', city: 'Lyon', phone: '06 12 34 56 78', email: 'j.moreau@exemple.fr', offerId: 'o2', mode: 'abonnement', price: 69, period: 'mois', since: day(-60), nextDue: day(3), active: true, notif: true, paid: 0, history: [{ t: 'Devenu client — Vitrine Pro', d: day(-60) }] },
      { id: 'k2', domain: 'plomberie-duval.fr', steps: [...ALL_STEPS], launchedAt: day(-20), org: 'Plomberie Duval', name: 'Marc Duval', activity: 'Plombier', city: 'Villeurbanne', phone: '06 11 22 33 44', email: 'm.duval@exemple.fr', offerId: 'o4', mode: 'unique', price: 990, period: '', since: day(-40), nextDue: '', active: true, notif: false, paid: 990, history: [{ t: 'Devenu client — Site clé en main (990 €)', d: day(-40) }] },
      { id: 'k3', domain: 'saloncamille-lyon.fr', steps: [...ALL_STEPS], launchedAt: day(-20), org: 'Salon Camille', name: 'Camille Roux', activity: 'Coiffeur', city: 'Lyon', phone: '07 22 33 44 55', email: 'c.roux@exemple.fr', offerId: 'o1', mode: 'abonnement', price: 39, period: 'mois', since: day(-120), nextDue: day(-6), active: false, notif: true, paid: 0, history: [{ t: 'Paiement échoué — abonnement suspendu', d: day(-6) }, { t: 'Devenu client — Vitrine Essentiel', d: day(-120) }] },
      { id: 'k4', domain: 'boulangeriefaure.fr', steps: [...ALL_STEPS], launchedAt: day(-20), org: 'Boulangerie Faure', name: 'Pierre Faure', activity: 'Boulangerie', city: 'Lyon', phone: '06 98 76 54 32', email: 'p.faure@exemple.fr', offerId: 'o3', mode: 'abonnement', price: 690, period: 'an', since: day(-25), nextDue: day(340), active: true, notif: true, paid: 0, history: [{ t: 'Devenu client — Vitrine Pro annuel', d: day(-25) }] }
    ],
    prospects: [],
    runs: []
  };
}

let DB = (() => {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || seed(); } catch { return seed(); }
})();
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(DB)); }
function uid(p) { return p + Math.random().toString(36).slice(2, 9); }
