import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { publisher, type LegalSection } from "@/lib/legal/pages";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Éditeur et hébergeur de Websolt.",
  alternates: { canonical: "/mentions-legales" },
  robots: { index: false, follow: true },
};

/** Identité de l'éditeur lue dans la configuration : un champ non renseigné est signalé, jamais inventé. */
export default function LegalNoticePage() {
  const p = publisher();
  const missing = "en cours de publication";
  const sections: LegalSection[] = [
    {
      id: "editeur",
      title: "Éditeur",
      paragraphs: [
        `Nom ou raison sociale : ${p.name ?? missing}${p.form ? ` (${p.form})` : ""}.`,
        `Adresse : ${p.address ?? missing}.`,
        `Immatriculation : ${p.registration ?? missing}.${p.vat ? (/^TVA /i.test(p.vat) ? ` ${p.vat}.` : ` TVA intracommunautaire : ${p.vat}.`) : ""}`,
        `Directeur de la publication : ${p.director ?? missing}.`,
        `Contact : ${p.contact ?? missing}.`,
      ],
    },
    {
      id: "hebergeur",
      title: "Hébergement",
      paragraphs: [
        "Application et sites publiés : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.",
        "Base de données, authentification et photos importées : Supabase, Inc.",
      ],
    },
    {
      id: "contenus",
      title: "Contenus",
      paragraphs: [
        "Les démonstrations de la galerie de modèles mettent en scène des commerces fictifs : noms, adresses, numéros (tranches réservées à la fiction) et adresses e-mail en « .example ». Les photos proviennent de la banque d'images Pexels.",
        "Les informations sur les commerces réels proviennent de sources publiques et sont affichées uniquement dans l'espace de l'utilisateur qui les a recherchées.",
      ],
    },
  ];
  const incomplete = !p.name || !p.address || !p.registration || !p.director || !p.contact;
  return (
    <LegalPage
      eyebrow="Mentions légales"
      title="Mentions légales"
      sections={sections}
      intro={incomplete ? <p className="mt-4 text-sm text-encre-600" data-editeur-incomplet>Les informations de l&apos;éditeur marquées « {missing} » seront ajoutées avant l&apos;ouverture des abonnements.</p> : null}
    />
  );
}
