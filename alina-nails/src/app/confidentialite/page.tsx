import type { Metadata } from "next";
import { site } from "@content/site";
import LegalShell from "@/components/layout/LegalShell";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: `Données traitées sur le site ${site.brand.name} (LPD) : hébergement, Google Maps à la demande, liens Salonkee et Instagram, vos droits.`,
  alternates: { canonical: "/confidentialite" },
};

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener">
      {children}
      <span className="sr-only"> (nouvel onglet)</span>
    </a>
  );
}

export default function Confidentialite() {
  const { legal, address, contact, brand } = site;
  return (
    <LegalShell eyebrow="Protection des données" title="Politique de" italic="confidentialité" current="/confidentialite">
      <section data-reveal>
        <p className="!mt-0">
          Cette politique explique quelles données sont traitées lorsque vous consultez ce site, conformément à la loi
          fédérale sur la protection des données (LPD). Le site est un site de présentation : il ne contient ni formulaire, ni
          compte client, ni newsletter, ni outil de mesure d&apos;audience, ni publicité.
        </p>
      </section>

      <section data-reveal>
        <h2>Responsable du traitement</h2>
        <p>
          <strong>{legal.companyName}</strong> — {legal.owner}
          <br />
          Centre de beauté {brand.venue}, {address.street}, {address.postalCode} {address.city}, Suisse
          <br />
          Téléphone : <a href={contact.phoneHref}>{contact.phone}</a> · IDE {legal.ide}
        </p>
      </section>

      <section data-reveal>
        <h2>Données traitées</h2>

        <h3>1. Consultation du site (hébergement)</h3>
        <p>
          Le site est hébergé par Vercel Inc. (États-Unis), qui le diffuse depuis un réseau de serveurs répartis dans le
          monde. Pour afficher les pages et protéger le site contre les abus, Vercel traite automatiquement des données
          techniques : adresse IP, date et heure, page demandée, navigateur et système, page de provenance. Ces journaux
          techniques sont conservés pour une durée limitée fixée par Vercel ; {brand.name} ne les exploite pas à d&apos;autres
          fins. Plus d&apos;informations : <Ext href={legal.hostPrivacy}>politique de confidentialité de Vercel</Ext>.
        </p>

        <h3>2. Stockage local du navigateur</h3>
        <p>
          Le site ne dépose aucun cookie. Il enregistre une seule information technique dans la mémoire de session de votre
          navigateur (<code>an-seen</code>) pour ne pas rejouer l&apos;animation d&apos;ouverture à chaque page. Elle ne
          contient aucune donnée personnelle et s&apos;efface à la fermeture de l&apos;onglet. Détails sur la page{" "}
          <a href="/cookies">cookies</a>.
        </p>

        <h3>3. Polices de caractères</h3>
        <p>Les polices sont hébergées sur le site lui-même : aucune requête n&apos;est envoyée à Google Fonts.</p>

        <h3>4. Carte Google Maps (à la demande)</h3>
        <p>
          La carte du salon est d&apos;abord une simple image. La carte interactive Google Maps n&apos;est chargée que si vous
          cliquez sur « Afficher la carte ». Google reçoit alors votre adresse IP et des données de navigation, et peut déposer
          des cookies, selon sa <Ext href="https://policies.google.com/privacy?hl=fr">politique de confidentialité</Ext>. Ce
          choix n&apos;est pas mémorisé ; le lien « Masquer la carte » retire la carte.
        </p>

        <h3>5. Liens vers Salonkee, Instagram et Google Maps</h3>
        <p>
          Les boutons « Réserver », « Carte cadeau », « Avis », « Instagram » et « Itinéraire » sont de simples liens : aucun
          script, pixel ni widget de ces services n&apos;est chargé sur ce site. Ce n&apos;est qu&apos;en cliquant que vous
          rejoignez leur site, soumis à leur propre politique :
        </p>
        <ul>
          <li>
            <strong>Salonkee</strong> (Salonkee S.A., Luxembourg) : si vous réservez ou achetez un bon cadeau, Salonkee traite
            vos coordonnées et transmet à {brand.founder} les informations nécessaires au rendez-vous.{" "}
            <Ext href="https://salonkee.ch">salonkee.ch</Ext> (rubrique « Politique de protection des données »).
          </li>
          <li>
            <strong>Instagram</strong> (Meta) : <Ext href="https://privacycenter.instagram.com/policy">politique de Meta</Ext>.
          </li>
          <li>
            <strong>Google Maps</strong> : <Ext href="https://policies.google.com/privacy?hl=fr">politique de Google</Ext>.
          </li>
        </ul>

        <h3>6. Contact par téléphone</h3>
        <p>
          Si vous appelez le salon, votre numéro et les informations que vous communiquez sont utilisés uniquement pour vous
          répondre et organiser votre rendez-vous.
        </p>
      </section>

      <section data-reveal>
        <h2>Transferts à l&apos;étranger</h2>
        <p>
          Vercel (hébergement) et, si vous affichez la carte, Google sont établis aux États-Unis ; Salonkee est établie au
          Luxembourg (Union européenne). Les transferts vers les États-Unis reposent sur les garanties prévues par ces
          prestataires, notamment le Swiss-U.S. Data Privacy Framework pour les entreprises certifiées ou des clauses
          contractuelles types.
        </p>
      </section>

      <section data-reveal>
        <h2>Durées de conservation</h2>
        <ul>
          <li>Mémoire de session (<code>an-seen</code>) : jusqu&apos;à la fermeture de l&apos;onglet.</li>
          <li>Journaux techniques de l&apos;hébergeur : durée limitée définie par Vercel.</li>
          <li>Données de Google Maps, Salonkee et Instagram : selon la politique de chaque service.</li>
        </ul>
      </section>

      <section data-reveal>
        <h2>Vos droits</h2>
        <p>
          Vous pouvez demander l&apos;accès à vos données, leur rectification ou leur effacement, et vous opposer à un
          traitement, en contactant {brand.founder} au <a href={contact.phoneHref}>{contact.phone}</a> ou par courrier à
          l&apos;adresse ci-dessus. Vous pouvez aussi vous adresser au{" "}
          <Ext href="https://www.edoeb.admin.ch/fr">Préposé fédéral à la protection des données et à la transparence (PFPDT)</Ext>.
        </p>
        <p>
          Le site s&apos;adresse à une clientèle en Suisse ; le règlement européen (RGPD) ne s&apos;applique en principe pas.
          Si vous résidez dans l&apos;Union européenne et qu&apos;il devait s&apos;appliquer, vous disposez des mêmes droits et
          pouvez saisir l&apos;autorité de protection des données de votre pays.
        </p>
      </section>

      <section data-reveal>
        <h2>Sécurité</h2>
        <p>
          Le site est servi uniquement en HTTPS, avec des en-têtes de sécurité qui limitent les contenus externes autorisés. Il
          ne comporte aucun formulaire ni espace de saisie.
        </p>
      </section>

      <section data-reveal>
        <h2>Modifications</h2>
        <p>
          Cette politique peut être mise à jour si le site évolue (par exemple l&apos;ajout d&apos;un formulaire ou d&apos;un
          outil de statistiques). La date de mise à jour figure en haut de la page.
        </p>
      </section>
    </LegalShell>
  );
}
