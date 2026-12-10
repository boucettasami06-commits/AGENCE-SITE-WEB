import { DOC_LABEL, frDate, money, totals } from "@/lib/documents";
import type { PublicDoc } from "@/lib/types";

/** Feuille imprimable d'un devis ou d'une facture (couleurs fixes : c'est du papier). */
export function DocSheet({ doc }: { doc: PublicDoc }) {
  const { issuer, client, lines, vatRate, notes } = doc.data;
  const t = totals(doc.data);
  const quote = doc.kind === "devis";
  return (
    <article className="doc-sheet">
      <header className="doc-head">
        <div>
          <p className="doc-issuer">{issuer.name || "Votre entreprise"}</p>
          <p className="doc-muted">
            {issuer.address}
            {issuer.address && <br />}
            {issuer.postalCode} {issuer.city}
            {(issuer.phone || issuer.email) && <br />}
            {[issuer.phone, issuer.email].filter(Boolean).join(" · ")}
            {issuer.siret && (
              <>
                <br />
                SIRET {issuer.siret}
              </>
            )}
            {issuer.vatNumber && (
              <>
                <br />
                TVA {issuer.vatNumber}
              </>
            )}
          </p>
        </div>
        <div className="doc-title">
          <p className="doc-kind">{DOC_LABEL[doc.kind]}</p>
          <p className="doc-number">N° {doc.number}</p>
          <p className="doc-muted">
            Date : {frDate(doc.data.issuedAt)}
            <br />
            {quote ? "Valable jusqu'au" : "Échéance"} : {frDate(doc.data.dueAt)}
            {doc.data.fromQuote && (
              <>
                <br />
                Devis d&apos;origine : {doc.data.fromQuote}
              </>
            )}
          </p>
        </div>
      </header>

      <section className="doc-client">
        <p className="doc-label">{quote ? "Devis pour" : "Facturé à"}</p>
        <p className="doc-client-name">{client.name}</p>
        <p className="doc-muted">
          {client.address}
          {client.address && <br />}
          {client.postalCode} {client.city}
          {client.siret && (
            <>
              <br />
              SIRET {client.siret}
            </>
          )}
        </p>
      </section>

      <table className="doc-table">
        <thead>
          <tr>
            <th>Désignation</th>
            <th className="doc-num">Qté</th>
            <th className="doc-num">Prix unitaire HT</th>
            <th className="doc-num">Total HT</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={i}>
              <td>{l.label}</td>
              <td className="doc-num">{l.qty.toLocaleString("fr-FR")}</td>
              <td className="doc-num">{money(l.unitPrice)}</td>
              <td className="doc-num">{money(l.qty * l.unitPrice)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="doc-totals">
        <dl>
          <div>
            <dt>Total HT</dt>
            <dd>{money(t.ht)}</dd>
          </div>
          <div>
            <dt>{vatRate > 0 ? `TVA ${vatRate.toLocaleString("fr-FR")} %` : "TVA"}</dt>
            <dd>{vatRate > 0 ? money(t.vat) : "non applicable"}</dd>
          </div>
          <div className="doc-total">
            <dt>{vatRate > 0 ? "Total TTC" : "Total à payer"}</dt>
            <dd>{money(t.ttc)}</dd>
          </div>
        </dl>
      </div>

      {notes && <p className="doc-notes">{notes}</p>}

      <footer className="doc-foot">
        {vatRate === 0 && <p>TVA non applicable, art. 293 B du CGI.</p>}
        {quote ? (
          <p>Devis gratuit, valable jusqu&apos;au {frDate(doc.data.dueAt)}. Toute prestation supplémentaire fera l&apos;objet d&apos;un nouveau devis.</p>
        ) : (
          <>
            <p>
              Paiement à réception, au plus tard le {frDate(doc.data.dueAt)}
              {issuer.iban ? `, par virement — IBAN ${issuer.iban}` : ""}. Pas d&apos;escompte pour paiement anticipé.
            </p>
            <p>
              En cas de retard de paiement : pénalités au taux de trois fois le taux d&apos;intérêt légal et indemnité forfaitaire de 40 € pour
              frais de recouvrement (art. L441-10 et D441-5 du Code de commerce).
            </p>
          </>
        )}
        {doc.status === "paye" && <p className="doc-stamp">Facture acquittée</p>}
        {quote && doc.data.acceptedBy && (
          <p className="doc-stamp">
            Bon pour accord — {doc.data.acceptedBy}
            {doc.data.acceptedAt ? `, le ${frDate(doc.data.acceptedAt)}` : ""}
          </p>
        )}
      </footer>
    </article>
  );
}
