/**
 * Qualification commerciale d'un établissement : type d'entreprise, accessibilité du décideur,
 * score et priorité, constats « Pourquoi contacter » et suggestion d'approche.
 * Tout est déduit de faits relevés (sources publiques et site de l'entreprise) : aucun constat n'est inventé,
 * et ce qui n'est pas sûr est signalé comme tel. Règles déterministes, sans appel à un modèle d'IA.
 */
import { isBooking } from "../platforms";
import { activityGroup } from "../activity-groups";
import type { Presence } from "../types";
import { findBrand } from "./brands";

export type OrgKind = "independant" | "local" | "franchise" | "succursale" | "groupe_national" | "international";
export type Reliability = "confirmé" | "probable" | "à vérifier";

export const ORG_LABEL: Record<OrgKind, string> = {
  independant: "Commerce indépendant",
  local: "Entreprise locale indépendante",
  franchise: "Franchise",
  succursale: "Succursale d'une enseigne",
  groupe_national: "Groupe national",
  international: "Grande enseigne internationale",
};

export interface OrgVerdict {
  kind: OrgKind;
  label: string;
  brand: string | null;
  decision: "local" | "siege" | "a_verifier";
  decisionLabel: string;
  evidence: string[];
  reliability: Reliability;
}

export interface QualifyInput {
  name: string;
  activity: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  presence: Presence;
  /** Un modèle de site Websolt existe pour ce métier. */
  hasModel?: boolean;
  /** Commerce fictif de démonstration : son site n'est pas recherché. */
  fictitious?: boolean;
}

/**
 * Titre de l'absence de site. Sans la fiche Google, la recherche ne porte que sur les données ouvertes et les adresses
 * formées à partir du nom du commerce : on le dit, plutôt que d'affirmer qu'il n'a aucun site.
 */
const noSiteTitle = (pr: Presence) => (pr.siteCheck?.maybe ? "Site possible, à confirmer" : pr.siteCheck?.manual ? "Pas de site internet (indiqué par vous)" : pr.siteCheck?.google ? "Aucun site internet trouvé" : "Aucun site trouvé à son nom");

/** Aucun site connu et aucune recherche faite : l'absence de site n'est pas encore établie. */
const siteUnchecked = (p: QualifyInput) => !p.website && !p.fictitious && !p.presence.siteCheck;

const DECISION: Record<OrgVerdict["decision"], string> = {
  local: "Décideur probablement sur place",
  siege: "Décision centralisée au siège",
  a_verifier: "Autonomie locale à vérifier",
};

