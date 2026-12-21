import "server-only";
import { cityName, norm, parentCommune } from "../prospect-scope";
import type { Prospect, ProspectGeo } from "../types";

/**
 * Commune française d'un établissement, via l'API publique geo.api.gouv.fr (découpage administratif officiel) :
 * par ses coordonnées (point dans le contour de la commune), sinon par code postal + nom de ville.
 * Une erreur réseau renvoie « undefined » : rien n'est conclu, la requalification sera refaite.
 */

const API = "https://geo.api.gouv.fr/communes";
const DAY = 60 * 60 * 24;

interface Commune {
  code: string;
  nom: string;
  codesPostaux?: string[];
}

async function get(url: string): Promise<Commune[] | undefined> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(6000), next: { revalidate: 30 * DAY } });
      if (res.ok) return (await res.json()) as Commune[];
      if (res.status === 404 || res.status === 400) return [];
    } catch {
      /* nouvel essai */
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  return undefined;
}

/** Noms officiels des communes à arrondissements (le code de la commune parente). */
const PARENT_NAMES: Record<string, string> = { "75056": "Paris", "69123": "Lyon", "13055": "Marseille" };

const verified = (code: string, nom: string, via: ProspectGeo["via"]): ProspectGeo => {
  const c = parentCommune(code);
  return { country: "fr", communeCode: c, communeName: PARENT_NAMES[c] ?? nom, status: "verifiee", via, checkedAt: new Date().toISOString() };
};

const unknownFr = (): ProspectGeo => ({ country: "fr", communeCode: null, communeName: null, status: "a_verifier", via: null, checkedAt: new Date().toISOString() });

/** Pays d'après l'indicatif du numéro (les prospects sans indicatif étranger sont en France). */
function phoneCountry(phone: string | null): string {
  const d = (phone ?? "").replace(/[^\d+]/g, "");
  if (/^(\+|00)41/.test(d)) return "ch";
  if (/^(\+|00)32/.test(d)) return "be";
  if (/^(\+|00)352/.test(d)) return "lu";
  if (/^(\+|00)212/.test(d)) return "ma";
  if (/^(\+|00)1/.test(d)) return "ca";
  return "fr";
}

type Input = Pick<Prospect, "postalCode" | "city" | "lat" | "lng" | "phone" | "fictitious" | "source"> & { communeCode?: string | null };

/** Commune d'un prospect, ou undefined si le service ne répond pas (à refaire plus tard). */
export async function resolveCommune(p: Input): Promise<ProspectGeo | undefined> {
  const country = phoneCountry(p.phone);
  if (country !== "fr") return { country, communeCode: null, communeName: null, status: "a_verifier", via: null, checkedAt: new Date().toISOString() };

  // 1. Code INSEE donné par le registre.
  if (p.communeCode && /^\d[\dAB]\d{3}$/.test(p.communeCode)) {
    const list = await get(`${API}/${p.communeCode}?fields=nom,code`).then((r) => (r && !Array.isArray(r) ? [r as unknown as Commune] : r));
    if (list === undefined) return undefined;
    if (list[0]?.code) return verified(list[0].code, list[0].nom, "registre");
  }

  const cp = /^\d{5}$/.test(p.postalCode.trim()) ? p.postalCode.trim() : "";
  const name = norm(cityName(p.city));

  // 2. Code postal + nom de la ville (l'adresse de la fiche).
  if (cp) {
    const list = await get(`${API}?codePostal=${cp}&fields=nom,code`);
    if (list === undefined) return undefined;
    // Le nom de la fiche d'abord ; un code postal qui ne couvre qu'une commune suffit.
    const hit = list.find((c) => norm(c.nom) === name) ?? (list.length === 1 ? list[0] : undefined)
      ?? list.find((c) => name && (norm(c.nom).startsWith(name) || name.startsWith(norm(c.nom))));
    if (hit) return verified(hit.code, hit.nom, "code_postal");
  }

  // 3. Coordonnées réelles (OpenStreetMap, Google) : la commune dont le contour contient le point.
  // Les fiches de démonstration et celles du registre sans position (centre de la ville) sont écartées.
  const coordsReliable = !p.fictitious && p.source !== "sirene" && p.source !== "demo" && p.lat != null && p.lng != null;
  if (coordsReliable) {
    const list = await get(`${API}?lat=${p.lat}&lon=${p.lng}&fields=nom,code`);
    if (list === undefined) return undefined;
    if (list[0]?.code) return verified(list[0].code, list[0].nom, "coordonnees");
  }

  // 4. Nom de ville seul, s'il désigne une commune sans ambiguïté et que le code postal concorde ou manque.
  if (name && !cp && p.source !== "demo") {
    const list = await get(`${API}?nom=${encodeURIComponent(cityName(p.city))}&fields=nom,code,codesPostaux&limit=5`);
    if (list === undefined) return undefined;
    const exact = list.filter((c) => norm(c.nom) === name);
    if (exact.length === 1) return verified(exact[0].code, exact[0].nom, "nom");
  }
  return unknownFr();
}
