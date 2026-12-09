"use client";

import { useActionState, useState } from "react";
import { signIn, type AuthState } from "@/app/actions";
import { btn, input, label } from "@/components/ui/styles";

export function LoginForm() {
  const [mode, setMode] = useState<"connexion" | "inscription">("connexion");
  const [state, action, pending] = useActionState<AuthState, FormData>(signIn, {});
  return (
    <form action={action} className="mt-8 space-y-4">
      <div className="grid grid-cols-2 rounded-full bg-ivoire-200 p-1 text-sm font-semibold">
        {(["connexion", "inscription"] as const).map((m) => (
          <button
            type="button"
            key={m}
            onClick={() => setMode(m)}
            className={`rounded-full py-2 transition ${mode === m ? "bg-white text-encre shadow-sm" : "text-encre/60"}`}
          >
            {m === "connexion" ? "Se connecter" : "Créer un compte"}
          </button>
        ))}
      </div>
      <input type="hidden" name="mode" value={mode} />
      <div>
        <label className={label} htmlFor="email">E-mail</label>
        <input id="email" name="email" type="email" required autoComplete="email" className={input} />
      </div>
      <div>
        <label className={label} htmlFor="password">Mot de passe</label>
        <input id="password" name="password" type="password" required minLength={8} autoComplete={mode === "connexion" ? "current-password" : "new-password"} className={input} />
      </div>
      {state.error && <p className="rounded-xl bg-alerte/10 p-3 text-sm text-alerte">{state.error}</p>}
      {state.info && <p className="rounded-xl bg-sauge-100 p-3 text-sm text-sauge">{state.info}</p>}
      <button disabled={pending} className={`${btn.primary} w-full py-3`}>
        {pending ? "Un instant…" : mode === "connexion" ? "Se connecter" : "Créer mon compte"}
      </button>
    </form>
  );
}