export function classifyOrg(p: Pick<QualifyInput, "name" | "presence">): OrgVerdict {
  const o = p.presence.org;
  const m = findBrand(o?.brand, p.name, o?.legalName);
  const brand = m?.brand.name ?? o?.brand ?? null;
  const est = o?.establishments;
  const big = o?.category === "GE" || o?.category === "ETI";
  const evidence: string[] = [];
  const v = (kind: OrgKind, decision: OrgVerdict["decision"], reliability: Reliability): OrgVerdict => ({
    kind,
    label: ORG_LABEL[kind],
    brand,
    decision,
    decisionLabel: DECISION[decision],
    evidence,
    reliability,
  });
  const registry = est != null ? `Registre SIRENE : ${est} établissement${est > 1 ? "s" : ""} ouvert${est > 1 ? "s" : ""}${o?.legalName ? ` pour l'entreprise ${o.legalName}` : ""}${o?.category ? ` (catégorie ${o.category})` : ""}.` : null;

  // Une « marque » saisie dans OpenStreetMap sans référence Wikidata ni enseigne connue, sur une petite entreprise :
  // c'est en général le nom du commerce lui-même, pas un réseau.
  if (brand && !m && !o?.brandWikidata && est != null && est < 10 && !big) {
    evidence.push(`OpenStreetMap indique la marque « ${o?.brand} », sans réseau connu.`);
    if (registry) evidence.push(registry);
    return est >= 2 ? { ...v("local", "local", "confirmé"), brand: null } : { ...v("independant", "local", "confirmé"), brand: null };
  }
  if (brand) {
    if (o?.brandWikidata) evidence.push(`OpenStreetMap rattache l'établissement à la marque « ${o.brand ?? brand} » (référence Wikidata ${o.brandWikidata}).`);
    else if (o?.brand) evidence.push(`OpenStreetMap indique la marque « ${o.brand} ».`);
    else if (m) evidence.push(`Nom ${m.exact ? "identique à" : "commençant par"} l'enseigne « ${m.brand.name} », présente dans la liste Websolt des réseaux nationaux et internationaux.`);
    const sure: Reliability = o?.brandWikidata || o?.brand || m?.exact ? "confirmé" : "probable";
    if (registry) evidence.push(registry);
    if (est != null && (est >= 10 || big)) return v("succursale", "siege", sure);
    if (est != null) {
      evidence.push("Une petite société exploite l'établissement sous l'enseigne : c'est probablement un franchisé. Dans ces réseaux, le site internet est en général fourni par l'enseigne.");
      return v("franchise", "a_verifier", sure === "confirmé" ? "probable" : "à vérifier");
    }
    if (m?.brand.franchise) {
      evidence.push("Ce réseau fonctionne surtout en franchise ; le site internet y est en général fourni par l'enseigne.");
      return v("franchise", "a_verifier", sure === "confirmé" ? "probable" : "à vérifier");
    }
    if (m) return v(m.brand.scope === "international" ? "international" : "groupe_national", "siege", sure);
    return v("franchise", "a_verifier", "à vérifier");
  }
  if (est != null) {
    if (registry) evidence.push(registry);
    if (est >= 10 || big) return v("groupe_national", "siege", "confirmé");
    if (est >= 2) return v("local", "local", "confirmé");
    evidence.push("Aucune enseigne de réseau reconnue.");
    return v("independant", "local", "confirmé");
  }
  evidence.push("Aucune enseigne de réseau reconnue ni marque déclarée dans les sources consultées.");
  return v("independant", "local", "probable");
}

export interface Factor {
  label: string;
  detail: string;
  points: number;
}

export interface Qualification {
  score: number;
  level: "elevee" | "moyenne" | "faible";
  levelLabel: string;
  org: OrgVerdict;
  factors: Factor[];
}

export const LEVEL_LABEL = { elevee: "Priorité élevée", moyenne: "Priorité moyenne", faible: "Priorité faible" } as const;

const SOCIAL_NAMES = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", linkedin: "LinkedIn" } as const;
const socialsOf = (pr: Presence) => (Object.keys(SOCIAL_NAMES) as (keyof typeof SOCIAL_NAMES)[]).filter((k) => pr[k]).map((k) => SOCIAL_NAMES[k]);

