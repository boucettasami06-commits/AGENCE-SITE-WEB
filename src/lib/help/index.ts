import { APPELS, CALENDRIER, EXPLORATEUR, PROSPECTS } from "./prospection";
import { COMPTE, DECOUVRIR, DONNEES } from "./demarrer";
import { CONSEILS, DEPANNAGE } from "./conseils";
import { DOMAINES, SITES } from "./sites";
import { ABONNEMENT, PARRAINAGE } from "./tarifs";
import { CLIENTS, DEVIS, EQUIPE, OBJECTIFS } from "./vente";
import type { HelpCategory, HelpItem } from "./types";

export type { HelpCategory, HelpItem } from "./types";

/** Rubriques, dans l'ordre d'affichage. */
export const HELP_CATEGORIES: HelpCategory[] = [
  { id: "decouvrir", label: "Bien démarrer", about: "Ce que fait Websolt, la démo gratuite, les premiers pas", icon: "🚀" },
  { id: "compte", label: "Compte et connexion", about: "Inscription, mot de passe, export, suppression", icon: "🔑" },
  { id: "explorateur", label: "Explorateur", about: "Chercher des commerces, filtres, import, veilles", icon: "🔎" },
  { id: "prospects", label: "Prospects", about: "Étapes, notes, fiches, tri et suivi", icon: "📋" },
  { id: "sites", label: "Création de sites", about: "Modèles, éditeur, photos, publication", icon: "🎨" },
  { id: "domaine", label: "Mise en ligne et domaine", about: "DNS, https, Google, formulaires", icon: "🌐" },
  { id: "appels", label: "Appels et messages", about: "Scripts, résultats d'appel, envoi du lien", icon: "📞" },
  { id: "calendrier", label: "Calendrier et rappels", about: "Rendez-vous, tâches, notifications", icon: "📅" },
  { id: "devis", label: "Devis et factures", about: "Création, envoi, accord, TVA, PDF", icon: "🧾" },
  { id: "clients", label: "Clients", about: "Client signé, site actif, modifications", icon: "🤝" },
  { id: "equipe", label: "Équipe", about: "Invitations, droits, commissions, automatisations", icon: "👥" },
  { id: "objectifs", label: "Objectifs et chiffres", about: "Plan d'action, chiffre d'affaires, statistiques", icon: "🎯" },
  { id: "abonnement", label: "Abonnement et crédits", about: "Offres, jetons, packs, paiement, résiliation", icon: "💳" },
  { id: "parrainage", label: "Parrainage", about: "Lien, récompenses, suivi", icon: "🎁" },
  { id: "securite", label: "Données et sécurité", about: "Confidentialité, cookies, droit de prospecter", icon: "🔒" },
  { id: "conseils", label: "Conseils pour vendre", about: "Premier client, prix, objections, livraison", icon: "💡" },
  { id: "depannage", label: "Dépannage général", about: "Page blanche, lenteur, erreurs, demander de l'aide", icon: "🛠️" },
];

export const HELP_ITEMS: HelpItem[] = [
  ...DECOUVRIR, ...COMPTE, ...EXPLORATEUR, ...PROSPECTS, ...SITES, ...DOMAINES, ...APPELS, ...CALENDRIER, ...DEVIS,
  ...CLIENTS, ...EQUIPE, ...OBJECTIFS, ...ABONNEMENT, ...PARRAINAGE, ...DONNEES, ...CONSEILS, ...DEPANNAGE,
];

export const helpItem = (id: string) => HELP_ITEMS.find((x) => x.id === id) ?? null;
export const helpLabel = (category: string) => HELP_CATEGORIES.find((c) => c.id === category)?.label ?? "";

/** Questions mises en avant à l'ouverture du centre d'aide. */
export const POPULAR = ["premiers-pas", "prix", "jetons-credits", "creer-site", "publier", "importer", "connecter-domaine", "creer-devis"];
export const COMMON_PROBLEMS = ["connexion-impossible", "aucun-resultat", "site-floute", "modifs-invisibles", "domaine-bloque", "photo-refusee", "prospect-introuvable", "paye-pas-actif", "pages-floutees", "page-ne-charge-pas"];

/** Questions proposées selon la page ouverte dans l'application (la première adresse qui correspond l'emporte). */
const BY_PAGE: [string, string[]][] = [
  ["/app/explorer", ["chercher-commerces", "aucun-resultat", "importer", "statut-site", "numero-manquant"]],
  ["/app/prospects/", ["creer-site", "prochaine-etape", "message-prospection", "infos-fausses", "connecter-domaine"]],
  ["/app/prospects", ["prospect-introuvable", "statuts", "ajouter-main", "filtrer-trier", "renommer-etapes"]],
  ["/app/suivi", ["statuts", "prochaine-etape", "prospect-introuvable"]],
  ["/app/carte", ["carte-prospects", "carte-vide"]],
  ["/app/modeles", ["trois-styles", "un-jeton-site", "metiers-disponibles", "lire-site-existant", "generation-echoue"]],
  ["/app/sites/", ["modifier-site", "ajouter-photos", "photo-refusee", "publier", "modifs-invisibles"]],
  ["/app/sites", ["publier", "lien-ouvert", "site-floute", "depublier", "demo-expire"]],
  ["/app/appels", ["session-appels", "bouton-appeler", "resultats-appel", "scripts"]],
  ["/app/communications", ["communications", "connecter-gmail", "message-prospection"]],
  ["/app/scripts", ["scripts", "objection-instagram", "objection-prix"]],
  ["/app/documents", ["creer-devis", "infos-manquantes", "facture", "modifier-document", "pdf"]],
  ["/app/clients", ["mettre-en-ligne", "client-pas-actif", "connecter-domaine", "site-client-modifier", "annuler-client"]],
  ["/app/equipe", ["creer-equipe", "invitation-refusee", "membre-perdu", "qui-voit-quoi", "retirer-membre"]],
  ["/app/commissions", ["commissions", "ca-pas-a-jour"]],
  ["/app/automatisations", ["automatisations", "automatisation-rien"]],
  ["/app/calendrier", ["creer-evenement", "rappels", "google-agenda", "repetition", "conflit-horaire"]],
  ["/app/aujourdhui", ["aujourdhui", "veille", "rappels", "session-appels"]],
  ["/app/tableau", ["stats-fausses", "ca-pas-a-jour", "taux-contact"]],
  ["/app/objectifs", ["fixer-objectif", "calcul-plan", "ca-pas-a-jour"]],
  ["/app/parrainage", ["parrainage-principe", "parrainage-gain", "parrainage-absent"]],
  ["/app/credits", ["jetons-credits", "packs", "report", "solde-incorrect", "solde-vide"]],
  ["/app/abonnement", ["choisir-offre", "prix", "changer-offre", "resilier", "paye-pas-actif"]],
  ["/app/entreprise", ["changer-mot-de-passe", "infos-manquantes", "exporter-donnees", "supprimer-compte"]],
];
export const helpForPage = (path: string): HelpItem[] =>
  (BY_PAGE.find(([p]) => path.startsWith(p))?.[1] ?? ["premiers-pas", "chercher-commerces", "creer-site", "jetons-credits", "page-ne-charge-pas"]).map(helpItem).filter((x): x is HelpItem => x !== null);

/** Texte simple d'une réponse, sans la mise en forme (données structurées, recherche). */
export const plain = (a: string) =>
  a.replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/^(?:- |! |\d+\. )/gm, "").replace(/\n+/g, " ").trim();
