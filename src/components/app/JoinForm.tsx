"use client";

import { useActionState } from "react";
import { joinTeam, type AuthState } from "@/app/actions";

export function JoinForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(joinTeam, {});
  return (
    <form action={action} className="mt-8 space-y-4">
      <input type="hidden" name="token" value={token} />
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-encre-600">Votre prénom</span>
        <input
          name="prenom" required maxLength={40} autoComplete="given-name" autoFocus
          className="w-full rounded-lg border border-encre/12 bg-white px-3 py-2.5 outline-none placeholder:text-encre-500 focus:border-cuivre/45"
          placeholder="Léa"
        />
      </label>
      {state.error && <p role="alert" className="text-sm text-alerte">{state.error}</p>}
      <button
        disabled={pending}
        className="w-full rounded-lg bg-cuivre px-5 py-2.5 text-sm font-medium text-white transition hover:bg-cuivre-700 disabled:opacity-50"
      >
        {pending ? "Ouverture…" : "Ouvrir mon espace"}
      </button>
      <p className="text-sm text-encre-500">Sans inscription. Votre espace reste lié à ce navigateur.</p>
    </form>
  );
}
