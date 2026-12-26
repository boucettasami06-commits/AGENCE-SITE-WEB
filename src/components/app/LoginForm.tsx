"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { signIn, type AuthState } from "@/app/actions";
import { btn, input, label } from "@/components/ui/styles";
import { GoogleButton } from "./GoogleButton";

export function LoginForm() {
  const [mode, setMode] = useState<"connexion" | "inscription">("connexion");
  const [state, action, pending] = useActionState<AuthState, FormData>(signIn, {});
  return (
    <form action={action} className="mt-8 space-y-4">
      <GoogleButton />
      <p className="flex items-center gap-3 text-xs text-encre/45 before:h-px before:flex-1 before:bg-encre/15 after:h-px after:flex-1 after:bg-encre/15">ou avec votre e-mail</p>
      <div className="grid grid-cols-2 rounded-lg bg-encre/[0.05] p-0.5 text-sm font-medium">
        {(["connexion", "inscription"] as const).map((m) => (
          <button
            type="button"
            key={m}
            onClick={() => setMode(m)}
            className={`rounded-md py-1.5 transition ${mode === m ? "bg-white text-encre shadow-[0_1px_2px_rgb(22_24_29/0.12)]" : "text-encre/60"}`}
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
      {mode === "connexion" && (
        <p className="-mt-1 text-right text-sm">
          <Link href="/connexion/mot-de-passe" className="font-semibold text-encre/65 underline hover:text-encre" data-oubli>Mot de passe oublié ?</Link>
        </p>
      )}
      {state.error && <p className="rounded-xl bg-alerte/10 p-3 text-sm text-alerte">{state.error}</p>}
      {state.info && <p className="rounded-xl bg-sauge-100 p-3 text-sm text-sauge">{state.info}</p>}
      <button disabled={pending} className={`${btn.copper} w-full py-2.5`}>
        {pending ? "Un instant…" : mode === "connexion" ? "Se connecter" : "Créer mon compte"}
      </button>
    </form>
  );
}
