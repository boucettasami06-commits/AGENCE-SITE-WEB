"use client";

import { useStages } from "./Stages";
import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { createTeam, removeMember, type AuthState } from "@/app/actions";
import { btn, card, input, label, STATUS_STYLE } from "@/components/ui/styles";
import { type ProspectStatus, type TeamMember } from "@/lib/types";

type Row = TeamMember & { total: number; byStatus: Record<string, number> };

export function TeamPanel({
  available,
  welcome,
  meId,
  team,
}: {
  available: boolean;
  welcome: boolean;
  meId: string;
  team: { name: string; inviteUrl: string; members: Row[]; unassigned: number } | null;
}) {
  const STATUSES = useStages();
  const [state, action, pending] = useActionState<AuthState, FormData>(createTeam, {});
  const [copied, setCopied] = useState(false);
  const [busy, start] = useTransition();
  const me = team?.members.find((m) => m.userId === meId);
  const admin = me?.role === "admin";

  const copy = async () => {
    if (!team) return;
    try {
      await navigator.clipboard.writeText(team.inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* presse-papiers indisponible : le lien reste sélectionnable */
    }
  };

  if (!team) {
    return (
      <div className="cp-page mx-auto max-w-[84rem] px-4 py-6 sm:px-8 sm:py-9">
        <h1 className="font-display text-3xl text-encre">Équipe</h1>
        <p className="mt-1 max-w-xl text-encre/60">
          Vous prospectez à plusieurs ? Créez une équipe : chaque prospecteur a son espace à son nom, ses prospects à appeler et son suivi.
        </p>
        {available ? (
          <form action={action} className={`${card} mt-6 max-w-md space-y-4 p-6`}>
            <div>
              <label className={label} htmlFor="prenom">Votre prénom</label>
              <input id="prenom" name="prenom" required maxLength={40} className={input} placeholder="Sami" autoComplete="given-name" />
            </div>
            <div>
              <label className={label} htmlFor="equipe">Nom de l&apos;équipe (facultatif)</label>
              <input id="equipe" name="equipe" maxLength={60} className={input} placeholder="Agence Dupont" />
            </div>
            {state.error && <p role="alert" className="text-sm text-alerte">{state.error}</p>}
            <button className={btn.copper} disabled={pending}>{pending ? "Création…" : "Créer mon équipe"}</button>
          </form>
        ) : (
          <p className={`${card} mt-6 max-w-md p-6 text-sm text-encre/70`}>Les équipes ne sont pas disponibles sur cette installation.</p>
        )}
      </div>
    );
  }

  return (
    <div className="cp-page mx-auto max-w-[84rem] px-4 py-6 sm:px-8 sm:py-9">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-encre">{team.name}</h1>
          <p className="mt-1 text-encre/60">
            {team.members.length} membre{team.members.length > 1 ? "s" : ""} · chacun suit ses propres prospects.
          </p>
        </div>
        <Link href="/app/prospects" className={btn.primary}>Ouvrir mes prospects</Link>
      </div>

      {welcome && (
        <p className="mt-6 rounded-2xl bg-sauge-100 px-5 py-4 text-sm text-sauge">
          Votre équipe est créée. Envoyez le lien ci-dessous à vos prospecteurs : chacun ouvre son espace à son nom en un clic.
        </p>
      )}

      <section className={`${card} mt-6 p-5 sm:p-6`}>
        <h2 className="font-semibold text-encre">Inviter un prospecteur</h2>
        <p className="mt-1 text-sm text-encre/60">Toute personne qui ouvre ce lien et indique son prénom rejoint l&apos;équipe. Ne le partagez qu&apos;avec vos prospecteurs.</p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input readOnly value={team.inviteUrl} aria-label="Lien d'invitation" onFocus={(e) => e.currentTarget.select()} className={`${input} font-mono text-xs`} />
          <button type="button" onClick={copy} className={`${btn.copper} shrink-0`}>{copied ? "Lien copié ✓" : "Copier le lien"}</button>
        </div>
      </section>

      <h2 className="mt-8 font-semibold text-encre">Les espaces</h2>
      <ul className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {team.members.map((m) => (
          <li key={m.userId} className={`${card} p-5`}>
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-encre text-lg font-semibold text-ivoire uppercase">{m.name.slice(0, 1)}</span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-encre">
                  {m.name} {m.userId === meId && <span className="font-normal text-encre/50">(vous)</span>}
                </p>
                <p className="text-xs text-encre/50">{m.role === "admin" ? "Responsable de l'équipe" : "Prospecteur"}</p>
              </div>
              <p className="ml-auto text-right">
                <span className="block font-display text-3xl leading-none text-encre tabular-nums">{m.total}</span>
                <span className="text-xs text-encre/50">prospect{m.total > 1 ? "s" : ""}</span>
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {STATUSES.map((s) => (
                <span key={s.id} className={`rounded-md px-2 py-0.5 text-xs font-semibold ${STATUS_STYLE[s.id as ProspectStatus]}`}>
                  {s.label} · {m.byStatus[s.id] ?? 0}
                </span>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between gap-2">
              <span className="flex flex-wrap gap-2"><Link href={`/app/equipe/${m.userId}`} className={btn.small}>Sa page</Link><Link href={`/app/prospects?membre=${m.userId}`} className={btn.small}>Ses prospects</Link></span>
              {admin && m.userId !== meId && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (confirm(`Retirer ${m.name} de l'équipe ? Ses prospects restent dans l'équipe, sans personne attribuée.`)) start(() => removeMember(m.userId));
                  }}
                  className="text-xs font-semibold text-alerte hover:underline disabled:opacity-50"
                >
                  Retirer
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {team.unassigned > 0 && (
        <p className="mt-4 text-sm text-encre/60">
          {team.unassigned} prospect{team.unassigned > 1 ? "s" : ""} sans personne attribuée —{" "}
          <Link href="/app/prospects?membre=aucun" className="font-semibold text-cuivre-800 underline">les répartir</Link>
        </p>
      )}
    </div>
  );
}
