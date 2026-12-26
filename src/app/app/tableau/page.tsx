import type { Metadata } from "next";
import Link from "next/link";
import { LockedFeature, pageLock } from "@/components/billing/LockedFeature";
import { Bars, Chapter, Empty, Kpi } from "@/components/app/CrmUi";
import { GoalHero } from "@/components/app/GoalHero";
import { GoalNote } from "@/components/app/GoalNote";
import { Pipeline } from "@/components/app/Pipeline";
import { Timeline } from "@/components/app/Timeline";
import { StageName } from "@/components/app/Stages";
import { btn, STATUS_STYLE } from "@/components/ui/styles";
import { CALL_RESULTS } from "@/lib/crm";
import { allCalls, crmData, dayOffset, isOpen } from "@/lib/crm-data";
import { money, totals } from "@/lib/documents";
import { formatMoney, monthProgress, recommend } from "@/lib/goals";
import { historyEntries } from "@/lib/history";
import { isFresh } from "@/lib/types";

export const metadata: Metadata = { title: "Tableau de bord" };

const NO_CONTACT = ["Pas de réponse", "Messagerie", "Mauvais numéro"];
const res = (v: string) => `/app/communications?type=appel&jours=30&resultat=${encodeURIComponent(v)}`;
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)} %` : "—");
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n > 1 ? many : one}`;

/**
 * Le tableau de bord, composé comme une double page : l'objectif du mois en une, puis les chapitres.
 * Mêmes calculs que Websolt ; l'objectif suit la même règle d'accès que la page « Objectifs ».
 */
