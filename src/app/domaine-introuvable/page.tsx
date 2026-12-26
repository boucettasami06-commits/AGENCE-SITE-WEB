import type { Metadata } from "next";

export const metadata: Metadata = { title: "Site en cours d'installation", robots: { index: false } };

/** Nom de domaine pointé vers Websolt mais relié à aucun site (pas encore, ou plus). Servie par le proxy avec un statut 404. */
export default function UnknownDomain() {
  return (
    <main className="ws-d flex min-h-dvh flex-col justify-end bg-ivoire px-[var(--marge)] py-10 font-ui text-encre">
      <div className="max-w-6xl">
        <h1>Ce site n&apos;est pas encore en ligne</h1>
        <p className="mt-10 max-w-3xl border-t border-encre pt-5 text-xl leading-snug">
          Ce nom de domaine est bien dirigé vers notre hébergement, mais aucun site n&apos;y est relié pour le moment. Si vous en êtes le propriétaire, contactez la personne qui réalise votre site.
        </p>
      </div>
    </main>
  );
}