export function qualify(p: QualifyInput): Qualification {
  const org = classifyOrg(p);
  const pr = p.presence;
  const email = p.email || pr.email;
  const socials = socialsOf(pr);
  const factors: Factor[] = [];
  const add = (label: string, detail: string, points: number) => factors.push({ label, detail, points });

  if (org.decision === "local") add(org.label, DECISION.local, 25);
  else if (org.decision === "a_verifier") add(org.label, DECISION.a_verifier, 5);
  else add(org.label, DECISION.siege, -25);

  const siteStatus = p.website ? pr.siteStatus : "aucun";
  const network = Boolean(org.brand);
  if (!p.website && network) add("Site fourni par l'enseigne (probable)", `Les établissements ${org.brand} sont en général présentés sur le site du réseau.`, 3);
  else if (siteUnchecked(p)) add("Site internet pas encore vérifié", "Absent d'OpenStreetMap et du registre ; la recherche de son site n'a pas encore été faite.", 10);
  else if (!p.website && pr.siteCheck?.maybe) add(noSiteTitle(pr), "Un site au nom proche existe dans sa ville, sans son numéro ni son adresse : ouvrez-le et dites si c'est le sien.", 12);
  else if (!p.website) add(noSiteTitle(pr), pr.siteCheck ? (pr.siteCheck.manual ? `Indiqué par vous le ${fmtDate(pr.siteCheck.at)}.` : `Recherché le ${fmtDate(pr.siteCheck.at)} : aucun site ne mentionne son numéro ou son adresse.`) : "Aucun site dans les sources consultées.", 30);
  else if (pr.siteReach === "introuvable") add("Adresse de site hors service", "L'adresse enregistrée ne mène à aucun site (nom de domaine introuvable) et aucun autre site à son nom n'a été retrouvé.", 24);
  else if (pr.siteReach === "injoignable") add("Site qui ne répond pas", "Aucune réponse malgré deux essais : site en panne ou très lent. Ouvrez-le pour confirmer avant d'en parler.", 14);
  else if (pr.siteReach === "protege") add("Site existant, non analysé", "Il refuse la lecture automatique : son état n'a pas pu être jugé. Ouvrez-le pour vous faire une idée.", 4);
  else if (siteStatus === "faible") add("Site à améliorer", pr.siteIssues?.length ? pr.siteIssues.join(" · ") : "Points faibles relevés sur la page d'accueil.", 18);
  else if (siteStatus === "correct") add("Site existant", "Aucun défaut relevé sur la page d'accueil.", 0);
  else add("Site existant, non analysé", "Analysez son site pour mesurer l'opportunité.", 8);

  if (!network && !p.website && socials.length) add("Présent uniquement sur les réseaux", socials.join(", "), 8);
  else if (!network && !p.website && !socials.length) add("Présence numérique faible", "Ni site ni réseau social trouvé.", 5);

  if (p.phone) add("Joignable par téléphone", p.phone, 15);
  if (email) add("Adresse e-mail publique", email, 5);
  if (!p.phone && !email) add("Difficile à contacter", "Aucun téléphone ni e-mail connu.", -15);

  if (p.hasModel) add("Modèle Websolt disponible", "Une démo à son nom peut être prête avant l'appel.", 7);

  const score = Math.max(0, Math.min(100, 20 + factors.reduce((n, f) => n + f.points, 0)));
  const contactable = Boolean(p.phone || email);
  const level: Qualification["level"] =
    org.decision === "siege" || !contactable || siteStatus === "correct"
      ? "faible"
      : org.decision === "local" && !p.website && !siteUnchecked(p)
        ? "elevee"
        : "moyenne";
  return { score, level, levelLabel: LEVEL_LABEL[level], org, factors };
}

export interface Opportunity {
  title: string;
  evidence: string[];
}

const fmtDate = (iso?: string) => {
  const d = iso ? new Date(iso) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }) : null;
};

