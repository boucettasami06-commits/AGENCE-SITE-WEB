import type { Metadata } from "next";
import { site } from "@content/site";
import LegalShell from "@/components/layout/LegalShell";
import StorageStatus from "@/components/sections/StorageStatus";

export const metadata: Metadata = {
  title: "Cookies et stockage",
  description: `Le site ${site.brand.name} ne dépose aucun cookie. Google Maps ne se charge qu’à votre demande. Gérez le stockage de ce site.`,
  alternates: { canonical: "/cookies" },
};

export default function Cookies() {
  return (
    <LegalShell eyebrow="Gestion des cookies" title="Cookies &" italic="stockage" current="/cookies">
      <section data-reveal>
        <h2>En bref</h2>
        <p>
          Ce site ne dépose <strong>aucun cookie</strong> et n&apos;utilise aucun outil de statistiques ni de publicité. C&apos;est
          pourquoi il n&apos;affiche pas de bandeau de consentement : il n&apos;y a rien à accepter.
        </p>
        <StorageStatus />
      </section>

      <section data-reveal>
        <h2>Ce qui est utilisé</h2>
        <div className="overflow-x-auto">
          <table className="legal-table">
            <thead>
              <tr>
                <th scope="col">Élément</th>
                <th scope="col">Rôle</th>
                <th scope="col">Durée</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">
                  <code>an-seen</code>
                  <br />
                  <span className="text-xs font-normal text-ink-soft">mémoire de session, ce site</span>
                </th>
                <td>Ne pas rejouer l&apos;animation d&apos;ouverture. Aucune donnée personnelle.</td>
                <td>Fermeture de l&apos;onglet</td>
              </tr>
              <tr>
                <th scope="row">
                  Google Maps
                  <br />
                  <span className="text-xs font-normal text-ink-soft">tiers, sur demande</span>
                </th>
                <td>Carte interactive, chargée seulement après un clic sur « Afficher la carte ». Google peut alors déposer ses cookies.</td>
                <td>Selon Google</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section data-reveal>
        <h2>Vos choix</h2>
        <ul>
          <li>
            <strong>Google Maps</strong> : ne cliquez pas sur « Afficher la carte » si vous ne souhaitez pas de connexion à
            Google ; l&apos;adresse et le bouton « Itinéraire » restent disponibles. Une fois affichée, « Masquer la carte » la
            retire. Le choix n&apos;est jamais mémorisé.
          </li>
          <li>
            <strong>Salonkee et Instagram</strong> : ce sont de simples liens. Les cookies éventuels de ces services ne sont
            déposés que sur leur propre site, une fois que vous l&apos;avez ouvert.
          </li>
          <li>
            <strong>Votre navigateur</strong> : vous pouvez à tout moment bloquer ou supprimer les cookies et données de site
            dans ses réglages.
          </li>
        </ul>
        <p>
          Pour en savoir plus, consultez la <a href="/confidentialite">politique de confidentialité</a>.
        </p>
      </section>
    </LegalShell>
  );
}
