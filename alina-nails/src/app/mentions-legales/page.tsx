import type { Metadata } from "next";
import { site } from "@content/site";
import LegalShell from "@/components/layout/LegalShell";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: `Mentions légales du site ${site.brand.name} : exploitante, numéro IDE, hébergement, propriété intellectuelle et services tiers.`,
  alternates: { canonical: "/mentions-legales" },
};

export default function MentionsLegales() {
  const { legal, address, contact, brand } = site;
  return (
    <LegalShell title="Mentions" italic="légales" current="/mentions-legales">
      <section data-reveal>
        <h2>Exploitante du site</h2>
        <p>
          <strong>{legal.companyName}</strong> (nom commercial) — {legal.owner}
          <br />
          {brand.role}
          <br />
          Centre de beauté {brand.venue}, {address.street}, {address.postalCode} {address.city}, Suisse
          <br />
          Téléphone : <a href={contact.phoneHref}>{contact.phone}</a>
          <br />
          Numéro IDE : {legal.ide} (
          <a href={legal.ideRegister} target="_blank" rel="noopener">
            registre IDE<span className="sr-only"> (nouvel onglet)</span>
          </a>
          )
        </p>
        <p>
          Pour toute question concernant le site, vous pouvez joindre {brand.founder} par téléphone pendant les heures
          d&apos;ouverture, ou par courrier à l&apos;adresse ci-dessus.
        </p>
      </section>

      <section data-reveal>
        <h2>Hébergement</h2>
        <p>
          {legal.host}.{" "}
          <a href={legal.hostPrivacy} target="_blank" rel="noopener">
            Politique de confidentialité de Vercel<span className="sr-only"> (nouvel onglet)</span>
          </a>
        </p>
      </section>

      <section data-reveal>
        <h2>Propriété intellectuelle</h2>
        <p>
          Les textes, les photographies du salon et le monogramme « AN » sont la propriété de {brand.name}. Toute reproduction
          sans autorisation écrite préalable est interdite.
        </p>
        <p>
          Certaines photographies d&apos;ambiance (photo d&apos;accueil, étapes de la manucure russe, flacons de vernis,
          textures et carte cadeau) sont des <strong>photos d&apos;illustration</strong> issues de la banque d&apos;images
          Pexels, utilisées selon sa licence. Elles ne représentent pas des réalisations d&apos;{brand.founder}. Les
          réalisations récentes sont publiées sur{" "}
          <a href={contact.instagram} target="_blank" rel="noopener">
            Instagram ({contact.instagramHandle})<span className="sr-only"> (nouvel onglet)</span>
          </a>
          .
        </p>
      </section>

      <section data-reveal>
        <h2>Services tiers</h2>
        <ul>
          <li>
            <strong>Salonkee</strong> (Salonkee S.A.) : prise de rendez-vous en ligne, bons cadeaux et avis clients. Les
            boutons « Réserver », « Carte cadeau » et « Avis » ouvrent le site de Salonkee, soumis à ses propres conditions.
          </li>
          <li>
            <strong>Instagram</strong> (Meta) : simple lien vers le compte {contact.instagramHandle}, aucun contenu Instagram
            n&apos;est intégré au site.
          </li>
          <li>
            <strong>Google Maps</strong> : la carte interactive ne se charge que si vous cliquez sur « Afficher la carte » ; le
            bouton « Itinéraire » ouvre Google Maps dans un nouvel onglet.
          </li>
        </ul>
        <p>
          Le détail des données traitées figure dans la <a href="/confidentialite">politique de confidentialité</a> et sur la
          page <a href="/cookies">cookies</a>.
        </p>
      </section>

      <section data-reveal>
        <h2>Réservations et paiements</h2>
        <p>
          Les réservations en ligne et les bons cadeaux sont gérés par Salonkee. En cas d&apos;empêchement, merci de prévenir
          au moins 48 heures avant le rendez-vous ; en cas d&apos;abus, la prestation sera facturée. Paiement en espèces ou
          par carte (supplément de 3 CHF pour un paiement par carte).
        </p>
      </section>

      <section data-reveal>
        <h2>Responsabilité</h2>
        <p>
          Les informations du site (prestations, tarifs, horaires) sont données à titre indicatif et peuvent évoluer. Le prix
          final peut varier si des soins ou suppléments sont ajoutés pendant la séance. Seules les informations confirmées lors
          de la réservation font foi. {brand.name} n&apos;est pas responsable du contenu des sites externes vers lesquels
          renvoient les liens.
        </p>
      </section>
    </LegalShell>
  );
}