/** Constats « Pourquoi contacter cette entreprise ? », chacun avec ce qui le justifie. */
export function opportunities(p: QualifyInput, q?: Qualification): Opportunity[] {
  const pr = p.presence;
  const out: Opportunity[] = [];
  // Établissement d'un réseau : son site dépend de l'enseigne, pas de constat sur l'absence de site.
  if ((q ?? qualify(p)).org.brand) return out;
  const socials = socialsOf(pr);
  const group = activityGroup(p.activity).id;
  if (siteUnchecked(p)) {
    out.push({ title: "Site internet à vérifier", evidence: ["Aucun site dans OpenStreetMap ni dans le registre des entreprises.", "La recherche de son site est en cours ou n'a pas encore été faite."] });
  } else if (!p.website) {
    out.push({
      title: noSiteTitle(pr),
      evidence: pr.siteCheck?.manual
        ? [`Vous avez indiqué le ${fmtDate(pr.siteCheck.at)} que ce commerce n'a pas de site.`]
        : [
            pr.siteCheck
              ? `Recherche du ${fmtDate(pr.siteCheck.at)} : OpenStreetMap, registre des entreprises${pr.siteCheck.google ? ", sa fiche Google" : ""} et ${pr.siteCheck.tried ?? "plusieurs"} adresses de site formées à partir de son nom. Aucune ne mène à un site qui mentionne son numéro ou son adresse.`
              : "Aucun site renseigné dans les sources consultées (OpenStreetMap, registre des entreprises, saisie).",
            ...(pr.siteCheck?.maybe ? [`Un site au nom proche existe : ${pr.siteCheck.maybe.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}. ${pr.siteCheck.maybe.note} Ouvrez-le depuis « Présence en ligne » et dites si c'est le sien.`] : []),
            ...(pr.siteCheck?.listing ? [`Sa fiche Google renvoie vers une page ${pr.siteCheck.listing}, pas vers un site propre.`] : []),
            pr.siteCheck?.google
              ? "À confirmer pendant l'appel : un site au nom très différent peut exister."
              : "Cette recherche ne passe pas par Google : un site dont l'adresse ne ressemble pas au nom du commerce peut lui échapper. Vérifiez en un clic avec « Chercher sur Google » avant d'appeler, et indiquez son site s'il en a un.",
          ],
    });
  } else if (pr.siteReach === "introuvable" || pr.siteReach === "injoignable") {
    out.push({
      title: pr.siteReach === "introuvable" ? "Adresse de site hors service" : "Site qui ne répond pas",
      evidence: [
        pr.siteReach === "introuvable"
          ? `Vérifié le ${fmtDate(pr.checkedAt ?? "") ?? "—"} : l'adresse enregistrée ne mène à aucun site (nom de domaine introuvable). Le domaine principal et les adresses à son nom ont aussi été essayés.`
          : `Vérifié le ${fmtDate(pr.checkedAt ?? "") ?? "—"} : aucune réponse malgré deux essais. Le site peut être en panne, très lent, ou fermé aux lectures automatiques.`,
        "Ouvrez le lien pour confirmer avant d'en parler au commerçant ; corrigez l'adresse sur la fiche si vous trouvez la bonne.",
      ],
    });
  } else if (pr.siteReach === "protege") {
    // Site présent mais illisible automatiquement : aucun constat, donc aucune opportunité affirmée.
  } else if (pr.siteStatus === "faible") {
    out.push({ title: "Site internet à moderniser", evidence: pr.siteIssues?.length ? pr.siteIssues.map((x) => `Relevé sur sa page d'accueil : ${x}.`) : ["Points faibles relevés lors de l'analyse de sa page d'accueil."] });
  }
  if (!p.website && socials.length) {
    out.push({ title: `Présence uniquement sur ${socials.join(" et ")}`, evidence: socials.map((s) => `Compte ${s} relevé${pr.origins?.[s.toLowerCase() as "instagram"] === "osm" ? " dans OpenStreetMap" : ""}.`) });
  }
  // Réservation en ligne sans site à son nom : il paie déjà pour être visible, le site renverrait vers sa page de réservation.
  const booking = (pr.platforms ?? []).filter((x) => isBooking(x.name));
  const VIA = { site: "lien sur son site", google: "sa fiche Google", osm: "OpenStreetMap", manuel: "saisi par vous" } as const;
  if (!p.website && booking.length) {
    out.push({
      title: `Réserve via ${booking.map((x) => x.name).join(" et ")}, sans site à son nom`,
      evidence: [...booking.map((x) => `Page ${x.name} relevée${x.via ? ` (${VIA[x.via]})` : ""}.`), "Un site à son nom apparaîtrait sur Google et renverrait vers sa réservation actuelle, sans la remplacer."],
    });
  }
  if (!p.website && !socials.length && !booking.length) out.push({ title: "Présence numérique peu développée", evidence: ["Ni site ni réseau social trouvé dans les sources consultées."] });
  if (["beaute", "restauration", "sante"].includes(group) && pr.checkedAt && p.website && !booking.length) {
    out.push({ title: "Pas de réservation en ligne repérée", evidence: [`Aucun lien vers une plateforme de réservation (Planity, TheFork, Doctolib…) sur son site, analysé le ${fmtDate(pr.checkedAt)}.`] });
  }
  const missing = [!pr.hours && "horaires d'ouverture", !(p.email || pr.email) && "adresse e-mail", !p.phone && "numéro de téléphone"].filter(Boolean) as string[];
  if (missing.length) out.push({ title: "Informations commerciales incomplètes", evidence: [`Absent des sources publiques consultées : ${missing.join(", ")}.`, "Un site lui permettrait de les publier au même endroit."] });
  return out;
}

