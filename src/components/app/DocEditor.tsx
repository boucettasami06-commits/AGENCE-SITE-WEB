"use client";

import { errorText } from "@/lib/errors";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteDocument, invoiceFromQuote, saveDocument, sendDocumentEmail, setDocumentStatus } from "@/app/actions";
import { btn, card, input, label } from "@/components/ui/styles";
import { canEdit, issuerReady, DOC_LABEL, DOC_STATUS, DOC_STATUS_STYLE, frDate, missingMentions, money, totals } from "@/lib/documents";
import type { Doc, DocData, DocIssuer, DocParty, DocStatus } from "@/lib/types";
import { BackButton } from "@/components/ui/BackButton";

const VAT = [
  { v: 0, l: "Sans TVA (franchise en base)" },
  { v: 20, l: "20 %" },
  { v: 10, l: "10 %" },
  { v: 5.5, l: "5,5 %" },
];

export function DocEditor({ doc: initial, origin, prospectName, directMail = false }: { doc: Doc; origin: string; prospectName: string | null; directMail?: boolean }) {
  const router = useRouter();
  const [doc, setDoc] = useState(initial);
  const [data, setData] = useState<DocData>(initial.data);
  const [saved, setSaved] = useState(JSON.stringify(initial.data));
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const editable = canEdit(doc);
  const dirty = JSON.stringify(data) !== saved;
  const t = totals(data);
  const quote = doc.kind === "devis";
  const link = `${origin}/d/${doc.token}`;
  const missing = missingMentions({ kind: doc.kind, data });

  const run = (fn: () => Promise<void>) => {
    setError(null);
    setInfo(null);
    start(async () => {
      try {
        await fn();
      } catch (e) {
        setError(errorText(e, "Une erreur est survenue."));
      }
    });
  };

  const persist = async () => {
    if (!editable || !dirty) return doc;
    const d = await saveDocument(doc.id, data);
    setDoc(d);
    setData(d.data);
    setSaved(JSON.stringify(d.data));
    return d;
  };

  const status = async (s: DocStatus) => {
    const d = await setDocumentStatus(doc.id, s);
    setDoc(d);
    router.refresh();
    return d;
  };

  const subject = `${DOC_LABEL[doc.kind]} ${doc.number}${data.issuer.name ? ` — ${data.issuer.name}` : ""}`;
  const body = quote
    ? `Bonjour,\n\nVoici le devis ${doc.number} pour la création de votre site internet :\n${link}\n\nVous pouvez le consulter, l'enregistrer en PDF et donner votre accord directement depuis ce lien.\n\nCordialement,\n${data.issuer.name}`
    : `Bonjour,\n\nVoici la facture ${doc.number} :\n${link}\n\nVous pouvez la consulter et l'enregistrer en PDF depuis ce lien.\n\nCordialement,\n${data.issuer.name}`;

  /** Envoi direct depuis l'outil : le message part au nom de l'entreprise, le client répond à son adresse. */
  const sendDirect = () =>
    run(async () => {
      await persist();
      const d = await sendDocumentEmail(doc.id, origin);
      setDoc(d);
      setInfo(`${quote ? "Devis" : "Facture"} envoyé${quote ? "" : "e"} à ${data.client.email.trim()}. Le client vous répondra à ${data.issuer.email.trim()}.`);
      router.refresh();
    });

  /** Enregistre, marque le document comme envoyé, puis ouvre le canal choisi avec le message prêt. */
  const send = (channel: "mail" | "sms" | "copy") =>
    run(async () => {
      await persist();
      if (doc.status === "brouillon") await status("envoye");
      if (channel === "mail") window.location.href = `mailto:${encodeURIComponent(data.client.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      else if (channel === "sms") window.location.href = `sms:${data.client.phone.replace(/[^\d+]/g, "")}?&body=${encodeURIComponent(body)}`;
      else {
        await navigator.clipboard.writeText(link);
        setInfo("Lien copié : collez-le dans votre message.");
      }
    });

  const party = <K extends "issuer" | "client">(who: K, key: keyof DocParty | keyof DocIssuer, value: string) =>
    setData((d) => ({ ...d, [who]: { ...d[who], [key]: value } }));
  const field = (who: "issuer" | "client", key: keyof DocIssuer, text: string, opts: { type?: string; placeholder?: string; span?: boolean } = {}) => (
    <div className={opts.span ? "sm:col-span-2" : ""}>
      <label className={label} htmlFor={`${who}-${key}`}>{text}</label>
      <input
        id={`${who}-${key}`}
        type={opts.type ?? "text"}
        disabled={!editable}
        placeholder={opts.placeholder}
        value={(data[who] as DocIssuer)[key] ?? ""}
        onChange={(e) => party(who, key, e.target.value)}
        className={input}
      />
    </div>
  );
  const line = (i: number, patch: Partial<DocData["lines"][number]>) =>
    setData((d) => ({ ...d, lines: d.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)) }));
  const number = (v: string) => (v === "" ? 0 : Number(v.replace(",", ".")) || 0);

  return (
    <div className="max-w-5xl px-[var(--marge)] pt-8 pb-24">
      <BackButton href="/app/documents" />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-semibold text-encre">{DOC_LABEL[doc.kind]} {doc.number}</h1>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${DOC_STATUS_STYLE[doc.status]}`}>{DOC_STATUS[doc.status]}</span>
        {prospectName && doc.prospectId && (
          <Link href={`/app/prospects/${doc.prospectId}`} className="text-sm text-encre/60 underline hover:text-encre">{prospectName}</Link>
        )}
      </div>

      <section className={`${card} mt-5 pt-4`}>
        {doc.status === "brouillon" && (
          <>
            <h2 className="text-2xl font-semibold tracking-[-0.03em] text-encre">Envoyer {quote ? "le devis" : "la facture"} au client</h2>
            <p className="mt-1 text-sm text-encre/60">
              {directMail
                ? `Un clic envoie le message au client, au nom de votre entreprise, avec le lien ${quote ? "du devis : il peut le lire, l'enregistrer en PDF et donner son accord en ligne" : "de la facture"}. Ses réponses arrivent à l'adresse e-mail de votre entreprise.`
                : `Un clic prépare le message avec le lien ${quote ? "du devis : le client peut le lire, l'enregistrer en PDF et donner son accord en ligne" : "de la facture"}. Le message part de votre propre messagerie.`}
            </p>
            {missing.length > 0 && <p className="mt-2 text-sm text-alerte">À compléter avant l&apos;envoi : {missing.join(", ")}.</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {directMail && <button disabled={pending || missing.length > 0 || !data.client.email.trim()} onClick={sendDirect} className={btn.copper} data-envoi-direct>Envoyer par e-mail</button>}
              <button disabled={pending || missing.length > 0 || !data.client.email.trim()} onClick={() => send("mail")} className={directMail ? btn.ghost : btn.copper}>{directMail ? "Ouvrir ma messagerie" : "Envoyer par e-mail"}</button>
              <button disabled={pending || missing.length > 0 || !data.client.phone.trim()} onClick={() => send("sms")} className={btn.ghost}>Envoyer par SMS</button>
              <button disabled={pending || missing.length > 0} onClick={() => send("copy")} className={btn.ghost}>Copier le lien</button>
              <a href={link} target="_blank" rel="noreferrer" onClick={(e) => { if (dirty) { e.preventDefault(); run(async () => { await persist(); window.open(link, "_blank"); }); } }} className={btn.ghost}>Aperçu et PDF</a>
            </div>
            {!data.client.email.trim() && <p className="mt-2 text-xs text-encre/50">Renseignez l&apos;e-mail du client ci-dessous pour l&apos;envoi par e-mail.</p>}
          </>
        )}
        {doc.status !== "brouillon" && (
          <>
            <h2 className="text-2xl font-semibold tracking-[-0.03em] text-encre">
              {doc.status === "envoye" && (quote ? "Devis envoyé : en attente de la réponse du client" : "Facture envoyée : en attente du paiement")}
              {doc.status === "accepte" && `Devis accepté${doc.data.acceptedBy ? ` par ${doc.data.acceptedBy}` : ""}${doc.data.acceptedAt ? ` le ${frDate(doc.data.acceptedAt)}` : ""}`}
              {doc.status === "refuse" && "Devis refusé"}
              {doc.status === "paye" && "Facture payée : le commerce est dans vos clients"}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {doc.status === "envoye" && quote && <button disabled={pending} onClick={() => run(async () => { await status("accepte"); })} className={btn.copper}>Marquer accepté</button>}
              {doc.status === "envoye" && quote && <button disabled={pending} onClick={() => run(async () => { await status("refuse"); })} className={btn.ghost}>Marquer refusé</button>}
              {doc.status === "accepte" && (
                <button disabled={pending} onClick={() => run(async () => { const { id } = await invoiceFromQuote(doc.id); router.push(`/app/documents/${id}`); })} className={btn.copper}>Créer la facture</button>
              )}
              {doc.status === "envoye" && !quote && <button disabled={pending} onClick={() => run(async () => { await status("paye"); setInfo("Paiement enregistré : le commerce est passé dans vos clients."); })} className={btn.copper}>Marquer payée</button>}
              {doc.status === "paye" && doc.prospectId && <Link href="/app/clients" className={btn.copper}>Voir dans Clients</Link>}
              {(doc.status === "envoye" || doc.status === "accepte") && data.client.email.trim() && <button disabled={pending} onClick={directMail ? sendDirect : () => send("mail")} className={btn.ghost}>Renvoyer par e-mail</button>}
              <button disabled={pending} onClick={() => send("copy")} className={btn.ghost}>Copier le lien</button>
              <a href={link} target="_blank" rel="noreferrer" className={btn.ghost}>Ouvrir et PDF</a>
              {quote && (doc.status === "envoye" || doc.status === "refuse") && <button disabled={pending} onClick={() => run(async () => { await status("brouillon"); })} className={btn.ghost}>Modifier le devis</button>}
              {doc.status === "accepte" && <button disabled={pending} onClick={() => run(async () => { await status("envoye"); })} className={btn.small}>Annuler l&apos;acceptation</button>}
              {doc.status === "paye" && <button disabled={pending} onClick={() => run(async () => { await status("envoye"); })} className={btn.small}>Annuler le paiement</button>}
            </div>
            {!quote && <p className="mt-3 text-xs text-encre/50">Une facture envoyée n&apos;est plus modifiable. En cas d&apos;erreur, émettez une facture corrigée.</p>}
          </>
        )}
        {error && <p role="alert" className="mt-3 text-sm text-alerte">{error}</p>}
        {info && <p role="status" className="mt-3 text-sm text-sauge">{info}</p>}
      </section>

      <fieldset disabled={!editable} className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className={`${card} pt-4`}>
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-2xl font-semibold tracking-[-0.03em] text-encre">Votre entreprise</h2>
            {editable && <Link href={`/app/entreprise?retour=${doc.id}`} className={btn.small}>{issuerReady(data.issuer) ? "Modifier" : "Renseigner"}</Link>}
          </div>
          {issuerReady(data.issuer) ? (
            <>
              <p className="mt-3 font-semibold text-encre">{data.issuer.name}</p>
              <p className="mt-1 text-sm leading-relaxed text-encre/70">
                {data.issuer.address}<br />
                {data.issuer.postalCode} {data.issuer.city}<br />
                SIRET {data.issuer.siret}
                {data.issuer.vatNumber && <><br />TVA {data.issuer.vatNumber}</>}
                {(data.issuer.phone || data.issuer.email) && <><br />{[data.issuer.phone, data.issuer.email].filter(Boolean).join(" · ")}</>}
                {data.issuer.iban && <><br />IBAN {data.issuer.iban}</>}
              </p>
              <p className="mt-3 text-xs text-encre/50">Repris automatiquement sur tous vos devis et factures.</p>
            </>
          ) : (
            <>
              <p className="mt-1 text-xs text-encre/50">À remplir une seule fois : vos coordonnées seront reprises sur tous vos prochains documents.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {field("issuer", "name", "Nom ou raison sociale", { span: true })}
                {field("issuer", "address", "Adresse", { span: true })}
                {field("issuer", "postalCode", "Code postal")}
                {field("issuer", "city", "Ville")}
                {field("issuer", "siret", "SIRET")}
                {field("issuer", "vatNumber", "N° de TVA", { placeholder: "Si vous facturez la TVA" })}
                {field("issuer", "email", "E-mail", { type: "email" })}
                {field("issuer", "phone", "Téléphone", { type: "tel" })}
                {field("issuer", "iban", "IBAN (pour le paiement)", { span: true })}
              </div>
            </>
          )}
        </section>
        <section className={`${card} pt-4`}>
          <h2 className="text-2xl font-semibold tracking-[-0.03em] text-encre">Client</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {field("client", "name", "Nom du commerce", { span: true })}
            {field("client", "address", "Adresse", { span: true })}
            {field("client", "postalCode", "Code postal")}
            {field("client", "city", "Ville")}
            {field("client", "email", "E-mail du client", { type: "email", placeholder: "Pour l'envoi en un clic" })}
            {field("client", "phone", "Téléphone", { type: "tel" })}
            {field("client", "siret", "SIRET", { span: true })}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="issuedAt">Date</label>
              <input id="issuedAt" type="date" value={data.issuedAt} onChange={(e) => e.target.value && setData((d) => ({ ...d, issuedAt: e.target.value }))} className={input} />
            </div>
            <div>
              <label className={label} htmlFor="dueAt">{quote ? "Valable jusqu'au" : "Échéance"}</label>
              <input id="dueAt" type="date" value={data.dueAt} onChange={(e) => e.target.value && setData((d) => ({ ...d, dueAt: e.target.value }))} className={input} />
            </div>
          </div>
        </section>

        <section className={`${card} pt-4 lg:col-span-2`}>
          <h2 className="text-2xl font-semibold tracking-[-0.03em] text-encre">Prestations</h2>
          <div className="mt-4 space-y-3">
            {data.lines.map((l, i) => (
              <div key={i} className="grid gap-2 sm:grid-cols-[1fr_5rem_8rem_7rem_2rem] sm:items-end">
                <div>
                  {i === 0 && <span className={`${label} hidden sm:block`}>Désignation</span>}
                  <input aria-label={`Désignation de la ligne ${i + 1}`} value={l.label} onChange={(e) => line(i, { label: e.target.value })} className={input} />
                </div>
                <div>
                  {i === 0 && <span className={`${label} hidden sm:block`}>Qté</span>}
                  <input aria-label={`Quantité de la ligne ${i + 1}`} inputMode="decimal" value={String(l.qty)} onChange={(e) => line(i, { qty: number(e.target.value) })} className={input} />
                </div>
                <div>
                  {i === 0 && <span className={`${label} hidden sm:block`}>Prix HT</span>}
                  <input aria-label={`Prix unitaire de la ligne ${i + 1}`} inputMode="decimal" value={String(l.unitPrice)} onChange={(e) => line(i, { unitPrice: number(e.target.value) })} className={input} />
                </div>
                <p className="py-2.5 text-right text-sm font-semibold text-encre">{money(l.qty * l.unitPrice)}</p>
                {editable && (
                  <button type="button" aria-label={`Supprimer la ligne ${i + 1}`} onClick={() => setData((d) => ({ ...d, lines: d.lines.filter((_, j) => j !== i) }))} className="py-2.5 text-encre/40 hover:text-alerte">✕</button>
                )}
              </div>
            ))}
          </div>
          {editable && (
            <button type="button" onClick={() => setData((d) => ({ ...d, lines: [...d.lines, { label: "", qty: 1, unitPrice: 0 }] }))} className={`${btn.small} mt-3`}>+ Ajouter une ligne</button>
          )}
          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <label className={label} htmlFor="vat">TVA</label>
              <select id="vat" value={data.vatRate} onChange={(e) => setData((d) => ({ ...d, vatRate: Number(e.target.value) }))} className={input}>
                {VAT.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
              </select>
            </div>
            <dl className="min-w-56 text-sm">
              <div className="flex justify-between gap-6 py-0.5"><dt className="text-encre/60">Total HT</dt><dd>{money(t.ht)}</dd></div>
              <div className="flex justify-between gap-6 py-0.5"><dt className="text-encre/60">TVA</dt><dd>{data.vatRate > 0 ? money(t.vat) : "non applicable"}</dd></div>
              <div className="mt-1 flex justify-between gap-6 border-t border-encre/15 pt-2 text-base font-semibold text-encre"><dt>{data.vatRate > 0 ? "Total TTC" : "Total à payer"}</dt><dd>{money(t.ttc)}</dd></div>
            </dl>
          </div>
          <div className="mt-4">
            <label className={label} htmlFor="doc-notes">Conditions et remarques</label>
            <textarea id="doc-notes" rows={3} value={data.notes} onChange={(e) => setData((d) => ({ ...d, notes: e.target.value }))} className={input} />
          </div>
        </section>
      </fieldset>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {editable && <button disabled={pending || !dirty} onClick={() => run(async () => { await persist(); setInfo("Document enregistré."); })} className={btn.primary}>Enregistrer</button>}
          {editable && <span className="text-xs text-encre/50">{dirty ? "Modifications non enregistrées" : "Tout est enregistré"}</span>}
        </div>
        {(quote || doc.status === "brouillon") && (
          <button
            disabled={pending}
            onClick={() => {
              if (!window.confirm(`Supprimer ${quote ? "ce devis" : "cette facture"} ?`)) return;
              run(async () => { await deleteDocument(doc.id); router.push("/app/documents"); });
            }}
            className="text-sm font-semibold text-alerte/80 hover:text-alerte"
          >
            Supprimer
          </button>
        )}
      </div>
    </div>
  );
}
