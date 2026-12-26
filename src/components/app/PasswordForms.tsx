"use client";

import Link from "next/link";
import { useActionState } from "react";
import { changePassword, requestPasswordReset, type AccountState } from "@/app/account-actions";
import { btn, input, label } from "@/components/ui/styles";

const Message = ({ state }: { state: AccountState }) => (
  <>
    {state.error && <p role="alert" className="border-l-4 border-alerte pl-3 text-sm font-semibold text-alerte">{state.error}</p>}
    {state.info && <p role="status" className="border-l-4 border-sauge pl-3 text-sm font-semibold text-sauge">{state.info}</p>}
  </>
);

/** « Mot de passe oublié » : demande du lien par e-mail. */
export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<AccountState, FormData>(requestPasswordReset, {});
  return (
    <form action={action} className="mt-8 space-y-4" data-mot-de-passe-oublie>
      <div>
        <label className={label} htmlFor="email">E-mail du compte</label>
        <input id="email" name="email" type="email" required autoComplete="email" className={input} />
      </div>
      <Message state={state} />
      <button disabled={pending} className={`${btn.primary} w-full py-3`}>{pending ? "Un instant…" : "Recevoir le lien"}</button>
      <p className="text-sm"><Link href="/connexion" className="font-semibold text-encre/70 underline">Retour à la connexion</Link></p>
    </form>
  );
}

/**
 * Choix d'un nouveau mot de passe. `askCurrent` : l'ancien est demandé (changement depuis « Mon compte ») ;
 * il ne l'est pas juste après un lien de récupération. `then="app"` : on entre dans l'outil une fois le mot de passe changé.
 */
export function NewPasswordForm({ askCurrent, then }: { askCurrent: boolean; then?: "app" }) {
  const [state, action, pending] = useActionState<AccountState, FormData>(changePassword, {});
  return (
    <form action={action} className="space-y-4" data-nouveau-mot-de-passe>
      {then && <input type="hidden" name="then" value={then} />}
      {askCurrent && (
        <div>
          <label className={label} htmlFor="current">Mot de passe actuel</label>
          <input id="current" name="current" type="password" required autoComplete="current-password" className={input} />
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="password">Nouveau mot de passe</label>
          <input id="password" name="password" type="password" required minLength={8} maxLength={200} autoComplete="new-password" className={input} />
        </div>
        <div>
          <label className={label} htmlFor="again">Le même, une seconde fois</label>
          <input id="again" name="again" type="password" required minLength={8} maxLength={200} autoComplete="new-password" className={input} />
        </div>
      </div>
      <p className="text-xs text-encre/55">Au moins 8 caractères. Vos autres appareils seront déconnectés.</p>
      <Message state={state} />
      <button disabled={pending} className={btn.primary}>{pending ? "Un instant…" : "Enregistrer le mot de passe"}</button>
    </form>
  );
}
