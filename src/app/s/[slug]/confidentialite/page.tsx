import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalPage } from "@/components/site/LegalPage";
import { getPublishedSite } from "@/lib/session";
import { siteBase } from "@/lib/site-base";

export async function generateMetadata({ params }: PageProps<"/s/[slug]/confidentialite">): Promise<Metadata> {
  const site = await getPublishedSite((await params).slug);
  return { title: { absolute: site ? `Confidentialité — ${site.content.businessName}` : "Page introuvable" }, robots: { index: false, follow: true } };
}

const frDay = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });

/** Politique de confidentialité du site d'un client : ce que le site collecte vraiment, et rien d'autre. */
export default async function SitePrivacy({ params }: PageProps<"/s/[slug]/confidentialite">) {
  const { slug } = await params;
  const site = await getPublishedSite(slug);
  if (!site || !site.live || site.content.fictitious) notFound();
  const c = site.content;
  const base = await siteBase(site);
  const reach = [c.contact.email && `par e-mail à ${c.contact.email}`, c.contact.phone && `par téléphone au ${c.contact.phone}`].filter(Boolean).join(" ou ");
  return (
    <LegalPage
      title="Confidentialité"
      name={c.businessName}
      home={base || "/"}
      updated={frDay(site.publishedAt)}
      sections={[
        {
          title: "Qui est responsable de vos données",
          body: <p>{c.businessName} est responsable des informations que vous transmettez par ce site{reach ? ` ; vous pouvez le joindre ${reach}` : ""}.</p>,
        },
        {
          title: "Ce que le site collecte",
          body: (
            <>
              <p>Uniquement ce que vous saisissez dans le formulaire : votre nom, votre téléphone ou votre e-mail, et le détail de votre demande.</p>
              <p>Ces informations servent à répondre à votre demande, et à rien d’autre. Elles ne sont ni vendues ni utilisées pour de la publicité.</p>
            </>
          ),
        },
        {
          title: "Qui y a accès",
          body: (
            <>
              <p>{c.businessName}, et les prestataires techniques qui font fonctionner le site : la plateforme Websolt (gestion du site et enregistrement des demandes), son hébergeur Vercel et, quand la demande est transmise par e-mail, le service d’envoi utilisé.</p>
              <p>La copie de votre demande gardée par la plateforme est effacée au bout de douze mois au plus.</p>
            </>
          ),
        },
        {
          title: "Cookies et mesure des visites",
          body: (
            <>
              <p>Ce site ne dépose aucun cookie publicitaire ni cookie de mesure d’audience. Le nombre de visites est compté de façon anonyme, sans cookie ni identifiant.</p>
              <p>Certaines photographies sont chargées depuis une banque d’images (Pexels) : comme pour tout chargement d’image, votre navigateur lui transmet alors votre adresse IP.</p>
            </>
          ),
        },
        {
          title: "Vos droits",
          body: (
            <>
              <p>Vous pouvez demander à consulter, corriger ou effacer vos informations, ou vous opposer à leur utilisation{reach ? `, ${reach}` : " en contactant le commerce"}.</p>
              <p>Si la réponse ne vous satisfait pas, vous pouvez saisir la CNIL (cnil.fr).</p>
            </>
          ),
        },
      ]}
    />
  );
}