const BOOKING: Record<string, string> = { beaute: "la prise de rendez-vous", sante: "la prise de rendez-vous", restauration: "la réservation", hebergement: "la réservation", sport: "l'inscription à une séance d'essai" };

/** Suggestion d'approche commerciale, déduite des constats. */
export function approach(p: QualifyInput, q: Qualification): string {
  const pr = p.presence;
  const socials = socialsOf(pr);
  const booking = BOOKING[activityGroup(p.activity).id] ?? "les demandes de devis";
  if (q.org.decision === "siege") return `Le site de cet établissement dépend très probablement du siège${q.org.brand ? ` de ${q.org.brand}` : ""}. Inutile d'y consacrer du temps : privilégiez les commerces indépendants.`;
  if (q.org.kind === "franchise") return `Établissement rattaché à ${q.org.brand ?? "un réseau"} : demandez d'abord au gérant s'il décide lui-même de sa communication locale avant de présenter une offre. Dans la plupart des réseaux, le site est imposé par l'enseigne.`;
  if (siteUnchecked(p)) return `La recherche du site de ${p.name} n'est pas terminée. Ouvrez de nouveau sa fiche dans un instant, ou demandez-lui pendant l'appel s'il a déjà un site avant de proposer une démo.`;
  if (!p.website && pr.siteCheck?.maybe) return `Un site au nom proche existe dans sa ville, sans le numéro ni l'adresse de ${p.name}. Ouvrez-le depuis « Présence en ligne » et dites si c'est le sien avant d'appeler : n'affirmez pas qu'il n'a pas de site tant que ce n'est pas tranché.`;
  if (!p.website && socials.length) return `Cette entreprise utilise principalement ${socials.join(" et ")} pour présenter son activité. Proposez-lui un site vitrine qui reprend ses photos, présente ses prestations, ses tarifs et ses horaires, et facilite ${booking}.`;
  if (!p.website) return `Aucun site n'a été trouvé pour ${p.name} : un client qui la cherche en ligne ne trouve ni ses prestations ni ses horaires. Préparez une démo Websolt à son nom et montrez-la dès le premier appel.`;
  if (pr.siteReach === "introuvable") return `L'adresse de site enregistrée pour ${p.name} ne fonctionne plus et aucun autre site à son nom n'a été retrouvé. Vérifiez sur Google ; s'il n'a vraiment plus de site, c'est une bonne raison d'appeler : préparez une démo à son nom.`;
  if (pr.siteReach === "injoignable") return `Son site n'a pas répondu à nos deux essais. Ouvrez-le vous-même : s'il est bien en panne, dites-le-lui simplement et proposez une démo ; s'il fonctionne, relancez la vérification depuis sa fiche.`;
  if (pr.siteReach === "protege") return "Son site existe mais refuse la lecture automatique : ouvrez-le pour repérer vous-même des améliorations concrètes avant d'appeler.";
  if (pr.siteStatus === "faible") return `Son site existe mais présente des faiblesses${pr.siteIssues?.length ? ` (${pr.siteIssues.slice(0, 2).join(", ").toLowerCase()})` : ""}. Proposez une version moderne, adaptée au mobile, en montrant la démo à côté de son site actuel.`;
  if (pr.siteStatus === "correct") return "Son site ne présente pas de défaut relevé : l'opportunité est faible. Proposez éventuellement un service complémentaire, ou passez à un prospect plus prioritaire.";
  return "Analysez d'abord son site pour repérer des améliorations concrètes à lui proposer.";
}
