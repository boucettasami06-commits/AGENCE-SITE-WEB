import "server-only";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

/**
 * Limites d'appels. Chaque limite a un nom, un plafond et une fenêtre ; on compte par compte (identifiant) ou par
 * adresse de connexion (son empreinte : l'adresse elle-même n'est jamais enregistrée).
 * Le compteur vit en base, partagé par toutes les instances du serveur. Sans base (serveur local) ou si la base ne
 * répond pas, un compteur en mémoire prend le relais : une panne du compteur ne bloque jamais un utilisateur honnête.
 */
export const LIMITS = {
  /** Recherche de commerces : une recherche sur 10 villes fait une vingtaine d'appels. */
  recherche: { max: 150, seconds: 600 },
  rechercheDemo: { max: 50, seconds: 600 },
  rechercheIp: { max: 400, seconds: 600 },
  /** Explorateur : recherche du site des commerces affichés, par paquets de 6. */
  sites: { max: 150, seconds: 600 },
  /** Textes par IA : chaque appel est facturé. */
  ia: { max: 30, seconds: 86400 },
  /** Photos de fiches Google : chaque photo non mise en cache est facturée. */
  photo: { max: 120, seconds: 600 },
  /** Disponibilité d'un nom de domaine : une quinzaine de registres interrogés par appel. */
  domaine: { max: 30, seconds: 600 },
  /** Espaces de démonstration ouverts depuis une même adresse. */
  demo: { max: 6, seconds: 3600 },
  /** Comptes créés depuis une même adresse. */
  inscription: { max: 8, seconds: 3600 },
  /** Demandes de lien « mot de passe oublié » depuis une même adresse. */
  motDePasse: { max: 5, seconds: 3600 },
  /** Examen de la formation : copies corrigées par compte. */
  examen: { max: 10, seconds: 86400 },
  /** Signalements d'erreurs du navigateur. */
  erreur: { max: 20, seconds: 600 },
  /** Demandes envoyées depuis le formulaire d'un site. */
  demande: { max: 6, seconds: 3600 },
  /** Ouverture d'une démo : une même connexion compte une fois par demi-heure et par site. */
  vue: { max: 1, seconds: 1800 },
  /** Ouvertures de liens de parrainage depuis une même adresse (au-delà, le lien fonctionne mais n'est plus compté). */
  parrainage: { max: 30, seconds: 3600 },
  /** Import d'un site existant : chaque analyse lit jusqu'à huit pages d'un site tiers. */
  importSite: { max: 20, seconds: 3600 },
  /** Copie des photos d'un site importé (douze photos au plus par appel). */
  importPhotos: { max: 20, seconds: 3600 },
  /** Recherches de numéros sur Google (chaque appel traite 25 commerces au plus ; les plafonds mensuels s'appliquent en plus). */
  googleTel: { max: 60, seconds: 600 },
  /** Passage du module « Coûts » (tâche planifiée et bouton de l'administrateur). */
  coutsSync: { max: 6, seconds: 3600 },
  /** Passages des veilles déclenchés par un compte. */
  veille: { max: 12, seconds: 3600 },
} as const;

export type LimitName = keyof typeof LIMITS;

const memory = new Map<string, { slot: number; hits: number }>();

function memoryHit(mark: string, max: number, seconds: number): boolean {
  const slot = Math.floor(Date.now() / 1000 / seconds);
  const cur = memory.get(mark);
  const hits = cur && cur.slot === slot ? cur.hits + 1 : 1;
  if (memory.size > 5000) memory.clear();
  memory.set(mark, { slot, hits });
  return hits <= max;
}

/** Adresse de connexion du visiteur, telle que la donne l'hébergeur. */
export function clientIp(headers: Headers): string {
  return (headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0] ?? "").trim().slice(0, 60) || "inconnue";
}

/** Empreinte d'une adresse : assez pour compter, impossible à relire. */
export const ipMark = (ip: string) => "ip:" + createHash("sha256").update(`websolt|${ip}`).digest("hex").slice(0, 32);

/** Compte un appel ; vrai s'il reste permis. `who` : identifiant de compte, ou empreinte d'adresse (ipMark). */
export async function allow(name: LimitName, who: string): Promise<boolean> {
  const { max, seconds } = LIMITS[name];
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const key = process.env.DOMAIN_SWEEP_KEY;
  if (!url || !anon || !key) return memoryHit(`${name}|${who}`, max, seconds);
  try {
    const db = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await db.rpc("rate_hit", { p_key: key, p_bucket: name, p_who: who, p_max: max, p_window_seconds: seconds });
    if (error) return memoryHit(`${name}|${who}`, max, seconds);
    return data !== false;
  } catch {
    return memoryHit(`${name}|${who}`, max, seconds);
  }
}

/** Message commun quand une limite est atteinte. */
export const TOO_MANY = "Trop de demandes en peu de temps. Patientez quelques minutes, puis réessayez.";
