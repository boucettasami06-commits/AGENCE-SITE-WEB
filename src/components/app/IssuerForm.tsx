"use client";

import { errorText } from "@/lib/errors";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveIssuer } from "@/app/actions";
import { btn, card, input, label } from "@/components/ui/styles";
import type { DocIssuer } from "@/lib/types";

const FIELDS: { key: keyof DocIssuer; text: string; span?: boolean; type?: string; placeholder?: string }[] = [
  { key: "name", text: "Nom ou raison sociale", span: true },
  { key: "address", text: "Adresse", span: true },
  { key: "postalCode", text: "Code postal" },
  { key: "city", text: "Ville" },
  { key: "siret", text: "SIRET" },
  { key: "vatNumber", text: "N° de TVA", placeholder: "Si vous facturez la TVA" },
  { key: "email", text: "Adresse e-mail de l'entreprise", type: "email", placeholder: "contact@votre-entreprise.fr" },
  { key: "phone", text: "Téléphone", type: "tel" },
  { key: "iban", text: "IBAN (affiché sur les factures)", span: true },
];

/** Coordonnées de l'entreprise : saisies une fois, reprises sur tous les devis et factures. */
export function IssuerForm({ initial, back }: { initial: DocIssuer; back: string | null }) {
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className={`${card} mt-6 pt-4`}
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          try {
            await saveIssuer(data);
            if (back) router.push(back);
            else {
              setDone(true);
              router.refresh();
            }
          } catch (err) {
            setError(errorText(err, "Enregistrement impossible."));
          }
        });
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <div key={f.key} className={f.span ? "sm:col-span-2" : ""}>
            <label className={label} htmlFor={`ent-${f.key}`}>{f.text}</label>
            <input
              id={`ent-${f.key}`}
              type={f.type ?? "text"}
              placeholder={f.placeholder}
              value={data[f.key]}
              onChange={(e) => {
                setDone(false);
                setData((d) => ({ ...d, [f.key]: e.target.value }));
              }}
              className={input}
            />
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button disabled={pending} className={btn.copper}>{pending ? "Enregistrement…" : back ? "Enregistrer et revenir au document" : "Enregistrer"}</button>
        {done && <span role="status" className="text-sm text-sauge">Coordonnées enregistrées : elles sont reprises sur tous vos documents.</span>}
        {error && <span role="alert" className="text-sm text-alerte">{error}</span>}
      </div>
    </form>
  );
}
