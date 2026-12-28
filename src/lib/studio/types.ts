/**
 * Studio de tournage : établissements fictifs, scripts, maquettes, tournages et épisodes.
 * Les noms de champs sont ceux des colonnes de la base (migration 0042) : une fiche se lit et s'écrit sans conversion.
 */
export type Table = "studio_places" | "studio_scripts" | "studio_mockups" | "studio_episodes" | "studio_scenes";
interface Row { id: string; created_at: string; updated_at: string }

export interface Place extends Row {
  name: string; trade: string; city: string; region: string; address: string; postal_code: string;
  manager_first: string; manager_last: string; manager_age: number | null; personality: string;
  description: string; since: string; staff: string; services: string; hours: string; phone: string; email: string;
  instagram: string; facebook: string; google: string; site_situation: string; booking_tool: string; status: string;
}
/** p : le prospecteur parle · c : le commerce répond · j : jeu ou action, jamais lu à voix haute. */
export interface Line { who: "p" | "c" | "j"; text: string; play?: string }
export interface Rebuttal { objection: string; reply: string }
export interface Script extends Row {
  place_id: string | null; parent_id: string | null; title: string; trade: string; category: string; kind: string; level: string; prospect_type: string;
  goal: string; outcome: string; main_objection: string; context: string; situation: string; difficulties: string; direction: string;
  duration_sec: number; lines: Line[]; objections: Rebuttal[]; status: string; publish_at: string | null; sort: number;
}
export interface Mockup extends Row { place_id: string; label: string; template: string; content: import("../types").SiteContent }
export interface Episode extends Row {
  number: number; title: string; summary: string; learning: string; place_id: string | null; script_id: string | null; mockup_id: string | null;
  status: string; publish_day: string | null; videos: { label: string; url: string }[]; notes: string;
}
export interface Scene extends Row {
  title: string; kind: string; place_id: string | null; script_id: string | null; episode_id: string | null; caller: string; actor: string; day: string | null;
  duration_min: number | null; outcome: string | null; status: string; notes: string; raw_url: string; edit_url: string; edit_notes: string; real_call: boolean; consent_note: string;
}
export interface Rows { studio_places: Place; studio_scripts: Script; studio_mockups: Mockup; studio_episodes: Episode; studio_scenes: Scene }

type Options = readonly (readonly [string, string])[];
export const OUTCOMES: Options = [["refus", "Refus"], ["non_abouti", "Appel non abouti"], ["rappel", "Rappel fixé"], ["rdv", "Rendez-vous obtenu"], ["accepte", "Accord rapide"]];
export const SCRIPT_STATUS: Options = [["brouillon", "Brouillon"], ["preparation", "En préparation"], ["publie", "Publié"], ["archive", "Archivé"]];
export const LEVELS: Options = [["facile", "Facile"], ["moyen", "Moyen"], ["difficile", "Difficile"]];
export const KINDS: Options = [["appel", "Appel"], ["presentation", "Présentation de maquette"]];
export const SITE_SITUATIONS: Options = [["absent", "Pas de site"], ["ancien", "Site ancien"], ["insuffisant", "Site insuffisant"]];
export const SCENE_STATUS: Options = [["a_preparer", "À préparer"], ["pret", "Prêt à tourner"], ["appel_realise", "Appel réalisé"], ["refus", "Refus"], ["rdv", "Rendez-vous obtenu"], ["maquette_a_preparer", "Maquette à préparer"], ["maquette_prete", "Maquette prête"], ["presentation_realisee", "Présentation réalisée"], ["montage", "Montage vidéo en cours"], ["publie", "Publié"]];
export const EPISODE_STATUS: Options = [["a_preparer", "À préparer"], ["pret", "Prêt à tourner"], ["tournage", "En tournage"], ["montage", "En montage"], ["programme", "Programmé"], ["publie", "Publié"]];
export const labelOf = (o: Options, v: string | null | undefined) => o.find(([k]) => k === v)?.[1] ?? "";

