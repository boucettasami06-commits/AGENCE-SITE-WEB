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
          className="w-full rounded-lg border border-[#ffffff]/12 bg-[#0e0f12] px-4 py-3 text-base outline-none placeholder:text-white/30 focus:border-ciel-300"
          placeholder="Léa"
        />
      </label>
      {state.error && <p role="alert" className="text-sm text-red-300">{state.error}</p>}
      <button
        disabled={pending}
        className="wb-accent w-full rounded-lg px-6 py-3 font-medium transition disabled:opacity-50"
      >
        {pending ? "Ouverture…" : "Ouvrir mon espace"}
      </button>
      <p className="text-sm text-[#868c98]">Sans inscription. Votre espace reste lié à ce navigateur.</p>
    </form>
  );
}
