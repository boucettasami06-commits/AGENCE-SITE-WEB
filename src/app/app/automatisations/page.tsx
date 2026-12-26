import type { Metadata } from "next";
import { LockedFeature, pageLock } from "@/components/billing/LockedFeature";
import Link from "next/link";
import { Empty, PageHead, Panel } from "@/components/app/CrmUi";
import { AutomationsForm } from "@/components/app/CrmSettingsForms";
import { fmtDue, RULE_KEYS, RULES, withDefaults } from "@/lib/crm-auto";
import { billingView } from "@/lib/billing/server";
import { automationAllowed, requiredPlan } from "@/lib/billing/plans";
import { crmData } from "@/lib/crm-data";
import type { AutomationRule } from "@/lib/types";

export const metadata: Metadata = { title: "Automatisations" };

export default async function AutomationsPage() {
  const lock = await pageLock("automations");
  if (lock) return <LockedFeature {...lock} />;
  const { repo, team, me, session } = await crmData();
  const view = await billingView(repo, session);
  // Offre « relances » : les règles des devis et factures restent visibles mais verrouillées.
  const locked = view.enforced
    ? Object.fromEntries(RULE_KEYS.filter((k) => !automationAllowed(view.plan, k)).map((k) => [k, requiredPlan(view.plans, { feature: "quotes" })?.name ?? "supérieure"]))
    : {};
  const settings = withDefaults(await repo.getSettings());
  const auto = (await repo.listReminders()).filter((r) => r.autoKey).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 20);
  return (
    <div className="cp-page mx-auto max-w-[84rem] px-4 py-6 sm:px-8 sm:py-9">
      <PageHead title="Automatisations" sub="Des rappels créés tout seuls. Rien n'est jamais envoyé aux clients." />
      <p className="mt-3 max-w-3xl text-sm text-encre/60">
        Les règles s&apos;exécutent une fois par jour, à la première ouverture de la page <Link href="/app/aujourdhui" className="font-semibold text-cuivre-800 underline">Aujourd&apos;hui</Link>
        {settings.lastAutoRun ? ` (dernière exécution le ${settings.lastAutoRun.split("-").reverse().join("/")})` : ""}. Chaque rappel n&apos;est créé qu&apos;une fois.
      </p>
      <div className="mt-6"><AutomationsForm rules={settings.automations} canEdit={!team || me?.role === "admin"} locked={locked} /></div>
      <Panel title="Derniers rappels automatiques" className="mt-6">
        {auto.length ? (
          <ul>
            {auto.map((r) => (
              <li key={r.id} className="flex flex-wrap items-baseline gap-x-3 border-b border-encre/5 py-2.5 text-sm last:border-0">
                <span className={`font-semibold ${r.done ? "text-encre/45 line-through" : "text-encre"}`}>{r.title}</span>
                <span className="text-xs text-encre/55">{RULES[r.autoKey!.split(":")[0] as AutomationRule]?.label ?? "Automatisation"} · pour {fmtDue(r.dueAt)}</span>
              </li>
            ))}
          </ul>
        ) : <Empty>Aucun rappel automatique pour l&apos;instant.</Empty>}
      </Panel>
    </div>
  );
}
