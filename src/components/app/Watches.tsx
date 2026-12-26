"use client";

import { Icon } from "@/components/ui/Icon";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { removeWatch } from "@/app/actions";
import { errorText } from "@/lib/errors";
import { openedLabel } from "@/lib/recent";
import type { Watch } from "@/lib/types";

/**
 * Lance le passage quotidien des veilles : une fois par jour et par navigateur, sans rien bloquer.
 * (Le serveur ne relance de toute façon une veille que toutes les vingt heures.)
 */
export function WatchRunner() {
  const router = useRouter();
  useEffect(() => {
    const day = new Date().toISOString().slice(0, 10);
    try {
      if (localStorage.getItem("dv-veille") === day) return;
      localStorage.setItem("dv-veille", day);
    } catch {
      return;
    }
    let again = 3;
    const pass = () => {
      fetch("/api/veille", { method: "POST" })
        .then((r) => (r.ok ? r.json() : null))
        .then((out: { ran?: { found: number }[]; remaining?: number } | null) => {
          if (out?.ran?.some((x) => x.found > 0)) router.refresh();
          // S'il reste des veilles à passer (plus de trois), on enchaîne.
          if (out?.remaining && --again > 0) pass();
        })
        .catch(() => undefined);
    };
    pass();
  }, [router]);
  return null;
}

const when = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "jamais");

/** Les recherches en veille : dernier passage, commerces apparus, suppression. */
export function WatchList({ watches }: { watches: Watch[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [open, setOpen] = useState<string | null>(null);
  if (!watches.length) {
    return (
      <p className="text-sm text-encre/60">
        Aucune recherche en veille. Dans l&apos;<Link href="/app/explorer" className="font-semibold text-cuivre-800 underline">explorateur</Link>, lancez une recherche puis cliquez sur « Mettre cette recherche en veille » : chaque jour, les nouveaux commerces vous seront signalés ici.
      </p>
    );
  }
  return (
    <ul data-veilles>
      {watches.map((w) => {
        const href = `/app/explorer?${new URLSearchParams({ q: w.params.q, pays: w.params.pays || "France", ...(w.params.metier && { metier: w.params.metier }) })}`;
        return (
          <li key={w.id} className="border-b border-encre/5 py-3 text-sm last:border-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Link href={href} className="inline-flex items-center gap-1.5 font-semibold text-encre hover:underline"><Icon name="bell" className="h-4 w-4 text-encre-500" /> {w.label}</Link>
              <span className="text-xs text-encre/55">dernier passage : {when(w.lastRun)}</span>
              {w.fresh.length > 0 && (
                <button type="button" onClick={() => setOpen(open === w.id ? null : w.id)} className="rounded-md bg-sauge-100 px-2.5 py-0.5 text-xs font-semibold text-sauge">
                  {w.fresh.length} nouveau{w.fresh.length > 1 ? "x" : ""} commerce{w.fresh.length > 1 ? "s" : ""} {open === w.id ? "▴" : "▾"}
                </button>
              )}
              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  if (!confirm(`Arrêter la veille « ${w.label} » ?`)) return;
                  setError(null);
                  start(async () => {
                    try {
                      await removeWatch(w.id);
                      router.refresh();
                    } catch (e) {
                      setError(errorText(e, "Suppression impossible."));
                    }
                  });
                }}
                className="ml-auto text-xs font-semibold text-encre/50 hover:text-alerte"
              >
                Arrêter
              </button>
            </div>
            {open === w.id && (
              <ul className="mt-2 space-y-1.5 border-l-2 border-encre/10 pl-3">
                {w.fresh.slice(0, 30).map((b) => (
                  <li key={b.externalId} className="text-xs text-encre/75">
                    <strong className="font-semibold text-encre">{b.name}</strong> · {b.activity} · {b.address}, {b.city}
                    {b.openedAt ? ` · ouvert en ${openedLabel(b.openedAt)}` : ""}
                    {b.phone ? ` · ${b.phone}` : " · numéro à trouver"}
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
      {error && <li role="alert" className="pt-2 text-sm text-alerte">{error}</li>}
    </ul>
  );
}
