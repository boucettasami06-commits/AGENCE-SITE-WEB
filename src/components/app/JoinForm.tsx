"use client";

import { useActionState } from "react";
import { joinTeam, type AuthState } from "@/app/actions";

export function JoinForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(joinTeam, {});
  return (
    <form action={action} className="mt-8 space-y-4">
      <input type="hidden" name="token" value={token} />
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-white/70">Votre prénom</span>
        <input
          name="prenom" required maxLength={40} autoComplete="given-name" autoFocus
          className="w-full rounded-2xl border border-white/15 bg-white/[0.06] px-5 py-3.5 text-lg outline-none placeholder:text-white/30 focus:border-ciel-300"
          placeholder="Léa"
        />
      </label>
      {state.error && <p role="alert" className="text-sm text-red-300">{state.error}</p>}
      <button
        disabled={pending}
        className="w-full rounded-2xl bg-ciel px-8 py-3.5 font-semibold shadow-[0_0_40px_-6px_rgb(61_123_240/0.9)] transition hover:bg-ciel-400 disabled:opacity-50"
      >
        {pending ? "Ouverture…" : "Ouvrir mon espace"}
      </button>
      <p className="text-sm text-white/40">Sans inscription. Votre espace reste lié à ce navigateur.</p>
    </form>
  );
}