export default async function BoardPage() {
  const lock = await pageLock("stats");
  if (lock) return <LockedFeature {...lock} />;
  const { all, mine, team, repo, nameOf, stages, today } = await crmData();
  const goalLock = await pageLock("business_plan");
  const [docs, goals, reminders] = await Promise.all([repo.listDocuments(), goalLock ? null : repo.getGoals().catch(() => null), repo.listReminders().catch(() => [])]);
  const calls = allCalls(all);
  const since = dayOffset(-30);
  const recent = calls.filter((c) => c.at >= since);
  const reached = recent.filter((c) => !NO_CONTACT.includes(c.result));
  const rdv = recent.filter((c) => c.result === "RDV fixé").length;
  const quotes = docs.filter((d) => d.kind === "devis");
  const sent = quotes.filter((d) => d.status !== "brouillon");
  const accepted = quotes.filter((d) => d.status === "accepte");
  const paid = docs.filter((d) => d.kind === "facture" && d.status === "paye");
  const cash = paid.reduce((s, d) => s + totals(d.data).ht, 0);
  const waiting = docs.filter((d) => d.kind === "facture" && d.status === "envoye").reduce((s, d) => s + d.total, 0);

  // Appels par jour sur 14 jours.
  const days = Array.from({ length: 14 }, (_, i) => dayOffset(i - 13).slice(0, 10));
  const perDay = days.map((d) => ({ d, n: calls.filter((c) => c.at.slice(0, 10) === d).length }));
  const maxDay = Math.max(1, ...perDay.map((x) => x.n));

  const members = team?.members.map((m) => {
    const own = all.filter((p) => p.assignedTo === m.userId);
    const mc = recent.filter((c) => c.by === m.name);
    return { name: m.name, open: own.filter(isOpen).length, calls: mc.length, rdv: mc.filter((c) => c.result === "RDV fixé").length, won: own.filter((p) => p.status === "client").length };
  });

  // Prospects à appeler d'abord : même classement que la page « Objectifs ».
  const picks = mine
    .filter(isFresh)
    .map((p) => ({ p, score: recommend(p, goals).score }))
    .sort((a, b) => b.score - a.score || b.p.createdAt.localeCompare(a.p.createdAt))
    .slice(0, 8);
  const history = historyEntries(all, docs, reminders);

  const month = monthProgress(docs, goals?.monthly ?? 0, today);
  const m = (n: number) => formatMoney(n, goals?.currency ?? "EUR");
  const monthName = new Date(`${today}T12:00:00Z`).toLocaleDateString("fr-FR", { month: "long", timeZone: "UTC" });
  const title = <h1 className="ws-libre text-2xl font-semibold tracking-[-0.03em] text-encre">Tableau de bord <span className="font-normal text-encre/60">· {goals ? `objectif de ${monthName}` : monthName}</span></h1>;

  return (
    <div className="px-[var(--marge)] pt-6 pb-24" data-tableau>
      {goals ? (
        <GoalHero
          title={title}
          action={<Link href="/app/objectifs" className="text-sm font-semibold text-cuivre-800 underline-offset-4 hover:underline">Voir le plan pour l&apos;atteindre →</Link>}
          cash={month.cash}
          goal={goals.monthly}
          expected={month.expected}
          money={m}
          note={<GoalNote cash={month.cash} goal={goals.monthly} avg={goals.avgPrice} expected={month.expected} m={m} />}
          source={<>Encaissé ce mois-ci d&apos;après vos factures marquées « payée » ({plural(month.paidMonth.length, "facture")}), hors taxes.</>}
        />
      ) : (
        <section>
          {title}
          <p className="mt-6 max-w-4xl font-display text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.9]! text-balance text-encre">{goalLock ? "Vos chiffres, à partir des appels, devis et factures enregistrés." : "Combien voulez-vous gagner par mois ?"}</p>
          {!goalLock && (
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link href="/app/objectifs/modifier" className={btn.copper}>Fixer mon objectif</Link>
              <p className="max-w-md text-[15px] leading-snug text-encre/80">Websolt calcule les appels, rendez-vous et devis nécessaires, et vous montre chaque jour quoi faire.</p>
            </div>
          )}
        </section>
      )}

      <div className="mt-20 space-y-20">
        <Chapter title="Prospection" hint="Appels et rendez-vous des 30 derniers jours.">
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-x-6 xl:grid-cols-4">
            <Kpi href="/app/prospects?statut=en_cours" label="Prospects en cours" value={all.filter(isOpen).length} hint={`${all.length} au total`} />
            <Kpi href="/app/communications?type=appel&jours=30" label="Appels (30 jours)" value={recent.length} hint={`${calls.length} depuis le début`} />
            <Kpi href="/app/communications?type=appel&jours=30" label="Taux de contact" value={pct(reached.length, recent.length)} hint="Appels où quelqu'un a répondu" />
            <Kpi href={res("RDV fixé")} label="RDV fixés (30 jours)" value={rdv} hint={`${pct(rdv, reached.length)} des contacts`} />
          </div>
        </Chapter>

        <Chapter title="Ventes" hint={team ? "Devis et factures de l'équipe, depuis le début." : "Vos devis et factures, depuis le début."}>
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-x-6 xl:grid-cols-4">
            <Kpi href="/app/documents?type=devis&etat=envoyes" label="Devis envoyés" value={sent.length} hint={`${quotes.length - sent.length} en brouillon`} />
            <Kpi href="/app/documents?type=devis&etat=accepte" label="Devis acceptés" value={accepted.length} hint={`${pct(accepted.length, sent.length)} des envoyés`} />
            <Kpi href="/app/documents?type=facture&etat=paye" label="Encaissé HT" value={money(cash)} hint={`${paid.length} facture${paid.length > 1 ? "s" : ""} payée${paid.length > 1 ? "s" : ""}`} />
            <Kpi href="/app/documents?type=facture&etat=envoye" label="En attente de paiement" value={money(waiting)} hint="Factures envoyées, TTC" />
          </div>
        </Chapter>

        <Pipeline rows={stages.map((s) => ({ id: s.id, label: s.label, value: all.filter((p) => p.status === s.id).length, href: s.id === "client" ? "/app/clients" : `/app/prospects?statut=${s.id}` }))} />

        <Chapter title="À appeler" hint={goals?.cities.length ? "Jamais contactés, vos villes et vos métiers d'abord." : "Jamais contactés, les plus prometteurs d'abord."} href="/app/prospects" cta="Tous les prospects">
          {picks.length ? (
            <ul className="border-t border-encre/15" data-a-appeler>
              {picks.map(({ p }) => (
                <li key={p.id} className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 border-b border-encre/15 py-3 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1.3fr)_9.5rem_7.5rem_auto]">
                  <Link href={`/app/prospects/${p.id}`} className="truncate text-lg leading-tight font-semibold tracking-[-0.02em] text-encre transition-colors hover:text-cuivre">{p.name}</Link>
                  <span className="col-start-1 truncate text-[15px] text-encre/80 md:col-start-auto">{[p.activity, p.city].filter(Boolean).join(", ")}</span>
                  <span className="hidden text-[15px] whitespace-nowrap text-encre tabular-nums md:block">{p.phone ?? "—"}</span>
                  <span className="hidden md:block"><span className={`inline-block px-2 py-0.5 text-[13px] font-medium ${STATUS_STYLE[p.status]}`}><StageName id={p.status} /></span></span>
                  <Link href={`/app/appels?p=${p.id}`} className={`${btn.small} col-start-2 row-span-2 row-start-1 md:col-start-auto md:row-span-1 md:row-start-auto`}>Appeler</Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>Aucun prospect à contacter pour l&apos;instant. <Link href="/app/explorer" className="font-semibold text-cuivre-800 underline underline-offset-4">Trouver des commerces</Link></Empty>
          )}
        </Chapter>

        <Chapter title="Activité récente" hint="Appels, notes, devis, factures et relances." href="/app/communications" cta="Tout l'historique">
          {history.length ? <Timeline entries={history.slice(0, 12)} today={today} /> : <Empty>Aucun échange enregistré pour l&apos;instant. Notez vos appels depuis la fiche d&apos;un prospect ou la page Appels.</Empty>}
        </Chapter>

        <Chapter title="Appels" hint="Par jour sur 14 jours, puis par résultat sur 30 jours.">
          <div className="grid gap-x-10 gap-y-10 xl:grid-cols-2">
            <div className="flex h-60 items-end gap-1 border-b border-encre" role="img" aria-label={`Nombre d'appels par jour sur 14 jours : ${perDay.map((x) => `${x.d.slice(8)} : ${x.n}`).join(", ")}`}>
              {perDay.map((x, i) => (
                <div key={x.d} className="flex h-full flex-1 flex-col justify-end text-[13px] tabular-nums" title={`${x.d} : ${x.n} appel${x.n > 1 ? "s" : ""}`}>
                  <span className="pb-1 font-semibold text-encre">{x.n || ""}</span>
                  <span className={`ws-colonne block w-full ${x.d === today ? "bg-cuivre" : "bg-encre"}`} style={{ height: `${(x.n / maxDay) * 170}px`, animationDelay: `${i * 25}ms` }} />
                  <span className="pt-1.5 pb-1 text-encre/60">{x.d.slice(8)}</span>
                </div>
              ))}
            </div>
            <div>
              {recent.length ? <Bars color="bg-encre" rows={CALL_RESULTS.map((r) => ({ label: r.v, value: recent.filter((c) => c.result === r.v).length, href: res(r.v) })).filter((r) => r.value)} /> : <Empty>Aucun appel enregistré sur la période.</Empty>}
            </div>
          </div>
        </Chapter>

        <Chapter title="Par membre" hint="30 derniers jours.">
          {members?.length ? (
            <table className="w-full text-left text-[15px]">
              <thead className="text-[13px] text-encre/70"><tr className="border-b border-encre [&>th]:pb-2 [&>th]:font-medium"><th>Membre</th><th>En cours</th><th>Appels</th><th>RDV</th><th>Signés</th></tr></thead>
              <tbody>
                {members.map((x) => (
                  <tr key={x.name} className="border-b border-encre/15"><td className="py-3 text-lg font-semibold tracking-[-0.02em] text-encre">{x.name}</td><td className="tabular-nums">{x.open}</td><td className="tabular-nums">{x.calls}</td><td className="tabular-nums">{x.rdv}</td><td className="tabular-nums">{x.won}</td></tr>
                ))}
              </tbody>
            </table>
          ) : <Empty>Créez une équipe pour comparer les chiffres par membre.</Empty>}
          {members && all.some((p) => !p.assignedTo) && <p className="mt-3 text-[13px] text-encre/60">{all.filter((p) => !p.assignedTo).length} prospect(s) non attribué(s) à {nameOf(null) ?? "un membre"}.</p>}
        </Chapter>
      </div>
    </div>
  );
}
