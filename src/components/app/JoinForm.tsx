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
          className="w-full rounded-[10px] border border-[#a3a9dc]/26 bg-[#080a16]/70 px-4 py-3 text-base outline-none placeholder:text-[#8a91b4] focus:border-[#9580ff]"
          placeholder="Léa"
        />
      </label>
      {state.error && <p role="alert" className="text-sm text-red-300">{state.error}</p>}
      <button
        disabled={pending}
        className="gx-cta w-full disabled:opacity-50"
      >
        {pending ? "Ouverture…" : "Ouvrir mon espace"}
      </button>
      <p className="text-sm text-white/40">Sans inscription. Votre espace reste lié à ce navigateur.</p>
    </form>
  );
}
