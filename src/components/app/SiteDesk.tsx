"use client";

import { useEffect, useState, useTransition } from "react";
import { deleteSiteRequest, markRequestsSeen, saveSiteLegal } from "@/app/site-actions";
import { btn, card, input, label } from "@/components/ui/styles";
import { errorText } from "@/lib/errors";
import { REQUEST_LABEL } from "@/lib/site-request";
import type { SiteLegal, SiteRequest } from "@/lib/types";

const when = (iso: string) => new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });

/**
 * Le site d'un client, côté gestion : les demandes que ses visiteurs ont envoyées par le formulaire,
 * et les informations que ses mentions légales doivent afficher.
 */
export function SiteDesk({
  prospectId,
  businessName,
  merchantEmail,
  live,
  mailReady,
  requests,
  legal,
  knownSiret,
}: {
  prospectId: string;
  businessName: string;
  merchantEmail: string | null;
  /** Le site est en ligne : son formulaire enregistre les demandes et ses pages légales sont publiques. */
  live: boolean;
  /** L'envoi d'e-mails est configuré : chaque demande part aussi au commerçant. */
  mailReady: boolean;
  requests: SiteRequest[];
  legal: SiteLegal | null;
  knownSiret: string | null;
}) {
  const [list, setList] = useState(requests);
  const [form, setForm] = useState<SiteLegal>({ company: legal?.company ?? "", director: legal?.director ?? "", siret: legal?.siret || knownSiret || "" });
  const [saved, setSaved] = useState<null | "ok" | string>(null);
  const [pending, start] = useTransition();
  const fresh = requests.filter((r) => !r.seenAt).length;

  // Les demandes affichées sont marquées lues, sans attendre un clic.
  useEffect(() => {
    if (fresh) markRequestsSeen(prospectId).catch(() => undefined);
  }, [fresh, prospectId]);

  const remove = (r: SiteRequest) => {
    if (!window.confirm("Supprimer cette demande ? Elle ne pourra pas être récupérée.")) return;
    setList((l) => l.filter((x) => x.id !== r.id));
    start(() => deleteSiteRequest(r.id, prospectId).catch(() => setList(requests)));
  };
  const forward = (r: SiteRequest) =>
    `mailto:${merchantEmail ?? ""}?subject=${encodeURIComponent(`${REQUEST_LABEL[r.mode] ?? "Demande"} reçue sur votre site — ${r.name || r.contact}`)}&body=${encodeURIComponent(
      [`Demande reçue le ${when(r.createdAt)} sur le site de ${businessName} :`, "", ...(r.name ? [`Nom : ${r.name}`] : []), ...(r.contact ? [`Contact : ${r.contact}`] : []), ...r.lines].join("\n"),
    )}`;
  const save = () => {
    setSaved(null);
    start(async () => {
      try {
        setForm(await saveSiteLegal(prospectId, form));
        setSaved("ok");
      } catch (e) {
        setSaved(errorText(e, "Enregistrement impossible."));
      }
    });
  };
  const missing = [!form.siret && "le SIRET", !form.director && "le responsable de la publication"].filter(Boolean) as string[];

  return (
    <section className={`${card} p-5`} data-bureau-site>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold text-encre">Demandes reçues par le site</h2>
        {fresh > 0 && <span className="rounded-full bg-cuivre-100 px-2.5 py-0.5 text-xs font-semibold text-cuivre-900" data-nouvelles>{fresh} nouvelle{fresh > 1 ? "s" : ""}</span>}
      </div>
      {!live ? (
        <p className="mt-2 text-sm text-encre/60">Le formulaire d&apos;une démonstration n&apos;envoie rien. Une fois le site mis en ligne, chaque demande de ses visiteurs s&apos;affichera ici.</p>
      ) : (
        <p className="mt-2 text-sm text-encre/60">
          {mailReady && merchantEmail
            ? `Chaque demande est transmise par e-mail à ${merchantEmail} et gardée ici douze mois.`
            : "Chaque demande est gardée ici douze mois. L'envoi automatique par e-mail au commerçant n'est pas encore activé : le visiteur l'envoie depuis sa messagerie, et vous pouvez la transférer d'ici."}
        </p>
      )}
      {list.length > 0 && (
        <ul className="mt-4 divide-y divide-encre/10" data-demandes>
          {list.map((r) => (
            <li key={r.id} className="py-3" data-demande={r.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className="text-sm font-semibold text-encre">
                  {REQUEST_LABEL[r.mode] ?? "Demande"}
                  {r.name && ` · ${r.name}`}
                </p>
                <p className="text-xs text-encre/50">{when(r.createdAt)}</p>
              </div>
              {r.contact && <p className="mt-0.5 text-sm text-encre/80">{r.contact}</p>}
              <ul className="mt-1 space-y-0.5 text-sm text-encre/65">
                {r.lines.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ul>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${r.mailed ? "bg-sauge/15 text-sauge" : "bg-encre/5 text-encre/60"}`}>{r.mailed ? "Transmise au commerçant par e-mail" : "Non transmise par le site"}</span>
                {merchantEmail && <a href={forward(r)} className={btn.small}>Transférer par e-mail</a>}
                <button type="button" onClick={() => remove(r)} disabled={pending} className="text-xs font-semibold text-alerte hover:underline">Supprimer</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {live && list.length === 0 && <p className="mt-3 rounded-xl bg-ivoire-200 px-3 py-2 text-sm text-encre/60" data-aucune-demande>Aucune demande pour l&apos;instant.</p>}

      <div className="mt-6 border-t border-encre/10 pt-5" data-mentions-site>
        <h3 className="font-semibold text-encre">Mentions légales du site</h3>
        <p className="mt-1 text-sm text-encre/60">
          Le site en ligne a ses pages « Mentions légales » et « Confidentialité », remplies avec les coordonnées du commerce. Complétez ce que la fiche ne connaît pas.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className={label}>Raison sociale (si elle diffère de « {businessName} »)</span>
            <input className={input} value={form.company} maxLength={160} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="SARL Dupont et fils" data-champ-raison />
          </label>
          <label>
            <span className={label}>Responsable de la publication</span>
            <input className={input} value={form.director} maxLength={120} onChange={(e) => setForm({ ...form, director: e.target.value })} placeholder="Prénom Nom" data-champ-responsable />
          </label>
          <label>
            <span className={label}>SIRET</span>
            <input className={input} value={form.siret} maxLength={20} inputMode="numeric" onChange={(e) => setForm({ ...form, siret: e.target.value })} placeholder="14 chiffres" data-champ-siret />
          </label>
        </div>
        {missing.length > 0 && <p className="mt-2 text-xs text-cuivre-800" data-mentions-manquantes>À compléter avant la mise en ligne : {missing.join(" et ")}.</p>}
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" onClick={save} disabled={pending} className={btn.primary} data-enregistrer-mentions>
            {pending ? "Enregistrement…" : "Enregistrer"}
          </button>
          {saved === "ok" && <span className="text-sm text-sauge" role="status">Enregistré ✓</span>}
          {saved && saved !== "ok" && <span className="text-sm text-alerte" role="alert">{saved}</span>}
        </div>
      </div>
    </section>
  );
}
