"use client";

import { errorText } from "@/lib/errors";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createDocument } from "@/app/actions";
import { btn } from "@/components/ui/styles";
import { DOC_LABEL, DOC_STATUS, DOC_STATUS_STYLE, money } from "@/lib/documents";
import type { Doc, DocKind } from "@/lib/types";

export type DocSummary = Pick<Doc, "id" | "kind" | "number" | "status" | "total">;

/** Devis et factures d'un prospect : liste et création en un clic. */
export function DocButtons({ prospectId, docs, compact = false }: { prospectId: string; docs: DocSummary[]; compact?: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const create = (kind: DocKind) =>
    start(async () => {
      setError(null);
      try {
        const { id } = await createDocument(prospectId, kind);
        router.push(`/app/documents/${id}`);
      } catch (e) {
        setError(errorText(e, "Création impossible."));
      }
    });
  return (
    <div>
      {docs.length > 0 && (
        <ul className="mb-3 space-y-1.5">
          {docs.map((d) => (
            <li key={d.id}>
              <Link href={`/app/documents/${d.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-encre/10 px-3 py-2 text-sm hover:border-encre/30">
                <span className="font-semibold text-encre">{DOC_LABEL[d.kind]} {d.number}</span>
                <span className="flex items-center gap-2">
                  <span className="text-encre/70">{money(d.total)}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${DOC_STATUS_STYLE[d.status]}`}>{DOC_STATUS[d.status]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2">
        <button disabled={pending} onClick={() => create("devis")} className={compact ? btn.small : btn.copper}>{pending ? "Création…" : "Créer un devis"}</button>
        <button disabled={pending} onClick={() => create("facture")} className={compact ? btn.small : btn.ghost}>Créer une facture</button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-alerte">{error}</p>}
    </div>
  );
}
