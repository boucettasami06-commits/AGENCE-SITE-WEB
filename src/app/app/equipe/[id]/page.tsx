import type { Metadata } from "next";
import { ACTIVE_STATUSES, isFresh } from "@/lib/types";
import { LockedFeature, pageLock } from "@/components/billing/LockedFeature";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Empty, Kpi, PageHead, Panel } from "@/components/app/CrmUi";
import { StageName } from "@/components/app/Stages";
import { STATUS_STYLE } from "@/components/ui/styles";
import { fmtWhen, nextState } from "@/lib/crm";
import { fmtDue } from "@/lib/crm-auto";
import { allCalls, crmData, dayOffset } from "@/lib/crm-data";
import { DOC_LABEL, DOC_STATUS, money } from "@/lib/documents";
import type { Prospect } from "@/lib/types";
import { BackButton } from "@/components/ui/BackButton";

export const metadata: Metadata = { title: "Membre de l'équipe" };

/** La page d'un membre : ses chiffres, ses dossiers par situation, son agenda, ses rappels et son activité récente. */
export default async function MemberPage({ params }: PageProps<"/app/equipe/[id]">) {
  const lock = await pageLock("team");
  if (lock) return <LockedFeature {...lock} />;
  const { id } = await params;
  const { all, team, repo, today, session } = await crmData();
  const m = team?.members.find((x) => x.userId === id);
  if (!team || !m) notFound();
  const [docs, reminders] = await Promise.all([repo.listDocuments().catch(() => []), repo.listReminders().catch(() => [])]);

  const mine = all.filter((p) => p.assignedTo === m.userId);
  const calls = allCalls(all).filter((c) => c.by === m.name);
  const weekAgo = dayOffset(-7);
  const mineIds = new Set(mine.map((p) => p.id));
  const myDocs = docs.filter((d) => d.prospectId && mineIds.has(d.prospectId));
  const waitingIds = new Set(myDocs.filter((d) => d.kind === "devis" && d.status === "envoye").map((d) => d.prospectId));
  const paid = myDocs.filter((d) => d.kind === "facture" && d.status === "paye");

  const groups: { key: string; title: string; hint: string; list: Prospect[] }[] = [
    { key: "attente", title: "En attente de réponse", hint: "Devis envoyé, pas encore de réponse", list: mine.filter((p) => waitingIds.has(p.id) && p.status !== "client" && p.status !== "pas_interesse") },
    { key: "encours", title: "En cours", hint: "Déjà contactés, dossier ouvert", list: mine.filter((p) => ACTIVE_STATUSES.includes(p.status) && !waitingIds.has(p.id)) },
    { key: "jamais", title: "Jamais appelés", hint: "Nouveaux et à contacter", list: mine.filter(isFresh) },
    { key: "payes", title: "Clients signés", hint: "Devenus clients", list: mine.filter((p) => p.status === "client") },
    { key: "perdus", title: "Refusés", hint: "À ne plus relancer", list: mine.filter((p) => p.status === "pas_interesse") },
  ];
  const agenda = mine
    .map((p) => ({ p, n: nextState(p, today) }))
    .filter((x): x is { p: Prospect; n: NonNullable<ReturnType<typeof nextState>> } => Boolean(x.n))
    .sort((a, b) => `${a.n.date}${a.n.time ?? ""}`.localeCompare(`${b.n.date}${b.n.time ?? ""}`));
  const todo = reminders.filter((r) => r.assignedTo === m.userId && !r.done).sort((a, b) => a.dueAt.localeCompare(b.dueAt));
  const feed = [
    ...calls.slice(0, 40).map((c) => ({ at: c.at, title: c.result, sub: c.note, p: c.prospect as Prospect | null })),
    ...myDocs.map((d) => ({ at: d.createdAt, title: `${DOC_LABEL[d.kind]} ${d.number} · ${DOC_STATUS[d.status]}`, sub: money(d.total), p: all.find((p) => p.id === d.prospectId) ?? null })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 30);

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8" data-membre>
      <BackButton href="/app/equipe" />
      <div className="mt-3">
        <PageHead title={m.name} sub={`${m.role === "admin" ? "Responsable de l'équipe" : "Prospecteur"}${m.userId === session.ownerId ? " · c'est vous" : ""}`}>
          <Link href={`/app/prospects?membre=${m.userId}`} className="rounded-full border border-encre/15 bg-white px-4 py-2 text-sm font-semibold text-encre hover:border-encre/40">Voir ses prospects</Link>
        </PageHead>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi href="/app/communications?type=appel&jours=7" label="Appels cette semaine" value={calls.filter((c) => c.at.slice(0, 10) >= weekAgo).length} hint={`${calls.length} depuis le début`} />
        <Kpi href={`/app/prospects?membre=${m.userId}&statut=en_cours`} label="Dossiers ouverts" value={mine.filter((p) => p.status !== "client" && p.status !== "pas_interesse").length} hint={`${mine.length} prospects attribués`} />
        <Kpi href="#agenda" label="En retard" value={agenda.filter((x) => x.n.late).length} hint="Étapes dépassées" tone={agenda.some((x) => x.n.late) ? "alerte" : undefined} />
        <Kpi href="/app/documents?type=facture&etat=paye" label="Encaissé HT" value={money(paid.reduce((s, d) => s + d.total, 0))} hint={`${paid.length} facture${paid.length > 1 ? "s" : ""} payée${paid.length > 1 ? "s" : ""}`} tone={paid.length ? "ok" : undefined} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {groups.map((g) => (
            <Panel key={g.key} title={`${g.title} · ${g.list.length}`} hint={g.hint}>
              {g.list.length ? (
                <ul>
                  {g.list.slice(0, 25).map((p) => {
                    const n = nextState(p, today);
                    return (
                      <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-encre/5 py-2.5 text-sm last:border-0">
                        <Link href={`/app/prospects/${p.id}`} className="min-w-0 flex-1 truncate font-semibold text-encre hover:underline">{p.name}</Link>
                        <span className="text-xs text-encre/55">{p.activity} · {p.city}</span>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${STATUS_STYLE[p.status]}`}><StageName id={p.status} /></span>
                        {n && <span className={`text-xs whitespace-nowrap ${n.late ? "font-semibold text-alerte" : "text-encre/60"}`}>{n.type} · {fmtWhen(n.date, n.time, today)}</span>}
                      </li>
                    );
                  })}
                  {g.list.length > 25 && <li className="pt-2 text-xs text-encre/50">… et {g.list.length - 25} autres</li>}
                </ul>
              ) : <Empty>Aucun dossier ici.</Empty>}
            </Panel>
          ))}
        </div>
        <div className="space-y-6">
          <Panel id="agenda" title="Son agenda" hint="Prochaines étapes">
            {agenda.length ? (
              <ul>
                {agenda.slice(0, 12).map(({ p, n }) => (
                  <li key={p.id} className="border-b border-encre/5 py-2.5 text-sm last:border-0">
                    <p className={`text-xs font-semibold ${n.late ? "text-alerte" : "text-cuivre-800"}`}>{n.type} · {fmtWhen(n.date, n.time, today)}</p>
                    <Link href={`/app/prospects/${p.id}`} className="font-semibold text-encre hover:underline">{p.name}</Link>
                  </li>
                ))}
              </ul>
            ) : <Empty>Rien de planifié.</Empty>}
          </Panel>
          <Panel title="Ses rappels" hint="À faire">
            {todo.length ? (
              <ul>
                {todo.slice(0, 12).map((r) => (
                  <li key={r.id} className="border-b border-encre/5 py-2.5 text-sm last:border-0">
                    <p className="font-semibold text-encre">{r.title}</p>
                    <p className="text-xs text-encre/55">pour {fmtDue(r.dueAt)}</p>
                  </li>
                ))}
              </ul>
            ) : <Empty>Aucun rappel en attente.</Empty>}
          </Panel>
          <Panel title="Activité récente" hint="Appels, remarques, devis">
            {feed.length ? (
              <ul>
                {feed.map((f, i) => (
                  <li key={i} className="border-b border-encre/5 py-2.5 text-sm last:border-0">
                    <p className="text-xs text-encre/50">{new Date(f.at).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" })} · {f.title}</p>
                    {f.p ? <Link href={`/app/prospects/${f.p.id}`} className="font-semibold text-encre hover:underline">{f.p.name}</Link> : null}
                    {f.sub && <p className="text-xs text-encre/60">{f.sub}</p>}
                  </li>
                ))}
              </ul>
            ) : <Empty>Pas encore d&apos;activité.</Empty>}
          </Panel>
        </div>
      </div>
    </div>
  );
}