/** Métiers de la bibliothèque, avec le modèle de site proposé pour leur maquette (null : aucun modèle dédié pour l'instant). */
export const TRADES: { name: string; model: string | null }[] = [
  ["Barbier", "barbier"], ["Restaurant", "bistrot"], ["Institut de beauté", "institut-de-beaute"], ["Menuiserie artisanale", "menuisier"], ["Coiffeur", "salon-de-coiffure"], ["Immobilier", "agence-immobiliere"],
  ["Fleuriste", "fleuriste"], ["Pizzeria", "pizzeria"], ["Boulangerie-pâtisserie", "boulangerie"], ["Garage automobile", "garage"], ["Plombier", "plombier"], ["Électricien", "electricien"],
  ["Paysagiste", "paysagiste"], ["Photographe", "photographe"], ["Hôtel indépendant", "hotel"], ["Chambres d'hôtes", "chambre-d-hotes"], ["Vigneron", "domaine-viticole"], ["Entreprise de nettoyage", null],
  ["Décorateur d'intérieur", "architecte-d-interieur"], ["Entreprise de rénovation", "renovation"], ["Coach sportif", "coach-sportif"], ["Massage et bien-être", "massage"], ["Tatoueur", null], ["Esthéticienne indépendante", "onglerie"],
  ["Peintre en bâtiment", "peintre"], ["Traiteur", "traiteur"], ["Organisateur d'événements", "wedding-planner"], ["Restaurant gastronomique", "restaurant-gastronomique"], ["Professionnel automobile spécialisé", "detailing"], ["Couvreur-zingueur", null],
].map(([name, model]) => ({ name: name as string, model }));

/* ---------- Formulaires : un champ décrit une fois, affiché par l'écran et contrôlé par le serveur ---------- */
export interface Field {
  key: string; label: string; type: "text" | "area" | "int" | "select" | "date" | "datetime" | "bool" | "ref" | "url"; group: string;
  required?: boolean; max?: number; min?: number; options?: Options; ref?: Table; hint?: string; list?: string[]; wide?: boolean;
}
const f = (group: string, key: string, label: string, type: Field["type"] = "text", x: Partial<Field> = {}): Field => ({ key, label, type, group, ...x });
const trades = TRADES.map((t) => t.name);

