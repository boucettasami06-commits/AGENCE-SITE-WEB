import type { Metadata } from "next";
import { AccountDeletion } from "@/components/app/AccountDeletion";
import { DataExport } from "@/components/app/DataExport";
import { IssuerForm } from "@/components/app/IssuerForm";
import { NewPasswordForm } from "@/components/app/PasswordForms";
import { hasPassword } from "@/lib/account";
import { supabaseServer } from "@/lib/supabase/server";
import { EMPTY_ISSUER } from "@/lib/documents";
import { getRepo } from "@/lib/session";
import { BackButton } from "@/components/ui/BackButton";

export const metadata: Metadata = { title: "Mon entreprise" };

export default async function CompanyPage({ searchParams }: PageProps<"/app/entreprise">) {
  const sp = await searchParams;
  const doc = typeof sp.retour === "string" && /^[0-9a-f-]{36}$/i.test(sp.retour) ? sp.retour : null;
  const { session, repo } = await getRepo();
  const issuer = (await repo.getIssuer()) ?? { ...EMPTY_ISSUER, email: session.email ?? "" };
  // Mot de passe : seulement pour un compte inscrit (pas un espace de démonstration).
  const account = session.backend === "supabase" && !session.demo ? (await (await supabaseServer()).auth.getUser()).data.user : null;
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8 lg:py-10">
      <BackButton href={doc ? `/app/documents/${doc}` : "/app/documents"} />
      <h1 className="mt-3 font-display text-3xl font-semibold text-encre">Mon entreprise</h1>
      <p className="mt-2 max-w-2xl text-sm text-encre/60">
        Renseignez vos coordonnées une seule fois. Elles apparaissent ensuite automatiquement sur chaque devis et chaque facture, sans rien retaper.
      </p>
      <IssuerForm initial={issuer} back={doc ? `/app/documents/${doc}` : null} />
      {account && (
        <section id="mot-de-passe" className="mt-12 scroll-mt-24 rounded-2xl border border-encre/10 bg-white p-5" data-section-mot-de-passe>
          <h2 className="text-lg font-semibold text-encre">Mot de passe</h2>
          {hasPassword(account) ? (
            <>
              <p className="mt-1 mb-4 text-sm text-encre/65">Compte : {account.email}. Mot de passe perdu ? Déconnectez-vous puis utilisez « Mot de passe oublié » sur la page de connexion.</p>
              <NewPasswordForm askCurrent />
            </>
          ) : (
            <p className="mt-1 text-sm text-encre/65">Vous vous connectez avec Google ({account.email}) : ce compte n&apos;a pas de mot de passe à gérer.</p>
          )}
        </section>
      )}
      <DataExport />
      <AccountDeletion demo={session.demo} />
    </div>
  );
}
