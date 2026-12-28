import type { Line, Rebuttal } from "./types";

/** Écriture compacte d'un lot de scripts. Une ligne par réplique : « P » prospecteur, « C » commerce, « J » jeu ; « ~ » introduit l'indication de jeu. */
export interface LotScript {
  key: string; name: string; city: string; cp: string; region: string; who: string; age: number; since: string; staff: string; site: "absent" | "ancien" | "insuffisant"; tool: string; insta: string; google: string; swiss?: boolean;
  perso: string; desc: string; title: string; cat: string; level: "facile" | "moyen" | "difficile"; type: string; goal: string; outcome: "refus" | "non_abouti" | "rappel" | "rdv" | "accepte"; obj: string;
  ctx: string; sit: string; diff: string; dir: string; say: string; /** « objection|réponse » */ reb: string[];
}
export interface LotTrade { trade: string; services: string; hours: string; scripts: LotScript[] }

export function parseSay(text: string): Line[] {
  return text.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const who = l[0].toLowerCase();
    if (!/^[PCJ] /.test(l)) throw new Error(`Réplique sans voix : ${l}`);
    const [said, play] = l.slice(2).split(" ~ ");
    return { who: who as Line["who"], text: said.trim(), ...(play && { play: play.trim() }) };
  });
}
const rebuttal = (r: string): Rebuttal => { const i = r.indexOf("|"); return { objection: r.slice(0, i), reply: r.slice(i + 1) }; };

/** Fiches et scripts d'un lot. `first` : premier numéro d'ordre ; il sert aussi aux numéros de téléphone de fiction. */
export function lot(first: number, trades: LotTrade[]) {
  const all = trades.flatMap((t) => t.scripts.map((s) => ({ t, s })));
  const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  // L'identité vient de la fiche : les noms écrits dans une réplique deviennent des variables.
  const vars = (s: LotScript) => { const cut = s.who.indexOf(" "); return [[s.name, "{etablissement}"], [s.who.slice(cut + 1), "{nom_gerant}"], [s.who.slice(0, cut), "{contact}"]].reduce((x, [a, b]) => x.replaceAll(a, b), s.say); };
  return {
    places: all.map(({ t, s }, i) => {
      const n = String(first + i).padStart(4, "0");
      const cut = s.who.indexOf(" ");
      return {
        seed_key: s.key, name: s.name, trade: t.trade, city: s.city, region: s.region, address: `${3 + (i * 7) % 60} rue des Lanternes`, postal_code: s.cp,
        manager_first: s.who.slice(0, cut), manager_last: s.who.slice(cut + 1), manager_age: s.age, personality: s.perso, description: s.desc, since: s.since, staff: s.staff,
        services: s.swiss ? t.services.replaceAll("€", "CHF") : t.services, hours: t.hours,
        phone: s.swiss ? `+41 00 000 ${n.slice(0, 2)} ${n.slice(2)}` : `04 65 71 ${n.slice(0, 2)} ${n.slice(2)}`, email: `contact@${slug(s.name)}.example`,
        instagram: s.insta, facebook: "", google: s.google, site_situation: s.site, booking_tool: s.tool,
      };
    }),
    scripts: all.map(({ t, s }, i) => ({
      seed_key: s.key, place: s.key, title: s.title, trade: t.trade, category: s.cat, kind: "appel", level: s.level, prospect_type: s.type, goal: s.goal, outcome: s.outcome, main_objection: s.obj, sort: first + i,
      context: s.ctx, situation: s.sit, difficulties: s.diff, direction: s.dir, status: "brouillon", lines: parseSay(vars(s)), objections: s.reb.map(rebuttal),
    })),
  };
}
