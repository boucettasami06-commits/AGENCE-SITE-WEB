import { Kpi, Panel } from "@/components/app/CrmUi";
import type { ReferralAdmin } from "@/lib/referral/server";
import { euros, PLAN_NAME, REWARD_STATUS, rewardText } from "@/lib/referral/view";
import { CancelButton, ReferralSettingsForm } from "./AdminForms";

const n = (x: number) => x.toLocaleString("fr-FR");
const when = (iso: string) => new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
const STATUS: Record<string, string> = { inscrit: "inscrit", paiement_attente: "paiement en attente", confirme: "en validation", valide: "validé", annule: "annulé" };
const FLAG: Record<string, string> = { meme_connexion: "même connexion que le parrain", serie: "inscriptions en série", remboursement: "paiement remboursé" };
const ACTION: Record<string, string> = { reglages: "Réglages modifiés", annulation_parrainage: "Parrainage annulé", annulation_recompense: "Récompense annulée" };

/** Administration du parrainage : chiffres, réglages, liste avec signaux suspects, annulations tracées, journal. */
export function ReferralAdminSection({ data }: { data: ReferralAdmin }) {
  const t = data.totals;
  return (
    <>
      <Panel title="Parrainage" hint={data.settings.enabled ? "programme ouvert" : "programme en pause"} id="parrainage">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" data-parrainage-totaux>
          <Kpi label="Parrainages" value={n(t.referrals)} hint={`${n(t.validated)} validés · ${n(t.canceled)} annulés`} />
          <Kpi label="Réductions accordées" value={euros(t.discount_applied_cents)} hint={`${euros(t.discount_pending_cents)} en attente`} />
          <Kpi label="Bonus distribués" value={`${n(t.tokens)} / ${n(t.credits)}`} hint="jetons / crédits CRM" />
          <Kpi label="À surveiller" value={n(t.flagged)} hint="parrainages avec un signal" tone={t.flagged ? "alerte" : undefined} />
        </div>
        <p className="mt-2 text-xs text-encre/50">Les parrainages de test de l&apos;environnement bêta ne sont pas comptés dans ces chiffres.</p>
        <div className="mt-5"><ReferralSettingsForm settings={data.settings} /></div>
      </Panel>

      <Panel title="Parrainages" hint={`${data.referrals.length} derniers`}>
        {data.referrals.length ? (
          <ul className="divide-y divide-encre/10 text-sm" data-parrainage-liste>
            {data.referrals.map((r) => (
              <li key={r.id} className="space-y-1 py-3">
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-semibold text-encre">{r.referrer ?? "parrain supprimé"}</span>
                  <span className="text-encre/50">→</span>
                  <span className="text-encre/80">{r.label}</span>
                  <span className="rounded-full bg-encre/10 px-2 py-0.5 text-xs font-semibold text-encre">{STATUS[r.status] ?? r.status}</span>
                  {r.test && <span className="rounded-full bg-encre/10 px-2 py-0.5 text-xs text-encre/70">test</span>}
                  {r.flags.map((f) => <span key={f} className="rounded-full bg-alerte/10 px-2 py-0.5 text-xs font-semibold text-alerte" data-signal>{FLAG[f] ?? f}</span>)}
                </p>
                <p className="text-encre/60">
                  {when(r.signed_up_at)} · {r.path === "equipe" ? "a rejoint l'équipe du parrain" : r.plan ? `offre ${PLAN_NAME[r.plan] ?? r.plan}` : "pas encore abonné"}
                  {r.cancel_reason ? ` · ${r.cancel_reason}` : r.note ? ` · ${r.note}` : ""}
                </p>
                {r.rewards.length > 0 && (
                  <ul className="space-y-1 pl-3 text-encre/75">
                    {r.rewards.map((w) => (
                      <li key={w.id} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span>{w.role === "parrain" ? "Parrain" : "Personne invitée"} · {rewardText(w)} · {REWARD_STATUS[w.status as keyof typeof REWARD_STATUS] ?? w.status}{w.posted ? " · envoyée au prestataire de paiement" : ""}</span>
                        {w.status !== "annulee" && w.status !== "expiree" && w.status !== "appliquee" && <CancelButton reward={w.id} label="Annuler cette récompense" />}
                      </li>
                    ))}
                  </ul>
                )}
                {r.status !== "annule" && <CancelButton referral={r.id} label="Annuler ce parrainage" />}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-encre/60">Aucun parrainage enregistré.</p>
        )}
      </Panel>

      <Panel title="Journal du parrainage" hint="réglages et annulations">
        {data.audit.length ? (
          <ul className="space-y-1.5 text-sm text-encre/75" data-parrainage-journal>
            {data.audit.map((a, i) => (
              <li key={i}>{when(a.at)} · {ACTION[a.action] ?? a.action}{a.by ? ` par ${a.by}` : ""}{typeof a.detail.motif === "string" ? ` · motif : ${a.detail.motif}` : ""}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-encre/60">Aucune opération d&apos;administration pour le moment.</p>
        )}
      </Panel>
    </>
  );
}
