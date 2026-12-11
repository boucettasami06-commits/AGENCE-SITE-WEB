"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { deleteProspect, updateProspect } from "@/app/actions";
import { DocButtons, type DocSummary } from "@/components/app/DocButtons";
import { btn, card, input, label, STATUS_STYLE } from "@/components/ui/styles";
import { phoneLookup } from "@/lib/contact";
import { defaultMessage } from "@/lib/message";
import { TEMPLATES } from "@/lib/sites/content";
import { STATUSES, type Prospect, type ProspectStatus, type TemplateId, type TeamMember } from "@/lib/types";

interface SiteInfo {
  id: string;
  slug: string;
  template: TemplateId;
  publishedAt: string | null;
  hero: string;
  dirty: boolean;
}

export function ProspectSheet({
  prospect,
  site,
  origin,
  members,
  docs,
}: {
  prospect: Prospect;
  docs: DocSummary[];
  site: SiteInfo | null;
  origin: string;
  members: TeamMember[] | null;
}) {
  const [p, setP] = useState(prospect);
  const [notes, setNotes] = useState(prospect.notes);
  const [savedNotes, setSavedNotes] = useState(prospect.notes);
  const [copied, setCopied] = useState<"lien" | "message" | null>(null);
  const [pending, start] = useTransition();

  const link = site?.publishedAt ? `${origin}/s/${site.slug}` : null;
  const [message, setMessage] = useState<string | null>(prospect.message);
  const shownMessage = message ?? defaultMessage(p, link);

  const patch = (data: Parameters<typeof updateProspect>[1]) => {
    setP((x) => ({ ...x, ...data }));
    start(async () => {
      const next = await updateProspect(p.id, data);
      setP(next);
    });
  };

  const copy = async (text: string, what: "lien" | "message") => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(what);
    setTimeout(() => setCopied(null), 2200);
  };

  const missingLink = link && !shownMessage.includes(link);
  const tpl = site && TEMPLATES.find((t) => t.id === site.template);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
      <Link href="/app/prospects" className="text-sm font-semibold text-encre/60 hover:text-encre">← Tous les prospects</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-3xl text-encre sm:text-4xl">{p.name}</h1>
            {p.fictitious && <span className="rounded bg-encre/5 px-2 py-0.5 text-xs font-bold text-encre/60 uppercase">Commerce fictif</span>}
          </div>
          <p className="mt-1 text-encre/60">{p.activity} · {p.city}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${STATUS_STYLE[p.status]}`}>
          {STATUSES.find((s) => s.id === p.status)?.label}
        </span>
      </div>

      {/* Statut */}
      <ol className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5" aria-label="Statut du prospect">
        {STATUSES.map((s, i) => {
          const idx = STATUSES.findIndex((x) => x.id === p.status);
          const on = s.id === p.status;
          return (
            <li key={s.id}>
              <button
                onClick={() => patch({ status: s.id as ProspectStatus })}
                aria-pressed={on}
                className={`w-full rounded-xl border px-3 py-2.5 text-left text-sm transition ${on ? "border-encre bg-encre text-ivoire" : i < idx ? "border-encre/20 bg-encre-100/60 text-encre" : "border-encre/10 bg-white text-encre/60 hover:border-encre/30"}`}
              >
                <span className="block text-[11px] opacity-60">Étape {i + 1}</span>
                <span className="font-semibold">{s.label}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-6">
          <section className={`${card} p-5`}>
            <h2 className="font-semibold text-encre">Coordonnées</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-encre/50">Adresse</dt><dd className="text-right">{p.address}, {p.postalCode} {p.city}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-encre/50">Téléphone</dt><dd>{p.phone ? <a className="underline" href={`tel:${p.phone.replace(/\s/g, "")}`}>{p.phone}</a> : "À trouver"}</dd></div>
              {!p.phone && !p.fictitious && (
                <div className="rounded-xl border border-encre/10 p-3">
                  <p className="text-xs text-encre/60">
                    Chercher le numéro :{" "}
                    {phoneLookup(p).map((l, k) => (
                      <span key={l.label}>{k > 0 && " · "}<a href={l.href} target="_blank" rel="noreferrer" className="font-semibold text-cuivre-800 underline">{l.label}</a></span>
                    ))}
                    , puis collez-le ici.
                  </p>
                  <form
                    className="mt-2 flex gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const v = String(new FormData(e.currentTarget).get("tel") ?? "").trim();
                      if (v) patch({ phone: v });
                    }}
                  >
                    <input name="tel" type="tel" aria-label="Numéro de téléphone du commerce" placeholder="01 23 45 67 89" className={input} />
                    <button className={btn.small}>Enregistrer</button>
                  </form>
                </div>
              )}
              <div className="flex justify-between gap-4"><dt className="text-encre/50">Site actuel</dt><dd className="truncate">{p.website ? <span title={p.website}>Site détecté</span> : <span className="text-cuivre-800">Aucun site détecté</span>}</dd></div>
              {members && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-encre/50">Prospecteur</dt>
                  <dd>
                    <select
                      aria-label="Prospecteur chargé de ce commerce"
                      value={p.assignedTo ?? ""}
                      onChange={(e) => patch({ assignedTo: e.target.value || null })}
                      className="rounded-full border-0 bg-encre-100/60 px-3 py-1.5 text-sm font-semibold text-encre ring-1 ring-encre/10"
                    >
                      <option value="">Non attribué</option>
                      {members.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
                    </select>
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4"><dt className="text-encre/50">Source</dt><dd>{p.source === "demo" ? "Démo — commerce fictif" : p.source === "sirene" ? "Registre des entreprises (SIRENE)" : p.source === "osm" ? "OpenStreetMap" : "Google Places"}</dd></div>
            </dl>
            {p.phone && (
              <a href={`tel:${p.phone.replace(/[^\d+]/g, "")}`} className={`${btn.copper} mt-4 w-full`}>☎ Appeler {p.phone}</a>
            )}
          </section>

          <section className={`${card} p-5`}>
            <h2 className="font-semibold text-encre">Devis et factures</h2>
            <p className="mt-1 mb-3 text-xs text-encre/50">Le devis est prérempli avec ce commerce : vérifiez le prix, puis envoyez-le en un clic.</p>
            <DocButtons prospectId={p.id} docs={docs} />
          </section>

          <section className={`${card} p-5`}>
            <h2 className="font-semibold text-encre">Suivi</h2>
            <div className="mt-4">
              <label className={label} htmlFor="relance">Date de relance</label>
              <div className="flex gap-2">
                <input
                  id="relance"
                  type="date"
                  value={p.followUpDate ?? ""}
                  onChange={(e) => patch({ followUpDate: e.target.value || null })}
                  className={input}
                />
                {p.followUpDate && <button onClick={() => patch({ followUpDate: null })} className={btn.small}>Effacer</button>}
              </div>
            </div>
            <div className="mt-4">
              <label className={label} htmlFor="notes">Notes</label>
              <textarea
                id="notes"
                rows={5}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                onBlur={() => notes !== savedNotes && (patch({ notes }), setSavedNotes(notes))}
                placeholder="Gérant rencontré, besoins, objections, prochaine étape…"
                className={input}
              />
              <div className="mt-2 flex items-center justify-between text-xs text-encre/50">
                <span>{pending ? "Enregistrement…" : notes === savedNotes ? "Notes enregistrées" : "Modifications non enregistrées"}</span>
                <button
                  onClick={() => {
                    patch({ notes });
                    setSavedNotes(notes);
                  }}
                  disabled={notes === savedNotes}
                  className={btn.small}
                >
                  Enregistrer les notes
                </button>
              </div>
            </div>
          </section>

          <form action={() => deleteProspect(p.id)} onSubmit={(e) => { if (!confirm(`Supprimer ${p.name} et sa démo ?`)) e.preventDefault(); }}>
            <button className="text-sm font-semibold text-alerte/80 hover:text-alerte">Supprimer ce prospect</button>
          </form>
        </div>

        <div className="space-y-6">
          <section className={`${card} overflow-hidden`}>
            {site ? (
              <>
                <div className="relative h-40">
                  <img src={site.hero} alt="" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-encre-900/80 to-transparent" />
                  <p className="absolute bottom-3 left-5 text-ivoire">
                    <span className="block text-xs text-ivoire/70">Site sur mesure · {tpl?.label}</span>
                    <span className="font-display text-xl">{site.publishedAt ? "Publiée" : "Brouillon non publié"}</span>
                  </p>
                </div>
                <div className="space-y-3 p-5">
                  {link ? (
                    <>
                      <div className="flex items-center gap-2 rounded-xl bg-ivoire-200 px-3 py-2">
                        <span className="min-w-0 flex-1 truncate font-mono text-xs text-encre" data-testid="demo-link">{link}</span>
                        <button onClick={() => copy(link, "lien")} className={btn.small}>{copied === "lien" ? "Copié ✓" : "Copier"}</button>
                        <a href={link} target="_blank" rel="noreferrer" className={btn.small}>Ouvrir ↗</a>
                      </div>
                      {site.dirty && <p className="text-xs text-cuivre-800">Des modifications ne sont pas encore publiées.</p>}
                    </>
                  ) : (
                    <p className="text-sm text-encre/60">Publiez la démo depuis l&apos;éditeur pour obtenir un lien partageable.</p>
                  )}
                  <Link href={`/app/sites/${site.id}`} className={`${btn.primary} w-full`}>Modifier la démo</Link>
                </div>
              </>
            ) : (
              <div className="p-6 text-center">
                <p className="font-display text-2xl text-encre">Pas encore de démo</p>
                <p className="mt-1 text-sm text-encre/60">Un site unique est composé pour ce commerce, à partir de son métier et de ses informations.</p>
                <Link href={`/app/prospects/${p.id}/demo`} className={`${btn.copper} mt-5`}>Créer une démo</Link>
              </div>
            )}
          </section>

          <section className={`${card} p-5`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold text-encre">Message de prospection</h2>
              {message !== null && (
                <button onClick={() => { setMessage(null); patch({ message: null }); }} className="text-xs font-semibold text-encre/50 hover:text-encre">
                  Revenir au modèle
                </button>
              )}
            </div>
            <p className="mt-1 text-xs text-encre/50">Modifiez-le librement, copiez-le, puis envoyez-le vous-même (e-mail, SMS, messagerie).</p>
            <textarea
              aria-label="Message de prospection"
              rows={13}
              value={shownMessage}
              onChange={(e) => setMessage(e.target.value)}
              onBlur={() => message !== null && message !== p.message && patch({ message })}
              className={`${input} mt-3 font-[inherit] leading-relaxed`}
            />
            {missingLink && (
              <button onClick={() => setMessage(`${shownMessage}\n\n${link}`)} className="mt-2 text-xs font-semibold text-cuivre-800 hover:underline">
                Le lien de la démo n&apos;est pas dans le message — l&apos;ajouter
              </button>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={() => {
                  if (message !== null && message !== p.message) patch({ message });
                  void copy(shownMessage, "message");
                }}
                className={btn.copper}
              >
                {copied === "message" ? "Message copié ✓" : "Copier le message"}
              </button>
              {link && p.status === "a_contacter" && (
                <button onClick={() => patch({ status: "r1" })} className={btn.ghost}>
                  Passer en R1
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
