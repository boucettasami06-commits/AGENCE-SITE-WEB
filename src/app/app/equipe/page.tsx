import type { Metadata } from "next";
import { LockedFeature, pageLock } from "@/components/billing/LockedFeature";
import { headers } from "next/headers";
import { IssuerForm } from "@/components/app/IssuerForm";
import { TeamPanel } from "@/components/app/TeamPanel";
import { EMPTY_ISSUER } from "@/lib/documents";
import { mailEnabled } from "@/lib/mail";
import { getRepo } from "@/lib/session";
import { STATUSES } from "@/lib/types";

export const metadata: Metadata = { title: "Équipe" };

export default async function TeamPage({ searchParams }: PageProps<"/app/equipe">) {
  const lock = await pageLock("team");
  if (lock) return <LockedFeature {...lock} />;
  const { session, repo } = await getRepo();
  const [team, prospects, sp, saved] = await Promise.all([repo.getTeam(), repo.listProspects(), searchParams, repo.getIssuer()]);
  const issuer = saved ?? { ...EMPTY_ISSUER, email: session.email ?? "" };
  const admin = !team || team.members.find((m) => m.userId === session.ownerId)?.role === "admin";
  const h = await headers();
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    `${h.get("x-forwarded-proto") ?? "http"}://${h.get("x-forwarded-host") ?? h.get("host")}`;

  const count = (userId: string | null) => {
    const mine = prospects.filter((p) => p.assignedTo === userId);
    return { total: mine.length, byStatus: Object.fromEntries(STATUSES.map((s) => [s.id, mine.filter((p) => p.status === s.id).length])) };
  };
  return (
    <>
    <TeamPanel
      available={session.backend === "supabase"}
      welcome={sp.bienvenue === "1"}
      meId={session.ownerId}
      team={
        team && {
          name: team.name,
          inviteUrl: `${origin}/rejoindre/${team.inviteToken}`,
          members: team.members.map((m) => ({ ...m, ...count(m.userId) })),
          unassigned: count(null).total,
        }
      }
    />
    <section id="entreprise" className="max-w-3xl scroll-mt-6 px-4 pb-10 sm:px-8" data-entreprise>
      <h2 className="font-display text-2xl text-encre">Informations de l&apos;entreprise</h2>
      <p className="mt-1 text-sm text-encre/60">
        Renseignées une seule fois, elles apparaissent sur tous les devis et toutes les factures{team ? " de l'équipe" : ""}.
        L&apos;<strong className="text-encre">adresse e-mail de l&apos;entreprise</strong> est celle à laquelle vos clients répondent quand vous leur envoyez un devis.
      </p>
      {!mailEnabled() && (
        <p className="mt-3 rounded-xl bg-cuivre-100 px-4 py-3 text-sm text-cuivre-800">
          L&apos;envoi direct depuis l&apos;outil n&apos;est pas encore activé sur ce site : pour l&apos;instant, « Envoyer par e-mail » ouvre votre propre messagerie avec le message prêt.
        </p>
      )}
      {admin ? (
        <IssuerForm initial={issuer} back={null} />
      ) : (
        <p className="mt-4 rounded-2xl border border-encre/10 bg-white p-5 text-sm text-encre/70">
          {issuer.name ? `${issuer.name} — ${issuer.email || "adresse e-mail non renseignée"}. ` : "Pas encore renseignées. "}
          Seul l&apos;administrateur de l&apos;équipe peut les modifier.
        </p>
      )}
    </section>
    </>
  );
}
