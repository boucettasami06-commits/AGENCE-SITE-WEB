import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Kpi, PageHead, Panel } from "@/components/app/CrmUi";
import { btn } from "@/components/ui/styles";
import { adminErrors, billingAdmin } from "@/lib/billing/admin";
import { config } from "@/lib/config";
import { TERMS_DRAFT } from "@/lib/legal/terms";
import { ROUTINE, SERVICES, type ServiceId } from "@/lib/maintenance";

export const metadata: Metadata = { title: "Maintenance", robots: { index: false } };
export const dynamic = "force-dynamic";

const on = (...names: string[]) => names.every((n) => Boolean(process.env[n]?.trim()));

/** Maintenance de Websolt : services utilisés, réglages en place, que faire en cas de panne. Réservé aux administrateurs. */
export default async function MaintenancePage() {
  const admin = await billingAdmin();
  if (!admin) notFound();
  const errors = await adminErrors(admin.db).catch(() => null);
  // Présence des réglages seulement : aucune clé n'est lue ni affichée.
  const ready: Record<ServiceId, boolean | null> = {
    github: null,
    // Websolt tourne sur Vercel : la page affichée en est la preuve. Le jeton de relevé des dépenses se voit dans « Coûts ».
    vercel: true,
    supabase: true,
    google: on("GOOGLE_PLACES_API_KEY"),
    whop: on("WHOP_API_KEY", "WHOP_ACCOUNT_ID", "WHOP_WEBHOOK_SECRET"),
    mail: on("RESEND_API_KEY", "MAIL_FROM"),
    anthropic: on("ANTHROPIC_API_KEY"),
    domaine: null,
  };
  const open: [string, boolean, string][] = [
    ["Adresse d'assistance", Boolean(config.contactEmail), "Sans elle, vos utilisateurs n'ont aucun moyen de vous écrire (CONTACT_EMAIL)."],
    ["Conditions générales relues", !TERMS_DRAFT, "Elles sont encore marquées comme projet : à faire valider par un juriste avant de vendre."],
    ["Abonnements ouverts", on("BILLING_ENABLED"), "Les offres ne s'appliquent pas encore aux vrais comptes (BILLING_ENABLED)."],
  ];
  const missing = open.filter(([, ok]) => !ok).length;
  return (
    <main className="mx-auto max-w-6xl space-y-6 px-5 py-8 lg:px-10" data-maintenance>
      <PageHead title="Maintenance" sub="Les services qui font tourner Websolt, leur état et la marche à suivre en cas de panne." />
      <div className="grid gap-3 sm:grid-cols-3">
        <Kpi label="Pannes en cours" value={errors ? errors.length : "—"} hint={errors ? "journal des erreurs" : "journal illisible"} tone={errors?.length ? "alerte" : undefined} href="/app/admin" />
        <Kpi label="Avant l'ouverture" value={missing} hint={`point${missing > 1 ? "s" : ""} à régler`} tone={missing ? "alerte" : "ok"} />
        <Kpi label="Services à relier" value={Object.values(ready).filter((x) => x === false).length} hint="voir le détail plus bas" />
      </div>

      <Panel title="Avant d'ouvrir les abonnements">
        <ul className="space-y-3">
          {open.map(([l, ok, why]) => (
            <li key={l} className="flex gap-3"><span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-xs font-bold ${ok ? "bg-sauge text-white" : "ring-1 ring-encre/30"}`} aria-label={ok ? "Fait" : "À faire"}>{ok ? "✓" : ""}</span><div><p className="font-semibold text-encre">{l}</p>{!ok && <p className="text-sm text-encre/70">{why}</p>}</div></li>
          ))}
        </ul>
      </Panel>

      <section>
        <h2 className="mb-3 text-xl font-semibold text-encre">Services</h2>
        <ul className="grid gap-4 lg:grid-cols-2">
          {SERVICES.map((s) => (
            <li key={s.id} className="rounded-2xl border border-encre/10 bg-white p-5" data-service={s.id}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold text-encre">{s.name}</h3>
                {ready[s.id] !== null && <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${ready[s.id] ? "bg-sauge/20 text-sauge" : "bg-encre/10 text-encre/70"}`}>{s.id === "supabase" || s.id === "vercel" ? "Répond" : ready[s.id] ? "Réglages présents" : "Non relié"}</span>}
              </div>
              <p className="mt-1 text-encre/80">{s.role}</p>
              <p className="mt-3 text-sm text-encre/75"><strong className="font-semibold text-encre">S&apos;il tombe :</strong> {s.down}</p>
              <p className="mt-1.5 text-sm text-encre/75"><strong className="font-semibold text-encre">À surveiller :</strong> {s.watch}</p>
              <div className="mt-4 flex flex-wrap gap-2">{s.links.map(([l, url]) => <a key={url} href={url} target="_blank" rel="noreferrer" className={btn.small}>{l}</a>)}</div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-encre/60">« Réglages présents » veut dire que les clés sont enregistrées, pas que le service a été testé. Les dépenses de chaque service sont dans <Link href="/app/admin/couts" className="font-semibold text-cuivre-800 underline">Coûts</Link>.</p>
      </section>

      <Panel title="Entretien régulier">
        <div className="grid gap-6 md:grid-cols-3">
          {ROUTINE.map((r) => <div key={r.when}><h3 className="font-semibold text-encre">{r.when}</h3><ul className="mt-2 list-disc space-y-1.5 pl-5 text-encre/80">{r.tasks.map((t) => <li key={t}>{t}</li>)}</ul></div>)}
        </div>
      </Panel>
    </main>
  );
}
