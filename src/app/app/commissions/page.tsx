import type { Metadata } from "next";
import { LockedFeature, pageLock } from "@/components/billing/LockedFeature";
import { Empty, PageHead, Panel } from "@/components/app/CrmUi";
import { RatesForm } from "@/components/app/CrmSettingsForms";
import { withDefaults } from "@/lib/crm-auto";
import { crmData } from "@/lib/crm-data";
import { money, totals } from "@/lib/documents";

export const metadata: Metadata = { title: "Commissions" };

export default async function CommissionsPage() {
  const lock = await pageLock("team");
  if (lock) return <LockedFeature {...lock} />;
  const { repo, team, me, all } = await crmData();
  const [docs, raw] = await Promise.all([repo.listDocuments(), repo.getSettings()]);
  const rates = withDefaults(raw).commissions;
  const people = team ? team.members.map((m) => ({ id: m.userId, name: m.name })) : [{ id: "moi", name: "Moi" }];
  // Chaque facture payée revient au responsable du commerce ; le mois est celui où elle a été marquée payée.
  const lines = docs
    .filter((d) => d.kind === "facture" && d.status === "paye")
    .map((d) => {
      const p = all.find((x) => x.id === d.prospectId);
      const who = team ? (p?.assignedTo && people.some((x) => x.id === p.assignedTo) ? p.assignedTo : "") : "moi";
      return { month: d.updatedAt.slice(0, 7), who, ht: totals(d.data).ht, number: d.number, client: d.data.client.name };
    })
    .sort((a, b) => b.month.localeCompare(a.month));
  const months = [...new Set(lines.map((l) => l.month))];
  const sum = (m: string, who: string) => lines.filter((l) => l.month === m && l.who === who).reduce((a, l) => a + l.ht, 0);
  const cols = [...people, ...(lines.some((l) => !l.who) ? [{ id: "", name: "Non attribué" }] : [])];
  const monthLabel = (m: string) => new Date(`${m}-15T12:00:00`).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });

  return (
    <div className="cp-page mx-auto max-w-[84rem] px-4 py-6 sm:px-8 sm:py-9">
      <PageHead title="Commissions" sub="Sur l'encaissé hors taxes, par commercial et par mois. Calcul indicatif, à valider avant tout versement." />
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4" data-commissions>
          {months.length ? months.map((m) => (
            <section key={m} className="overflow-x-auto rounded-2xl border border-encre/10 bg-white">
              <h2 className="border-b border-encre/10 px-5 py-3 font-semibold text-encre capitalize">{monthLabel(m)}</h2>
              <table className="w-full text-left text-sm">
                <thead className="text-xs font-semibold tracking-wide text-encre/55 uppercase"><tr><th className="px-5 py-2">Commercial</th><th className="px-3">Encaissé HT</th><th className="px-3">Taux</th><th className="px-3">Commission</th></tr></thead>
                <tbody>
                  {cols.map((c) => {
                    const ht = sum(m, c.id);
                    if (!ht) return null;
                    const rate = rates[c.id] ?? 0;
                    return (
                      <tr key={c.id} className="border-t border-encre/5">
                        <td className="px-5 py-2.5 font-semibold text-encre">{c.name}</td>
                        <td className="px-3 tabular-nums">{money(ht)}</td>
                        <td className="px-3 tabular-nums">{c.id ? `${rate} %` : "—"}</td>
                        <td className="px-3 font-semibold tabular-nums text-sauge">{c.id ? money(Math.round(ht * rate) / 100) : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="border-t border-encre/5 px-5 py-2 text-xs text-encre/55">{lines.filter((l) => l.month === m).map((l) => `${l.number} (${l.client || "client"})`).join(" · ")}</p>
            </section>
          )) : <Empty>Aucun paiement encaissé pour l&apos;instant. Les commissions apparaissent dès qu&apos;une facture est marquée payée.</Empty>}
        </div>
        <Panel title="Taux par commercial" hint="en % de l'encaissé HT">
          <RatesForm people={people} rates={rates} canEdit={!team || me?.role === "admin"} />
        </Panel>
      </div>
    </div>
  );
}
