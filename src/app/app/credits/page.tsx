import type { Metadata } from "next";
import Link from "next/link";
import { PageHead, Panel } from "@/components/app/CrmUi";
import { btn } from "@/components/ui/styles";
import { billingView, checkoutReady } from "@/lib/billing/server";
import { modelsText } from "@/components/billing/OfferCards";
import { FEATURES, hasFeature, priceLabel, requiredPlan, units, WALLET_LABEL, WALLET_UNIT as UNIT, type Feature, type Wallet } from "@/lib/billing/plans";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Jetons et crédits" };

const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
const n = (x: number) => x.toLocaleString("fr-FR");

const REASON: Record<string, string> = {
  abonnement: "Crédits du mois",
  decouverte: "Crédits offerts",
  report: "Report du mois précédent",
  expiration: "Crédits expirés",
  prospect: "Prospect ajouté",
  generation: "Site généré",
  achat: "Achat de crédits",
  remboursement: "Achat remboursé",
  ajustement: "Ajustement par Websolt",
  parrainage: "Bonus de parrainage",
  parrainage_annule: "Bonus de parrainage annulé",
};

const STYLE_NAME: Record<string, string> = { studio: "Studio", immersif: "Immersif", signature: "Signature" };

export default async function CreditsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const paid = (await searchParams).paiement;
  const { session, repo } = await getRepo();
  const view = await billingView(repo, session);
  const { plan, balance, used, low, expiring, data } = view;

  if (!view.enforced) {
    return (
      <main className="mx-auto max-w-4xl space-y-6 px-5 py-8 lg:px-10">
        <PageHead title="Jetons et crédits" sub="1 jeton = 1 site généré · 1 crédit CRM = 1 nouveau prospect importé" />
        <Panel title={session.demo ? "Espace de démonstration" : "Offres pas encore lancées"}>
          <p className="text-sm text-encre/70" data-credits-inactifs>
            {session.demo
              ? "Dans l'espace de démonstration, les recherches et les sites générés ne consomment aucun crédit."
              : "Les offres et les crédits ne sont pas encore actifs : vos recherches et vos générations de sites ne sont pas décomptées pour le moment. Vous serez prévenu avant leur lancement."}
          </p>
          <Link href="/app/abonnement" className={`${btn.ghost} mt-4`}>Voir les offres</Link>
        </Panel>
      </main>
    );
  }

  const wallets: Wallet[] = ["generation", "prospect"];
  const quota: Record<Wallet, number> = { prospect: plan.prospectQuota, generation: plan.generationQuota };
  const checkout = checkoutReady(view.plans, session) && !view.member;
  // Une ligne par opération : un import de 300 prospects compte pour un seul mouvement.
  const history = [
    ...data.operations.map((o) => ({ id: `o${o.id}`, at: o.createdAt, wallet: o.wallet, delta: -o.charged, label: o.label, note: o.detail.added != null ? `${n(o.detail.added)} ajouté${o.detail.added > 1 ? "s" : ""}${o.detail.known ? `, ${n(o.detail.known)} déjà présent${o.detail.known > 1 ? "s" : ""}` : ""}` : null })),
    ...data.ledger.map((e) => ({ id: `l${e.id}`, at: e.createdAt, wallet: e.wallet, delta: e.delta, label: REASON[e.reason] ?? e.reason, note: e.note })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 60);

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-5 py-8 lg:px-10" data-credits>
      {paid && (
        <p className="rounded-xl bg-sauge-100 px-4 py-3 text-sm font-medium text-sauge" role="status" data-paiement-retour>
          {paid === "beta"
            ? "Paiement simulé accepté (environnement bêta) : aucun montant réel n'a été débité. Le compte de test est à jour."
            : "Merci ! Whop nous transmet la confirmation du paiement : vos crédits apparaissent ici dans quelques secondes. Rechargez la page s'ils ne sont pas encore affichés."}
        </p>
      )}
      <PageHead
        title="Jetons et crédits"
        sub={view.subscribed ? `Offre ${plan.name} · ${priceLabel(plan.priceCents, plan.currency)} par mois${view.renewal ? ` · renouvellement le ${day(view.renewal)}` : ""}` : "Sans abonnement"}
      >
        <Link href="/app/abonnement" className={btn.copper}>{view.subscribed ? "Changer d'offre" : "Choisir une offre"}</Link>
      </PageHead>

      {!view.subscribed && (
        <p className="rounded-2xl border border-cuivre/30 bg-cuivre/10 px-4 py-3 text-sm text-encre" data-sans-abonnement>
          Vous n&apos;avez pas encore d&apos;abonnement : choisissez une offre pour recevoir chaque mois des jetons et des crédits CRM. Vos prospects et vos sites restent accessibles.
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {wallets.map((w) => {
          const b = balance[w];
          const q = quota[w];
          const pct = q ? Math.min(100, Math.round((b.total / q) * 100)) : 0;
          return (
            <section key={w} className="rounded-2xl border border-encre/10 bg-white p-5" data-portefeuille={w}>
              <h2 className="font-semibold text-encre">{WALLET_LABEL[w]}</h2>
              <p className="mt-2 font-display text-4xl text-encre tabular-nums" data-solde>{n(b.total)}</p>
              <p className="text-sm text-encre/60">{b.total > 1 ? UNIT[w][1] : UNIT[w][0]} disponibles{q ? ` · ${n(q)} inclus par mois` : ""}</p>
              <span className="mt-3 block h-2 overflow-hidden rounded-full bg-encre/8" role="progressbar" aria-valuemin={0} aria-valuemax={q} aria-valuenow={b.total}>
                <span className={`block h-full rounded-full ${low[w] ? "bg-amber-500" : "bg-cuivre"}`} style={{ width: `${pct}%` }} />
              </span>
              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                <dt className="text-encre/60">{view.subscribed ? "Inclus ce mois-ci" : "Offerts"}</dt><dd className="text-right font-semibold text-encre tabular-nums">{n(b.included)}</dd>
                {b.rollover > 0 && <><dt className="text-encre/60">Reportés</dt><dd className="text-right font-semibold text-encre tabular-nums">{n(b.rollover)}</dd></>}
                <dt className="text-encre/60">Achetés</dt><dd className="text-right font-semibold text-encre tabular-nums">{n(b.purchased)}</dd>
                {b.bonus > 0 && <><dt className="text-encre/60">Bonus de parrainage</dt><dd className="text-right font-semibold text-encre tabular-nums" data-bonus-parrainage>{n(b.bonus)}</dd></>}
                {b.adjustment > 0 && <><dt className="text-encre/60">Ajustements</dt><dd className="text-right font-semibold text-encre tabular-nums">{n(b.adjustment)}</dd></>}
                <dt className="text-encre/60">Utilisés {view.subscribed ? "ce mois-ci" : "au total"}</dt><dd className="text-right font-semibold text-encre tabular-nums">{n(used[w])}</dd>
              </dl>
              {low[w] && (
                <p className="mt-4 rounded-xl bg-amber-500/10 px-3 py-2 text-sm text-amber-800" data-alerte-credits>
                  {b.total === 0 ? `Plus aucun ${UNIT[w][0]} : ` : `Il vous reste ${n(b.total)} ${b.total > 1 ? UNIT[w][1] : UNIT[w][0]}, soit 20 % ou moins de votre quota. `}
                  vos prospects et vos sites restent accessibles.
                </p>
              )}
            </section>
          );
        })}
      </div>

      {expiring.length > 0 && (
        <Panel title="Bientôt expirés" hint="dans les 14 prochains jours">
          <ul className="space-y-1.5 text-sm" data-expirations>
            {expiring.map((e, i) => (
              <li key={i} className="flex justify-between gap-4">
                <span className="text-encre/70">{n(e.n)} {e.n > 1 ? UNIT[e.wallet][1] : UNIT[e.wallet][0]}{e.origin === "rollover" ? " reportés" : e.origin === "purchase" ? " achetés" : e.origin === "bonus" ? " bonus de parrainage" : ""}</span>
                <span className="font-semibold text-encre">le {day(e.at)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Panel title="Ajouter un pack" hint="s'ajoute à votre solde · prix TTC">
        {data.packs.length ? (
          <div className="grid gap-5 md:grid-cols-2" data-packs>
            {wallets.map((w) => (
              <div key={w}>
                <p className="text-sm font-semibold text-encre">{WALLET_LABEL[w]}</p>
                <ul className="mt-2 space-y-2">
                  {data.packs.filter((p) => p.wallet === w).map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-encre/10 px-3 py-2.5" data-pack={p.id}>
                      <div>
                        <p className="font-semibold text-encre">{n(p.quantity)} {p.quantity > 1 ? UNIT[w][1] : UNIT[w][0]} · {priceLabel(p.priceCents, p.currency)}</p>
                        <p className="text-xs text-encre/55">Valables {p.validityMonths} mois · solde après achat : {n(balance[w].total + p.quantity)}</p>
                      </div>
                      {checkout && (p.whopPlanId || session.beta) ? (
                        <Link href={`/app/credits/acheter?pack=${p.id}`} className={btn.small}>Acheter</Link>
                      ) : (
                        <span className="text-xs font-medium text-encre/50" data-achat-indisponible>{view.member ? "Géré par le responsable" : "Achat bientôt disponible"}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-encre/70" data-packs-indisponibles>L&apos;achat de crédits à l&apos;unité n&apos;est pas encore ouvert.</p>
        )}
        {!checkout && data.packs.length > 0 && <p className="mt-3 text-xs text-encre/55">{view.member ? "Les packs sont achetés par le responsable de votre équipe." : "Le paiement en ligne n'est pas encore ouvert : aucun achat n'est possible pour le moment."}</p>}
      </Panel>

      <Panel title={`Fonctionnalités de votre offre${view.subscribed ? ` ${plan.name}` : ""}`}>
        <ul className="grid gap-2 text-sm sm:grid-cols-2" data-fonctionnalites>
          <li className="flex gap-2 text-encre"><span aria-hidden>✓</span>Modèles : {modelsText(plan)}{data.subscription?.modelChoice ? ` (votre choix : ${STYLE_NAME[data.subscription.modelChoice] ?? data.subscription.modelChoice})` : ""}</li>
          {(Object.keys(FEATURES) as Feature[]).map((f) => {
            const on = hasFeature(plan, f);
            const req = on ? null : requiredPlan(view.plans, { feature: f });
            return (
              <li key={f} className={`flex gap-2 ${on ? "text-encre" : "text-encre/50"}`} data-fonction={f} data-incluse={on ? "oui" : "non"}>
                <span aria-hidden>{on ? "✓" : "🔒"}</span>
                <span>{FEATURES[f].label}{f === "automations" && on && plan.features.automations === "limitees" ? " (relances du suivi)" : ""}{req ? ` · offre ${req.name}` : ""}</span>
              </li>
            );
          })}
        </ul>
        <Link href="/app/abonnement#comparatif" className="mt-3 inline-block text-sm font-semibold text-cuivre-800 underline">Comparer les offres</Link>
      </Panel>

      <Panel title="Historique" hint={history.length ? `${history.length} derniers mouvements` : undefined}>
        {history.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[30rem] text-sm" data-historique>
              <thead><tr className="text-left text-xs text-encre/50"><th className="py-1.5 font-medium">Date</th><th className="font-medium">Mouvement</th><th className="font-medium">Solde concerné</th><th className="text-right font-medium">Quantité</th></tr></thead>
              <tbody>
                {history.map((e) => (
                  <tr key={e.id} className="border-t border-encre/5">
                    <td className="py-1.5 text-encre/60 whitespace-nowrap">{new Date(e.at).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" })}</td>
                    <td className="text-encre">{e.label}{e.note ? <span className="text-encre/50"> · {e.note}</span> : null}</td>
                    <td className="text-encre/60">{WALLET_LABEL[e.wallet]}</td>
                    <td className={`text-right font-semibold tabular-nums ${e.delta < 0 ? "text-encre/70" : "text-sauge-700"}`}>{e.delta > 0 ? "+" : ""}{n(e.delta)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-encre/60">Aucun mouvement pour le moment.</p>
        )}
      </Panel>

      <Panel title="Comment fonctionnent les crédits">
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-encre/70">
          <li>1 jeton sert à générer un site, ou à le remplacer par un autre modèle. Une génération échouée et les modifications d&apos;un site existant ne coûtent rien.</li>
          <li>1 crédit CRM sert à importer un nouveau prospect. Chercher, filtrer, consulter la carte, ajouter un commerce à la main ou exporter ne coûte rien. Un commerce déjà importé n&apos;est jamais compté deux fois, même supprimé puis réimporté.</li>
          <li>Chaque mois, les soldes inclus dans l&apos;offre reviennent à leur niveau de départ ({units("generation", plan.generationQuota)} et {units("prospect", plan.prospectQuota)} avec votre offre). Le reste du mois précédent n&apos;est pas reporté.</li>
          <li>Les packs achetés s&apos;ajoutent à ces soldes et restent valables 12 mois. Le solde inclus est toujours utilisé en premier.</li>
          {plan.features.users > 1 && <li>Les soldes sont partagés par toute l&apos;équipe ({plan.features.users} utilisateurs au plus).</li>}
        </ul>
        <Link href="/conditions#credits" className="mt-3 inline-block text-sm font-semibold text-cuivre-800 underline">Règles complètes des crédits</Link>
      </Panel>
    </main>
  );
}
