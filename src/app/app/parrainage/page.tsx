import type { Metadata } from "next";
import Link from "next/link";
import { PageHead, Panel } from "@/components/app/CrmUi";
import { ReferralLink, RewardChoice } from "@/components/referral/ReferralUi";
import { btn } from "@/components/ui/styles";
import { checkoutReady, publicPlans } from "@/lib/billing/server";
import { TERMS_DRAFT } from "@/lib/legal/terms";
import { referralOverview } from "@/lib/referral/server";
import { bonusText, euros, PLAN_NAME, REWARD_STATUS, rewardText, shownStatus, type Tone } from "@/lib/referral/view";
import { getSession } from "@/lib/session";
import { appUrl } from "@/lib/site-url";

export const metadata: Metadata = { title: "Parrainage" };

const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
const TONE: Record<Tone, string> = { neutre: "bg-encre/10 text-encre", attente: "bg-amber-500/15 text-amber-800", ok: "bg-sauge-100 text-sauge", ko: "bg-alerte/10 text-alerte" };
const box = "rounded-2xl border border-encre/10 p-4";

/** Parrainage : le lien personnel, ce que chacun gagne, le suivi des parrainages et l'historique des gains. */
export default async function ReferralPage() {
  const [session, o, plans] = await Promise.all([getSession(), referralOverview(), publicPlans()]);
  if (!o) {
    return (
      <main className="mx-auto max-w-5xl space-y-6 px-5 py-8 lg:px-10" data-parrainage="indisponible">
        <PageHead title="Parraine un ami, gagne des avantages !" sub="Le parrainage est lié à ton compte Websolt." />
        <Panel title="Crée ton compte pour parrainer">
          <p className="text-sm text-encre/70">Cet espace de démonstration n&apos;a pas de lien de parrainage. Avec un compte, tu reçois un lien personnel à partager.</p>
          <Link href="/demarrer" className={`${btn.copper} mt-4`}>Créer mon compte</Link>
        </Panel>
      </main>
    );
  }
  const s = o.settings;
  const url = `${appUrl()}/p/${o.code}`;
  // Paiement en ligne ouvert (ou compte de test, dont les paiements sont simulés) : sinon on le dit clairement.
  const paymentsOpen = Boolean(session?.beta) || (checkoutReady(plans) && !TERMS_DRAFT);
  const paid = plans.filter((p) => p.priceCents > 0);
  const seats = paid.find((p) => p.id === "pro")?.features.users ?? null;
  const toChoose = o.referrals.flatMap((r) => r.reward.filter((w) => w.kind === "reduction" && (w.status === "a_choisir" || (w.status === "en_attente" && !w.posted))).map((w) => ({ r, w })));
  const codes = o.referrals.flatMap((r) => r.reward.filter((w) => w.code).map((w) => ({ r, w })));
  const rewardGrid = paid.filter((p) => s.rewards[p.id]);
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-5 py-8 lg:px-10" data-parrainage={o.reward_kind}>
      <PageHead title="Parraine un ami, gagne des avantages !" sub="Partage ton lien : ton ami reçoit un cadeau de bienvenue, et toi une récompense de parrainage." />

      {!o.enabled && (
        <p className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-encre" role="status" data-parrainage-ferme>
          Le programme de parrainage est en pause : aucun nouveau parrainage n&apos;est enregistré pour le moment. Les récompenses déjà obtenues restent acquises.
        </p>
      )}
      {!paymentsOpen && (
        <p className="rounded-2xl border border-cuivre/30 bg-cuivre/10 px-4 py-3 text-sm text-encre" role="status" data-paiement-ferme>
          Les abonnements en ligne ne sont pas encore ouverts. Ton lien fonctionne déjà et les inscriptions sont comptées, mais les récompenses ne démarrent qu&apos;au premier paiement confirmé de la personne invitée.
        </p>
      )}

      <Panel title="Mon lien de parrainage" hint={o.clicks ? `ouvert ${o.clicks.toLocaleString("fr-FR")} fois` : undefined}>
        <ReferralLink url={url} />
        <p className="mt-3 text-sm text-encre/60">Le parrainage est enregistré quand la personne crée son compte après avoir ouvert ton lien (valable 30 jours sur son navigateur). Websolt n&apos;envoie aucun message à ta place.</p>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Ce que tu gagnes" hint={o.plan ? `offre ${PLAN_NAME[o.plan] ?? o.plan}` : "sans abonnement"}>
          {o.reward_kind === "reduction" && (
            <div className="space-y-3" data-gain="reduction">
              <p className="text-sm text-encre/70">Pour chaque parrainage validé, tu choisis :</p>
              <div className={box}>
                <p className="font-semibold text-encre">Option A · {euros(s.pro_discount_cents)} sur ton premier mois Pro</p>
                <p className="mt-1 text-sm text-encre/65">Déduits de ta première facture Pro.{seats && seats > 1 ? ` L'offre Pro compte ${seats} utilisateurs : tu peux y ajouter la personne invitée dans ton équipe.` : ""}</p>
              </div>
              <div className={box}>
                <p className="font-semibold text-encre">Option B · {euros(s.starter_discount_cents)} sur ta prochaine facture Starter</p>
                <p className="mt-1 text-sm text-encre/65">Déduits une seule fois, au prochain renouvellement payé.</p>
              </div>
              <p className="text-sm text-encre/60">Une réduction reste « en attente » tant qu&apos;elle n&apos;a pas été réellement déduite d&apos;une facture. Une seule réduction par facture.</p>
            </div>
          )}
          {o.reward_kind === "bonus" && (
            <div className="space-y-3" data-gain="bonus">
              <p className="text-sm text-encre/70">Pour chaque parrainage validé, tu reçois :</p>
              <div className={box}>
                <p className="font-semibold text-encre">{bonusText(s.rewards[o.plan!])}</p>
                <p className="mt-1 text-sm text-encre/65">Ajoutés à ton solde, en plus de ton quota mensuel. Valables {s.bonus_validity_months} mois.</p>
              </div>
            </div>
          )}
          {o.reward_kind === "aucune" && (
            <div className="space-y-3" data-gain="aucune">
              <p className="text-sm text-encre/70">Il faut un abonnement actif pour recevoir une récompense. Selon ton offre au moment de la validation :</p>
              <ul className="space-y-2 text-sm text-encre/80">
                <li className={box}><strong className="font-semibold text-encre">Starter</strong> · {euros(s.pro_discount_cents)} sur ton premier mois Pro, ou {euros(s.starter_discount_cents)} sur ta prochaine facture Starter.</li>
                {rewardGrid.map((p) => <li key={p.id} className={box}><strong className="font-semibold text-encre">{p.name}</strong> · {bonusText(s.rewards[p.id])}.</li>)}
              </ul>
              <Link href="/app/abonnement" className={btn.copper}>Voir les offres</Link>
            </div>
          )}
        </Panel>

        <Panel title="Ce que gagne ton ami" hint="cadeau de bienvenue">
          <ul className="space-y-2 text-sm" data-cadeaux>
            {paid.filter((p) => s.gifts[p.id]).map((p) => (
              <li key={p.id} className={`${box} flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1`}>
                <span className="font-semibold text-encre">S&apos;il choisit {p.name}</span>
                <span className="text-encre/75">{bonusText(s.gifts[p.id])}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-encre/60">Crédité une seule fois, à la confirmation de son premier paiement. Les bonus s&apos;ajoutent à son solde mensuel et sont valables {s.bonus_validity_months} mois. Un nouveau membre qui rejoint ton équipe sans prendre son propre abonnement ne reçoit pas de cadeau.</p>
        </Panel>
      </div>

      {o.invited && (
        <Panel title="Mon cadeau de bienvenue">
          <p className="text-sm text-encre/75" data-mon-cadeau>
            {o.invited.gift.some((g) => g.status === "creditee")
              ? `Tu as été invité sur Websolt : ${o.invited.gift.filter((g) => g.status === "creditee").map(rewardText).join(" et ")} ont été ajoutés à ton solde.`
              : o.invited.status === "annule" ? "Ton invitation n'est plus éligible au cadeau de bienvenue."
              : o.invited.path === "equipe" ? "Tu as rejoint l'équipe de la personne qui t'a invité : le cadeau de bienvenue concerne uniquement un abonnement personnel."
              : "Tu as été invité sur Websolt : ton cadeau de bienvenue sera ajouté à ton solde à la confirmation de ton premier paiement."}
          </p>
        </Panel>
      )}

      {toChoose.length > 0 && (
        <Panel title="Choisis ta récompense" hint={`${toChoose.length}`}>
          <div className="space-y-3">
            {toChoose.map(({ r, w }) => <RewardChoice key={w.id} reward={w.id!} chosen={w.status === "en_attente" ? (w.option ?? null) : null} starterCents={s.starter_discount_cents} proCents={s.pro_discount_cents} label={r.label} />)}
          </div>
          <p className="mt-3 text-sm text-encre/60">À choisir avant le {day(toChoose[0].w.expires_at ?? new Date().toISOString())}. Tu peux changer d&apos;avis tant que la réduction n&apos;est pas en cours d&apos;application.</p>
        </Panel>
      )}
      {codes.length > 0 && (
        <Panel title="Ton code de réduction Pro">
          {codes.map(({ w }) => <p key={w.id} className="text-sm text-encre/80" data-code-reduction>Saisis le code <code className="rounded bg-encre/10 px-2 py-1 font-mono font-semibold text-encre">{w.code}</code> au paiement de ton passage à Pro : {euros(w.amount)} seront déduits de ta première facture. Code à usage unique.</p>)}
        </Panel>
      )}

      <Panel title="Mes parrainages" hint={`${o.referrals.length}`}>
        {o.referrals.length ? (
          <ul className="divide-y divide-encre/10" data-parrainages>
            {o.referrals.map((r) => {
              const st = shownStatus(r);
              return (
                <li key={r.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6" data-parrainage-ligne={r.status}>
                  <div className="min-w-0">
                    <p className="font-semibold text-encre">{r.label}{r.test && <span className="ml-2 rounded-full bg-encre/10 px-2 py-0.5 text-xs font-medium text-encre/70">test</span>}</p>
                    <p className="text-sm text-encre/60">Inscrit le {day(r.signed_up_at)}{r.plan ? ` · offre ${PLAN_NAME[r.plan] ?? r.plan}` : r.path === "equipe" ? " · dans ton équipe" : ""}</p>
                    {st.detail && <p className="mt-1 text-sm text-encre/70">{st.detail}</p>}
                    {r.reward.length > 0 && <p className="mt-1 text-sm text-encre/80">Ta récompense : {r.reward.map((w) => `${rewardText(w)} (${REWARD_STATUS[w.status]})`).join(" · ")}</p>}
                  </div>
                  <span className={`inline-flex shrink-0 self-start rounded-full px-3 py-1 text-xs font-semibold ${TONE[st.tone]}`} data-statut>{st.label}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-encre/60" data-aucun-parrainage>Aucun parrainage pour le moment. Partage ton lien : chaque inscription apparaît ici, avec son avancement.</p>
        )}
      </Panel>

      <Panel title="Mes gains">
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5" data-gains>
          {([
            ["Parrainages validés", o.validated.toLocaleString("fr-FR")],
            ["Réductions appliquées", euros(o.totals.discount_applied_cents)],
            ["Réductions en attente", euros(o.totals.discount_pending_cents)],
            ["Jetons bonus reçus", o.totals.tokens.toLocaleString("fr-FR")],
            ["Crédits CRM bonus reçus", o.totals.credits.toLocaleString("fr-FR")],
          ] as const).map(([label, value]) => (
            <div key={label} className={box}>
              <dt className="text-xs font-semibold tracking-wide text-encre/55 uppercase">{label}</dt>
              <dd className="mt-1 font-display text-2xl text-encre tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <h3 className="mt-5 text-sm font-semibold text-encre">Historique</h3>
        {o.history.length ? (
          <ul className="mt-2 divide-y divide-encre/10 text-sm" data-historique>
            {o.history.map((h, i) => (
              <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2">
                <span className="text-encre/80">
                  {h.role === "invite" ? "Cadeau de bienvenue" : "Récompense de parrainage"} · {rewardText(h)}
                  {h.role === "parrain" && <span className="text-encre/55"> · {h.label}</span>}
                  {h.invoice && <span className="text-encre/55"> · facture de {euros(h.invoice.gross)} : {euros(h.invoice.paid)} prélevés</span>}
                </span>
                <span className="text-encre/60">{REWARD_STATUS[h.status]} · {day(h.at)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-encre/60">Aucun gain pour le moment.</p>
        )}
      </Panel>

      <Panel title="Les règles en bref">
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-encre/70" data-regles>
          <li>Un parrainage compte quand la personne invitée crée un nouveau compte avec ton lien, puis paie son premier abonnement{seats && seats > 1 ? ", ou rejoint ton équipe et s'en sert vraiment" : ""}.</li>
          <li>Ta récompense est validée {s.validation_days} jours après ce paiement, s&apos;il n&apos;a pas été remboursé entre-temps.</li>
          <li>Il faut un abonnement actif pour recevoir une récompense. {s.monthly_cap} parrainages récompensés au maximum par mois.</li>
          <li>On ne peut pas se parrainer soi-même, ni parrainer un compte qui existe déjà. Un compte n&apos;a qu&apos;un seul parrain.</li>
          <li>Les bonus sont valables {s.bonus_validity_months} mois, les réductions à utiliser sous {s.discount_validity_months} mois. Les récompenses ne sont ni remboursables ni convertibles en argent.</li>
          <li>Websolt peut annuler une récompense en cas d&apos;abus ou de paiement remboursé.</li>
        </ul>
      </Panel>
    </main>
  );
}
