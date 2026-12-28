import { LECONS_1 } from "./lecons-1";
import { LECONS_2 } from "./lecons-2";
import { QUESTIONS } from "./questions";
import { SOCLE } from "./socle";
import type { Module } from "./types";

const lessons = new Map([...SOCLE.flatMap((m) => m.lessons), ...LECONS_1, ...LECONS_2].map((l) => [l.id, l]));

/** Module du parcours : ses leçons dans l'ordre, et ses questions (celles du socle désignées par « module:position »). */
const module_ = (id: string, icon: string, title: string, about: string, ids: string[], base: string[]): Module => ({
  id, icon, title, about,
  lessons: ids.map((x) => {
    const l = lessons.get(x);
    if (!l) throw new Error(`Leçon inconnue : ${x}`);
    return l;
  }),
  quiz: [...base.map((x) => { const [m, i] = x.split(":"); return SOCLE.find((s) => s.id === m)!.quiz[Number(i)]; }), ...QUESTIONS[id]],
});

export const MODULES: Module[] = [
  module_("p1", "🧭", "Comprendre la prospection", "Ce que vous vendez, à qui, et comment repérer les commerces qui en ont besoin", ["m1-1", "m1-2", "m1-3", "p1-metiers", "m2-1", "m2-2", "m2-4", "p1-atelier"], ["m1:0", "m1:2", "m2:0", "m2:1", "m2:3"]),
  module_("p2", "🎯", "Préparer son appel", "Se renseigner, joindre la bonne personne et trouver les premiers mots", ["m2-3", "p2-moment", "m4-1", "m4-2", "p2-atelier"], ["m2:2", "m4:0", "m4:1"]),
  module_("p3", "📖", "Maîtriser les scripts", "Choisir le bon scénario, ne jamais réciter, improviser sans se perdre", ["p3-role", "p3-choisir", "m4-3", "p3-improviser", "p3-atelier"], ["m4:2"]),
  module_("p4", "🛡️", "Gérer les refus et les objections", "Comprendre ce qui se cache derrière un « non », et savoir s'arrêter", ["m5-1", "p4-liste", "m5-2", "m5-3", "m5-4", "p4-atelier"], ["m5:0", "m5:1", "m5:2", "m5:3"]),
  module_("p5", "📅", "Obtenir un rendez-vous", "Transformer un intérêt en date, confirmer et relancer avec mesure", ["m4-4", "p5-date", "p5-relances", "p5-atelier"], ["m4:3", "m1:1"]),
  module_("p6", "🎨", "Préparer une maquette", "Choisir le style, personnaliser et n'utiliser que ce qui est autorisé", ["m3-1", "m3-2", "m3-3", "p6-droits", "m3-4", "p6-atelier"], ["m3:0", "m3:1", "m3:2", "m3:3"]),
  module_("p7", "✍️", "Présenter et vendre", "Montrer, expliquer simplement, annoncer un prix et faire signer", ["m6-1", "p7-differences", "m6-2", "m6-3", "m6-4", "p7-atelier"], ["m6:0", "m6:1", "m6:2", "m6:3"]),
  module_("p8", "🚀", "Livrer et mettre en ligne", "Contenus, nom de domaine, e-mails et Google, sans rien casser", ["m7-1", "m7-2", "m7-3", "m7-4", "m7-5", "p8-atelier"], ["m7:0", "m7:1", "m7:2", "m7:3"]),
  module_("p9", "🤝", "Fidéliser et être recommandé", "Suivre ses clients, vendre un suivi honnête, obtenir un nom", ["m8-1", "m8-2", "m8-3", "p9-atelier"], ["m8:0", "m8:1", "m8:3"]),
  module_("p10", "📈", "Développer ses performances", "Fixer un objectif, lire ses chiffres et progresser chaque semaine", ["m1-4", "p10-chiffres", "p10-progres", "m8-4", "p10-atelier"], ["m1:3", "m8:2"]),
];