export const FIELDS: Record<Exclude<Table, "studio_mockups">, Field[]> = {
  studio_places: [
    f("Établissement", "name", "Nom", "text", { required: true, max: 120 }), f("Établissement", "trade", "Métier", "text", { list: trades }), f("Établissement", "city", "Ville"), f("Établissement", "region", "Région"),
    f("Établissement", "address", "Adresse fictive"), f("Établissement", "postal_code", "Code postal", "text", { max: 10 }), f("Établissement", "since", "Ancienneté fictive"), f("Établissement", "staff", "Nombre d'employés"),
    f("Établissement", "description", "Présentation de l'établissement", "area", { hint: "Reprise sur la maquette : écrivez-la comme sur un vrai site. Les notes internes vont dans le script." }),
    f("Personnage", "manager_first", "Prénom du gérant"), f("Personnage", "manager_last", "Nom du gérant"), f("Personnage", "manager_age", "Âge (facultatif)", "int", { min: 18, max: 99 }), f("Personnage", "personality", "Caractère et façon de parler", "area"),
    f("Contenu du site", "services", "Prestations et tarifs fictifs", "area", { hint: "Une par ligne : Prestation | prix" }), f("Contenu du site", "hours", "Horaires fictifs", "area", { hint: "Une ligne par jour : Mardi : 9:00-12:00, 14:00-19:00. Écrivez « fermé » pour un jour de fermeture." }),
    f("Contenu du site", "phone", "Téléphone de démonstration", "text", { hint: "Numéros réservés à la fiction uniquement : 01 99 00, 02 61 91, 03 53 01, 04 65 71, 05 36 49 ou 06 39 98. En Suisse : +41 00…" }), f("Contenu du site", "email", "E-mail de démonstration", "text", { hint: "Adresse terminée par .example" }),
    f("Présence en ligne fictive", "instagram", "Instagram"), f("Présence en ligne fictive", "facebook", "Facebook"), f("Présence en ligne fictive", "google", "Google"), f("Présence en ligne fictive", "site_situation", "Site internet", "select", { options: SITE_SITUATIONS }), f("Présence en ligne fictive", "booking_tool", "Outil de réservation", "text", { list: ["Planity", "Salonkee", "TheFork", "Aucun"] }),
  ],
  studio_scripts: [
    f("Script", "title", "Titre", "text", { required: true, max: 160 }), f("Script", "place_id", "Établissement", "ref", { ref: "studio_places" }), f("Script", "kind", "Type", "select", { options: KINDS }), f("Script", "trade", "Métier", "text", { list: trades }),
    f("Script", "category", "Catégorie"), f("Script", "level", "Difficulté", "select", { options: LEVELS }), f("Script", "prospect_type", "Type de prospect"), f("Script", "goal", "Objectif de l'appel"), f("Script", "outcome", "Résultat prévu", "select", { options: OUTCOMES }),
    f("Script", "main_objection", "Objection principale"), f("Script", "duration_sec", "Durée (secondes)", "int", { min: 10, max: 3600 }), f("Script", "parent_id", "Variante de", "ref", { ref: "studio_scripts" }),
    f("Publication", "status", "Statut", "select", { options: SCRIPT_STATUS }), f("Publication", "publish_at", "Visible à partir de", "datetime", { hint: "Avec le statut « Publié ». Vide : tout de suite." }), f("Publication", "sort", "Ordre d'affichage", "int", { min: 0, max: 9999 }),
    f("Interne", "context", "Contexte de l'appel", "area"), f("Interne", "situation", "Situation actuelle du prospect", "area"), f("Interne", "difficulties", "Difficultés de l'établissement", "area"), f("Interne", "direction", "Indications de jeu, d'intonation et de rythme", "area"),
  ],
  studio_episodes: [
    f("Épisode", "number", "Numéro", "int", { required: true, min: 1, max: 9999 }), f("Épisode", "title", "Titre", "text", { required: true, max: 160 }), f("Épisode", "status", "Statut", "select", { options: EPISODE_STATUS }), f("Épisode", "publish_day", "Date de publication", "date"),
    f("Épisode", "place_id", "Établissement", "ref", { ref: "studio_places" }), f("Épisode", "script_id", "Script", "ref", { ref: "studio_scripts" }), f("Épisode", "mockup_id", "Maquette", "ref", { ref: "studio_mockups" }),
    f("Récit", "summary", "Ce qui se passe", "area"), f("Récit", "learning", "Ce que Sami apprend", "area"), f("Récit", "notes", "Notes", "area"),
  ],
  studio_scenes: [
    f("Scène", "title", "Titre", "text", { required: true, max: 160 }), f("Scène", "kind", "Type", "select", { options: [["appel", "Appel"], ["presentation", "Présentation de maquette"], ["autre", "Autre scène"]] }), f("Scène", "status", "Statut", "select", { options: SCENE_STATUS }), f("Scène", "outcome", "Résultat scénarisé", "select", { options: [["", "Non défini"], ...OUTCOMES] }),
    f("Scène", "place_id", "Établissement", "ref", { ref: "studio_places" }), f("Scène", "script_id", "Script", "ref", { ref: "studio_scripts" }), f("Scène", "episode_id", "Épisode", "ref", { ref: "studio_episodes" }),
    f("Tournage", "caller", "Joue le prospecteur"), f("Tournage", "actor", "Joue le prospect"), f("Tournage", "day", "Date prévue", "date"), f("Tournage", "duration_min", "Durée estimée (minutes)", "int", { min: 1, max: 600 }), f("Tournage", "notes", "Notes de tournage", "area"),
    f("Vidéo", "raw_url", "Lien de la vidéo brute", "url"), f("Vidéo", "edit_url", "Lien du montage", "url"), f("Vidéo", "edit_notes", "Notes de montage", "area"),
    f("Consentement", "real_call", "C'est un appel réel enregistré", "bool", { hint: "Une scène jouée n'est pas concernée." }), f("Consentement", "consent_note", "Accord de la personne", "area", { hint: "Qui a donné son accord, quand, et pour quelle diffusion. Obligatoire avant d'ajouter une vidéo d'appel réel." }),
  ],
};

/** Numéros réservés à la fiction par l'Arcep, ou numéro suisse impossible (+41 00). */
export const fictionPhone = (v: string) => {
  const d = v.replace(/[^\d+]/g, "").replace(/^(\+33|0033)/, "0");
  return !d || /^(019900|026191|035301|046571|053649|063998)\d{4}$/.test(d) || /^(\+41|0041)00\d{0,9}$/.test(d);
};
export const fictionEmail = (v: string) => !v || /^[^\s@]+@[^\s@]+\.example$/i.test(v);
