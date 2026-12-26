import type { Metadata } from "next";

export const metadata: Metadata = { title: "Site en cours d'installation", robots: { index: false } };

/** Nom de domaine pointé vers Websolt mais relié à aucun site (pas encore, ou plus). Servie par le proxy avec un statut 404. */
export default function UnknownDomain() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f5f0] px-5 py-16 text-[#1c1b19]">
      <div className="max-w-md text-center">
        <h1 className="font-display text-3xl">Ce site n&apos;est pas encore en ligne</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-black/65">
          Ce nom de domaine est bien dirigé vers notre hébergement, mais aucun site n&apos;y est relié pour le moment. Si vous en êtes le propriétaire, contactez la personne qui réalise votre site.
        </p>
      </div>
    </main>
  );
}
