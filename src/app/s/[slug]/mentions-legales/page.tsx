import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalPage } from "@/components/site/LegalPage";
import { getPublishedSite } from "@/lib/session";
import { siteBase } from "@/lib/site-base";
import { siteLegalFor } from "@/lib/site-public";

export async function generateMetadata({ params }: PageProps<"/s/[slug]/mentions-legales">): Promise<Metadata> {
  const site = await getPublishedSite((await params).slug);
  return { title: { absolute: site ? `Mentions légales — ${site.content.businessName}` : "Page introuvable" }, robots: { index: false, follow: true } };
}

const frDay = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });

/** Mentions légales du site d'un client : uniquement pour un site en ligne, avec ce que l'on sait du commerce. */
export default async function SiteLegalNotice({ params }: PageProps<"/s/[slug]/mentions-legales">) {
  const { slug } = await params;
  const site = await getPublishedSite(slug);
  if (!site || !site.live || site.content.fictitious) notFound();
  const legal = await siteLegalFor(slug);
  const c = site.content;
  const base = await siteBase(site);
  const company = legal?.company.trim() || c.businessName;
  const address = [c.contact.address, [c.contact.postalCode, c.contact.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  return (
    <LegalPage
      title="Mentions légales"
      name={c.businessName}
      home={base || "/"}
      updated={frDay(site.publishedAt)}
      sections={[
        {
          title: "Éditeur du site",
          body: (
            <>
              <p data-editeur>
                {company}
                {company !== c.businessName && ` (enseigne « ${c.businessName} »)`}
              </p>
              {address && <p>{address}</p>}
              {c.contact.phone && <p>Téléphone : {c.contact.phone}</p>}
              {c.contact.email && <p>E-mail : {c.contact.email}</p>}
              {legal?.siret && <p data-siret>SIRET : {legal.siret}</p>}
              {legal?.director && <p data-responsable>Responsable de la publication : {legal.director}</p>}
            </>
          ),
        },
        {
          title: "Hébergement",
          body: (
            <>
              <p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis — vercel.com</p>
              <p>Le site est créé et géré avec la plateforme Websolt, qui en assure le fonctionnement technique.</p>
            </>
          ),
        },
        {
          title: "Propriété intellectuelle",
          body: <p>Les textes, les photographies et les éléments graphiques de ce site ne peuvent pas être reproduits ou réutilisés sans autorisation.</p>,
        },
        {
          title: "Données personnelles",
          body: (
            <p>
              L’usage des informations que vous transmettez par ce site est décrit dans la page{" "}
              <a href={`${base}/confidentialite`} className="font-semibold underline underline-offset-4">Confidentialité</a>.
            </p>
          ),
        },
      ]}
    />
  );
}
