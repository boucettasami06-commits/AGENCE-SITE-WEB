"use client";

import { noSiteLabel } from "@/lib/site-check";
import { errorText } from "@/lib/errors";
import { useStages } from "./Stages";
import Link from "next/link";
import { useState, useTransition } from "react";
import { analysePresence, deleteProspect, findProspectPhone, refuseSuggestedSite, setPresenceLink, setProspectWebsite, updateProspect } from "@/app/actions";
import { background } from "@/lib/background";
import { CallDialog, PlanDialog, RemarkDialog } from "@/components/app/CrmDialogs";
import { TeamComments } from "@/components/app/TeamComments";
import { DocButtons, type DocSummary } from "@/components/app/DocButtons";
import { DomainSection } from "@/components/app/DomainSection";
import { SiteDesk } from "@/components/app/SiteDesk";
import type { SiteLegal, SiteRequest } from "@/lib/types";
import { CompanyProfile } from "@/components/app/CompanyProfile";
import { ReminderList } from "@/components/app/Reminders";
import { ItemRow } from "@/components/calendar/CalendarBoard";
import { openEvent } from "@/components/calendar/EventDialogs";
import { isClosed, todayIn, type CalItem } from "@/lib/calendar";
import { ProspectNav } from "@/components/app/ProspectNav";
import { CALL_RESULTS, fmtWhen, nextState, NOTE_RESULT, PRIORITIES } from "@/lib/crm";
import { btn, card, input, label, STATUS_STYLE } from "@/components/ui/styles";
import { phoneLookup } from "@/lib/contact";
import { defaultMessage } from "@/lib/message";
import { TEMPLATES } from "@/lib/sites/content";
import { isFresh, type Priority, type Prospect, type Reminder, type ProspectStatus, type TemplateId, type TeamMember } from "@/lib/types";

interface SiteInfo {
  id: string;
  slug: string;
  template: TemplateId;
  publishedAt: string | null;
  hero: string;
  dirty: boolean;
}

/** Une démo enregistrée pour ce prospect (toutes sont gardées dans « Mes démos »). */
export interface DemoInfo {
  /** Ouvertures comptées du lien public (hors visites d'une personne connectée à l'outil). */
  views?: { n: number; last: string } | null;
  id: string;
  slug: string;
  publishedAt: string | null;
  createdAt: string;
  hero: string | null;
  label: string;
  waiting: boolean;
}

export function ProspectSheet({
  prospect,
  calendar = [],
  canPlan = true,
  reminders,
  meId,
  site,
  demos = [],
  origin,
  members,
  docs,
  hostName,
  googlePhone = false,
  hasModel = false,
  desk = null,
  quotesOffer = null,
}: {
  /** Offre qui ouvre les devis et factures, quand celle du compte ne les comprend pas. */
  quotesOffer?: string | null;
  /** Site du client : demandes reçues par son formulaire et mentions légales. Absent tant qu'aucune démo n'est publiée. */
  desk?: { live: boolean; mailReady: boolean; requests: SiteRequest[]; legal: SiteLegal | null } | null;
  /** Un modèle de site Websolt existe pour ce métier. */
  hasModel?: boolean;
  /** La recherche des numéros sur Google Places est activée pour ce compte. */
  googlePhone?: boolean;
  prospect: Prospect;
  /** Événements du calendrier rattachés à cette fiche (rendez-vous, tâches, relances). */
  calendar?: CalItem[];
  /** L'offre comprend les rendez-vous du calendrier. */
  canPlan?: boolean;
  reminders: Reminder[];
  meId: string;
  docs: DocSummary[];
  site: SiteInfo | null;
  /** Toutes les démos du prospect, la principale d'abord. */
  demos?: DemoInfo[];
  origin: string;
  members: TeamMember[] | null;
  /** Hébergeur des noms de domaine, si son accès est configuré. */
  hostName: string | null;
}) {
  const STATUSES = useStages();
  const [p, setP] = useState(prospect);
  const [notes, setNotes] = useState(prospect.notes);
  const [savedNotes, setSavedNotes] = useState(prospect.notes);
  const [copied, setCopied] = useState<"lien" | "message" | null>(null);
  const [pending, start] = useTransition();
  const [dialog, setDialog] = useState<"appel" | "remarque" | "rdv" | null>(null);
  const [phoneState, setPhoneState] = useState<"idle" | "busy" | "none" | string>("idle");
  // Numéro affiché par Google Maps, le temps de la page : jamais enregistré.
  const [mapsPhone, setMapsPhone] = useState<string | null>(null);
  const next = nextState(p);

  // Domaine confirmé : c'est lui le lien public du site.
  const link = site?.publishedAt ? (prospect.domainStatus === "connecte" && prospect.domain ? `https://${prospect.domain}` : `${origin}/s/${site.slug}`) : null;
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
      <ProspectNav id={p.id} />
      <CompanyProfile
        p={p}
        hasModel={hasModel}
        googleEnabled={googlePhone}
        onPlan={() => setDialog("rdv")}
        onNote={() => setDialog("remarque")}
        onProspect={(x) => setP((cur) => ({ ...cur, ...x }))}
        hasSite={Boolean(site)}
        status={<a href="#etapes" className={`rounded-full px-3 py-1 text-sm font-semibold ${STATUS_STYLE[p.status]}`}>{STATUSES.find((s) => s.id === p.status)?.label}</a>}
      />

      {/* Statut */}
      <ol id="etapes" className="mt-6 grid scroll-mt-20 grid-cols-3 gap-2 sm:grid-cols-5 xl:grid-cols-9" aria-label="Statut du prospect">
        {STATUSES.map((s, i) => {
          const idx = STATUSES.findIndex((x) => x.id === p.status);
          const on = s.id === p.status;
          return (
            <li key={s.id}>
              <button
                onClick={() => patch({ status: s.id as ProspectStatus })}
                aria-pressed={on}
                className={`h-full w-full rounded-xl border px-2.5 py-2 text-left text-[13px] leading-tight transition ${on ? "border-encre bg-encre text-ivoire" : i < idx ? "border-encre/20 bg-encre-100/60 text-encre" : "border-encre/10 bg-white text-encre/60 hover:border-encre/30"}`}
              >
                <span className="block text-[11px] opacity-60">Étape {i + 1}</span>
                <span className="font-semibold">{s.label}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-4 flex flex-wrap items-center gap-2" data-crm-actions>
        <button onClick={() => setDialog("appel")} className={btn.primary}>☎ Enregistrer un appel</button>
        <button onClick={() => setDialog("rdv")} className={btn.ghost}>Planifier un RDV ou une relance</button>
        <button onClick={() => setDialog("remarque")} className={btn.ghost}>Ajouter une remarque</button>
        {next && (
          <span className={`ml-auto rounded-full px-3 py-1.5 text-sm font-semibold ${next.late ? "bg-alerte/10 text-alerte" : next.today ? "bg-cuivre-100 text-cuivre-800" : "bg-encre/5 text-encre/70"}`}>
            {next.late ? "⚑ En retard : " : "Prochaine étape : "}{next.type} · {fmtWhen(next.date, next.time)}{p.nextPlace ? ` · ${p.nextPlace}` : ""}
          </span>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <div className="min-w-0 space-y-6">
          <section id="coordonnees" className={`${card} scroll-mt-20 p-5`}>
            <h2 className="font-semibold text-encre">Coordonnées</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-encre/50">Adresse</dt><dd className="text-right">{[p.address, `${p.postalCode} ${p.city}`.trim()].filter(Boolean).join(", ") || "—"}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-encre/50">Téléphone</dt><dd>{p.phone ? <a className="underline" href={`tel:${p.phone.replace(/\s/g, "")}`}>{p.phone}</a> : mapsPhone ? <><a className="underline" href={`tel:${mapsPhone.replace(/\s/g, "")}`} data-numero-google>{mapsPhone}</a> <span translate="no" className="text-xs text-encre/70">Google Maps</span></> : "À trouver"}</dd></div>
              {!p.phone && !p.fictitious && (
                <div className="rounded-xl border border-encre/10 p-3">
                  <p className="text-xs text-encre/60">
                    Chercher le numéro :{" "}
                    {phoneLookup(p).map((l, k) => (
                      <span key={l.label}>{k > 0 && " · "}<a href={l.href} target="_blank" rel="noreferrer" className="font-semibold text-cuivre-800 underline">{l.label}</a></span>
                    ))}
                    , puis collez-le ici.
                  </p>
                  {p.presence.phoneCheck && p.presence.phoneCheck.status !== "trouve" && (
                    <p className="mt-1.5 text-xs font-medium text-encre/70" data-numero-introuvable>
                      Numéro introuvable sur Google ({p.presence.phoneCheck.status === "sans_numero" ? "sa fiche n'en affiche aucun" : "aucune fiche ne correspond avec certitude"}), vérifié le {new Date(p.presence.phoneCheck.at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" })}.
                    </p>
                  )}
                  {googlePhone && !mapsPhone && (!p.presence.phoneCheck || p.presence.phoneCheck.status === "trouve") && (
                    <button
                      type="button"
                      disabled={phoneState === "busy"}
                      onClick={() => {
                        setPhoneState("busy");
                        findProspectPhone(p.id)
                          .then(({ phone, status, prospect }) => {
                            setP((x) => ({ ...x, phone: prospect.phone, presence: prospect.presence }));
                            setMapsPhone(prospect.phone ? null : phone);
                            setPhoneState(phone ? "idle" : status === "plafond" ? "Le plafond de recherches Google de ce mois-ci est atteint. Il repart le 1er du mois." : status === "erreur" || status === "desactive" ? "Google n'a pas répondu. Réessayez plus tard." : "none");
                          })
                          .catch((e) => setPhoneState(errorText(e, "La recherche sur Google n'a pas abouti.")));
                      }}
                      className={`${btn.small} mt-2`}
                      data-google-tel
                    >
                      {phoneState === "busy" ? "Recherche sur Google…" : p.presence.phoneCheck ? "Afficher le numéro de sa fiche Google" : "Trouver le numéro sur sa fiche Google"}
                    </button>
                  )}
                  {phoneState !== "idle" && phoneState !== "busy" && <p className="mt-1.5 text-xs text-encre/60">{phoneState === "none" ? "Numéro introuvable sur Google pour ce commerce." : phoneState}</p>}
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
              <div className="flex justify-between gap-4"><dt className="text-encre/50">Site actuel</dt><dd className="truncate">{p.website ? <span title={p.website}>Site détecté</span> : <span className="text-cuivre-800">{noSiteLabel(p)}</span>}</dd></div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-encre/50">Contact</dt>
                <dd>
                  <input
                    aria-label="Nom du contact"
                    defaultValue={p.contactName ?? ""}
                    placeholder="Nom du gérant"
                    onBlur={(e) => e.target.value.trim() !== (p.contactName ?? "") && patch({ contactName: e.target.value.trim() || null })}
                    className="w-44 rounded-full border-0 bg-encre-100/60 px-3 py-1.5 text-right text-sm text-encre ring-1 ring-encre/10 outline-none focus:ring-cuivre"
                  />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-encre/50">E-mail</dt>
                <dd>
                  <input
                    type="email"
                    aria-label="E-mail du client"
                    defaultValue={p.email ?? ""}
                    placeholder="contact@commerce.fr"
                    onBlur={(e) => e.target.value.trim() !== (p.email ?? "") && patch({ email: e.target.value.trim() || null })}
                    className="w-56 rounded-full border-0 bg-encre-100/60 px-3 py-1.5 text-right text-sm text-encre ring-1 ring-encre/10 outline-none focus:ring-cuivre"
                  />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-encre/50">Priorité</dt>
                <dd>
                  <select
                    aria-label="Priorité"
                    value={p.priority}
                    onChange={(e) => patch({ priority: e.target.value as Priority })}
                    className="rounded-full border-0 bg-encre-100/60 px-3 py-1.5 text-sm font-semibold text-encre ring-1 ring-encre/10"
                  >
                    {PRIORITIES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
                  </select>
                </dd>
              </div>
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
              <div className="flex justify-between gap-4"><dt className="text-encre/50">Source</dt><dd>{p.source === "demo" ? "Démo — commerce fictif" : p.source === "manuel" ? "Ajouté à la main" : p.source === "sirene" ? "Registre des entreprises (SIRENE)" : p.source === "osm" ? "OpenStreetMap" : "Google Places"}</dd></div>
            </dl>
            {p.phone && (
              <a href={`tel:${p.phone.replace(/[^\d+]/g, "")}`} className={`${btn.copper} mt-4 w-full`}>☎ Appeler {p.phone}</a>
            )}
          </section>

          <div id="presence" className="scroll-mt-20"><PresenceCard p={p} onChange={setP} /></div>

          <section className={`${card} p-5`}>
            <h2 className="font-semibold text-encre">Devis et factures</h2>
            {!quotesOffer && <p className="mt-1 mb-3 text-xs text-encre/50">Le devis est prérempli avec ce commerce : vérifiez le prix, puis envoyez-le en un clic.</p>}
            <DocButtons prospectId={p.id} docs={docs} offer={quotesOffer} />
          </section>

          <section className={`${card} p-5`}>
            <h2 className="font-semibold text-encre">Suivi</h2>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              {next ? (
                <>
                  <span className={next.late ? "font-semibold text-alerte" : "text-encre"}>{next.type} · {fmtWhen(next.date, next.time)}{p.nextPlace ? ` · ${p.nextPlace}` : ""}</span>
                  <button onClick={() => setDialog("rdv")} className={btn.small}>Modifier</button>
                  <button onClick={() => patch({ followUpDate: null })} className={btn.small}>Effacer</button>
                </>
              ) : (
                <>
                  <span className="text-encre/55">Aucune prochaine étape prévue.</span>
                  <button onClick={() => setDialog("rdv")} className={btn.small}>Planifier</button>
                </>
              )}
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

          <section className={`${card} p-5`}>
            <h2 className="font-semibold text-encre">Rappels</h2>
            <div className="mt-2">
              <ReminderList reminders={reminders} prospects={[{ id: p.id, name: p.name }]} prospectId={p.id} members={members} meId={meId} empty="Aucun rappel pour ce commerce." />
            </div>
          </section>

          <section className={`${card} p-5`} data-calendrier-fiche>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold text-encre">Calendrier</h2>
              <span className="flex flex-wrap gap-2">
                {canPlan && <button type="button" className={btn.small} onClick={() => openEvent({ type: "rdv_client", prospect: { id: p.id, name: p.name }, title: `Rendez-vous · ${p.name}` })} data-planifier-rdv>+ Rendez-vous</button>}
                {canPlan && <button type="button" className={btn.small} onClick={() => openEvent({ type: "appel", prospect: { id: p.id, name: p.name }, title: `Appel · ${p.name}` })}>+ Appel</button>}
                <button type="button" className={btn.small} onClick={() => openEvent({ type: "relance", prospect: { id: p.id, name: p.name }, title: `Relancer ${p.name}` })} data-planifier-relance>+ Relance</button>
              </span>
            </div>
            {calendar.length ? (
              <ul className="mt-1 divide-y divide-encre/5">{calendar.map((i) => <ItemRow key={i.key} item={i} late={!isClosed(i) && i.day < todayIn()} conflict={false} showDay />)}</ul>
            ) : (
              <p className="mt-2 text-sm text-encre/55">Aucun événement du calendrier pour ce commerce.</p>
            )}
          </section>

          <TeamComments p={p} onSaved={setP} />

          <section id="historique" className={`${card} scroll-mt-20 p-5`} data-history>
            <h2 className="font-semibold text-encre">Historique</h2>
            {p.calls.length === 0 ? (
              <p className="mt-2 text-sm text-encre/55">Aucun appel enregistré pour l&apos;instant.</p>
            ) : (
              <ol className="mt-3 space-y-3 border-l-2 border-encre/10 pl-4">
                {p.calls.map((c, i) => {
                  const tone = CALL_RESULTS.find((r) => r.v === c.result)?.tone;
                  return (
                    <li key={`${c.at}-${i}`} className="relative text-sm">
                      <span className="absolute top-1.5 -left-[1.4rem] size-2.5 rounded-full border-2 border-white bg-cuivre" />
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${c.result === NOTE_RESULT ? "bg-encre/5 text-encre/60" : tone === "ok" ? "bg-sauge-100 text-sauge" : tone === "bad" ? "bg-alerte/10 text-alerte" : "bg-cuivre-100 text-cuivre-800"}`}>{c.result}</span>
                      <span className="ml-2 text-xs text-encre/50">
                        {new Date(c.at).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" })}{c.by ? ` · ${c.by}` : ""}
                      </span>
                      {c.note && <p className="mt-1 whitespace-pre-wrap text-encre/80">{c.note}</p>}
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          <form action={() => deleteProspect(p.id)} onSubmit={(e) => { if (!confirm(`Supprimer ${p.name}${demos.length ? ` et ${demos.length > 1 ? `ses ${demos.length} démos` : "sa démo"}` : ""} ?`)) e.preventDefault(); }}>
            <button className="text-sm font-semibold text-alerte/80 hover:text-alerte">Supprimer ce prospect</button>
          </form>
        </div>

        <div className="min-w-0 space-y-6">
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
                      <p className="text-xs text-encre/60" data-ouvertures>
                        {demos[0]?.views
                          ? `Lien ouvert ${demos[0].views.n} fois · dernière ouverture le ${new Date(demos[0].views.last).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" })}`
                          : "Lien pas encore ouvert."}{" "}
                        <span className="text-encre/45">Vos propres visites, connecté à Websolt, ne sont pas comptées.</span>
                      </p>
                      {site.dirty && <p className="text-xs text-cuivre-800">Des modifications ne sont pas encore publiées.</p>}
                    </>
                  ) : (
                    <p className="text-sm text-encre/60">Publiez la démo depuis l&apos;éditeur pour obtenir un lien partageable.</p>
                  )}
                  <Link href={`/app/sites/${site.id}`} className={`${btn.primary} w-full`}>Modifier la démo</Link>
                  {demos.length > 1 && (
                    <div className="border-t border-encre/10 pt-3" data-autres-demos>
                      <p className="text-xs font-semibold tracking-wide text-encre/55 uppercase">Autres démos · {demos.length - 1}</p>
                      <ul className="mt-2 space-y-2">
                        {demos.slice(1, 6).map((d) => (
                          <li key={d.id} className="flex items-center gap-3" data-demo={d.id}>
                            <span className="h-10 w-14 shrink-0 overflow-hidden rounded-md bg-encre/10">{d.hero && !d.waiting && <img src={d.hero} alt="" className="h-full w-full object-cover" loading="lazy" />}</span>
                            <span className="min-w-0 flex-1 text-sm">
                              <span className="block truncate font-semibold text-encre">{d.label}</span>
                              <span className="block text-xs text-encre/55">Créée le {new Date(d.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" })} · {d.waiting ? "en attente d'abonnement" : d.publishedAt ? "publiée" : "brouillon"}</span>
                            </span>
                            <Link href={`/app/sites/${d.id}`} className={btn.small}>{d.waiting ? "Afficher" : "Modifier"}</Link>
                          </li>
                        ))}
                      </ul>
                      <Link href={`/app/sites?prospect=${p.id}`} className="mt-2 inline-block text-xs font-semibold text-cuivre-800 hover:underline" data-toutes-demos>Toutes ses démos dans « Mes démos » →</Link>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="p-6 text-center">
                <p className="font-display text-2xl text-encre">Pas encore de démo</p>
                <p className="mt-1 text-sm text-encre/60">Un site unique est composé pour ce commerce, à partir de son métier et de ses informations. Chaque démo créée est enregistrée dans « Mes démos ».</p>
                <Link href={`/app/prospects/${p.id}/demo`} className={`${btn.copper} mt-5`}>+ Créez une démo</Link>
              </div>
            )}
          </section>

          <DomainSection
            prospectId={p.id}
            prospectName={p.name}
            initial={{ domain: prospect.domain, status: prospect.domainStatus, info: prospect.domainInfo ?? {} }}
            site={site ? { id: site.id, slug: site.slug, published: Boolean(site.publishedAt) } : null}
            origin={origin}
            hostName={hostName}
          />

          {desk && (
            <SiteDesk prospectId={p.id} businessName={p.name} merchantEmail={p.email} live={desk.live} mailReady={desk.mailReady} requests={desk.requests} legal={desk.legal} knownSiret={p.siret} />
          )}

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
              {link && isFresh(p) && (
                <button onClick={() => patch({ status: "r1" })} className={btn.ghost}>
                  Passer en {STATUSES.find((s) => s.id === "r1")?.label ?? "Contacté"}
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
      {dialog === "appel" && <CallDialog p={p} onClose={() => setDialog(null)} onSaved={setP} />}
      {dialog === "remarque" && <RemarkDialog p={p} onClose={() => setDialog(null)} onSaved={setP} />}
      {dialog === "rdv" && <PlanDialog p={p} onClose={() => setDialog(null)} onSaved={setP} />}
    </div>
  );
}

/** Présence en ligne du commerce : site, réseaux sociaux, plateformes de réservation, photos de son site. */
function PresenceCard({ p, onChange }: { p: Prospect; onChange: (p: Prospect) => void }) {
  const [busy, start] = useTransition();
  const [err, setErr] = useState("");
  const [add, setAdd] = useState<"instagram" | "facebook" | "platform" | "site" | null>(null);
  const pr = p.presence ?? {};
  const host = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  const googleSearch = `https://www.google.com/search?q=${encodeURIComponent([p.name, p.address, p.city].filter(Boolean).join(" "))}`;
  // Ce que la dernière vérification a constaté sur l'adresse du site.
  const reachNote =
    pr.siteReach === "introuvable"
      ? "L'adresse enregistrée ne mène à aucun site (nom de domaine introuvable), et aucun autre site à son nom n'a été retrouvé."
      : pr.siteReach === "injoignable"
        ? "Le site n'a pas répondu à deux essais : il est peut-être en panne ou très lent. Ouvrez-le pour confirmer."
        : pr.siteReach === "erreur"
          ? "La page enregistrée répond par une erreur."
          : pr.siteReach === "protege"
            ? "Ce site refuse la lecture automatique : son état n'a pas pu être analysé. Ouvrez-le pour vous faire une idée."
            : null;
  const run = (fn: () => Promise<Prospect>) =>
    start(async () => {
      setErr("");
      try {
        onChange(await fn());
        setAdd(null);
      } catch (e) {
        setErr(errorText(e, "Opération impossible."));
      }
    });
  const rows: [string, string | undefined][] = [["Instagram", pr.instagram], ["Facebook", pr.facebook], ["TikTok", pr.tiktok]];
  const short = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  return (
    <section className={`${card} p-5`} data-presence>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold text-encre">Présence en ligne</h2>
        {p.website && !p.fictitious && (
          <button onClick={() => run(() => analysePresence(p.id))} disabled={busy} className={btn.small}>{busy ? "Analyse…" : pr.checkedAt ? "Analyser à nouveau" : "Analyser son site"}</button>
        )}
      </div>
      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-encre/50">Site internet</dt>
          <dd className="truncate" data-site-fiche={p.website ? (pr.siteReach ?? "connu") : "aucun"}>{p.website ? <a href={p.website} target="_blank" rel="noreferrer" className="underline">{short(p.website)}</a> : <span className="text-cuivre-800">{noSiteLabel(p)}</span>}</dd>
        </div>
        {!p.fictitious && (
          <div className="rounded-xl bg-encre/[0.03] p-3 text-xs leading-relaxed text-encre/70" data-verification-site>
            {pr.siteFix && p.website && (
              <p data-site-corrige>
                <strong className="font-semibold text-encre">Adresse corrigée le {new Date(pr.siteFix.at).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" })}.</strong> L&apos;adresse enregistrée ({host(pr.siteFix.from)}) ne fonctionnait plus ; le site a été retrouvé ici. {pr.siteFix.note}
              </p>
            )}
            {p.website && reachNote && <p className="font-semibold text-alerte" data-site-etat={pr.siteReach}>{reachNote}</p>}
            {!p.website && (
              <p data-site-absent>
                {pr.siteCheck?.manual
                  ? "Vous avez indiqué que ce commerce n'a pas de site."
                  : pr.siteCheck
                    ? `Aucun site ne porte son nom et son numéro ou son adresse (${pr.siteCheck.tried ?? "plusieurs"} adresses essayées${pr.siteCheck.google ? ", fiche Google consultée" : ""}). ${pr.siteCheck.google ? "" : "Cette recherche ne passe pas par Google : un site au nom différent peut lui échapper."}`
                    : "Son site n'a pas encore été recherché."}
              </p>
            )}
            {!p.website && pr.siteCheck?.maybe && (
              <div className="mt-2 rounded-lg border border-cuivre-800/25 bg-cuivre-800/[0.06] p-2.5" data-site-possible>
                <p>
                  <strong className="font-semibold text-encre">Site possible : </strong>
                  <a href={pr.siteCheck.maybe.url} target="_blank" rel="noreferrer" className="font-semibold underline">{host(pr.siteCheck.maybe.url)} ↗</a>. {pr.siteCheck.maybe.note} Il peut s&apos;agir d&apos;un autre commerce au nom proche, ou de celui-ci s&apos;il a déménagé ou changé de numéro : ouvrez-le pour trancher.
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button type="button" disabled={busy} onClick={() => run(() => setProspectWebsite(p.id, pr.siteCheck!.maybe!.url))} className={btn.small} data-site-possible-oui>{busy ? "Vérification…" : "C'est son site"}</button>
                  <button type="button" disabled={busy} onClick={() => run(() => refuseSuggestedSite(p.id))} className={btn.small} data-site-possible-non>Ce n&apos;est pas son site</button>
                </div>
              </div>
            )}
            <div className="mt-2 flex flex-wrap gap-1.5">
              <a href={googleSearch} target="_blank" rel="noreferrer" className={btn.small} data-chercher-google>Chercher sur Google ↗</a>
              <button type="button" onClick={() => setAdd(add === "site" ? null : "site")} className={btn.small} data-indiquer-site>{p.website ? "Corriger l'adresse" : "Indiquer son site"}</button>
              <button type="button" disabled={busy} onClick={() => run(async () => (await background<Prospect | null>("site", { id: p.id, force: true })) ?? p)} className={btn.small} data-reverifier-site>{busy ? "Vérification…" : "Revérifier"}</button>
              {p.website && (
                <button type="button" disabled={busy} onClick={() => window.confirm("Retirer cette adresse de la fiche ? Le commerce sera classé « sans site internet ».") && run(() => setProspectWebsite(p.id, null))} className={btn.small} data-retirer-site>Ce n&apos;est pas son site</button>
              )}
            </div>
            {add === "site" && (
              <form
                className="mt-2 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  run(() => setProspectWebsite(p.id, String(new FormData(e.currentTarget).get("site") ?? "")));
                }}
              >
                <input name="site" autoFocus required aria-label="Adresse de son site" defaultValue={p.website ?? ""} placeholder="www.nomducommerce.fr" className={`${input} flex-1`} />
                <button className={btn.small} disabled={busy}>{busy ? "Vérification…" : "Vérifier et enregistrer"}</button>
              </form>
            )}
          </div>
        )}
        {rows.map(([name, url]) => (
          <div key={name} className="flex justify-between gap-4">
            <dt className="text-encre/50">{name}</dt>
            <dd className="truncate">{url ? <a href={url} target="_blank" rel="noreferrer" className="underline">{short(url)}</a> : <span className="text-encre/40">Non trouvé</span>}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4">
          <dt className="shrink-0 text-encre/50">Réservation, commande</dt>
          <dd className="flex flex-wrap justify-end gap-1.5">
            {pr.platforms?.length ? pr.platforms.map((x) => <a key={x.name} href={x.url} target="_blank" rel="noreferrer" className="rounded-full bg-sauge-100 px-2.5 py-0.5 text-xs font-semibold text-sauge hover:underline">{x.name}</a>) : <span className="text-encre/40">Aucune plateforme trouvée</span>}
          </dd>
        </div>
      </dl>
      {pr.photos?.length ? (
        <div className="mt-3">
          <p className="mb-1.5 text-xs text-encre/55">{pr.photos.length} photo{pr.photos.length > 1 ? "s" : ""} trouvée{pr.photos.length > 1 ? "s" : ""} sur son site, reprise{pr.photos.length > 1 ? "s" : ""} dans la démo :</p>
          <div className="flex gap-1.5 overflow-x-auto">
            {pr.photos.slice(0, 6).map((u) => <img key={u} src={u} alt="" loading="lazy" className="h-14 w-20 shrink-0 rounded-lg object-cover" />)}
          </div>
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {(["instagram", "facebook", "platform"] as const).map((k) => (
          <button key={k} onClick={() => setAdd(add === k ? null : k)} className={btn.small}>{k === "platform" ? "+ Plateforme" : `${pr[k] ? "Modifier" : "+"} ${k === "instagram" ? "Instagram" : "Facebook"}`}</button>
        ))}
      </div>
      {add && add !== "site" && (
        <form
          className="mt-2 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const v = String(new FormData(e.currentTarget).get("lien") ?? "");
            run(() => setPresenceLink(p.id, add, v));
          }}
        >
          <input name="lien" autoFocus aria-label="Lien" defaultValue={add === "platform" ? "" : (pr[add] ?? "")} placeholder={add === "instagram" ? "instagram.com/nomducompte" : add === "facebook" ? "facebook.com/nomdelapage" : "Lien Planity, TheFork, Treatwell…"} className={input} />
          <button className={btn.small} disabled={busy}>Enregistrer</button>
        </form>
      )}
      {err && <p className="mt-2 text-sm font-semibold text-alerte">{err}</p>}
      <p className="mt-3 text-xs leading-relaxed text-encre/50">
        {pr.checkedAt ? `Site analysé le ${new Date(pr.checkedAt).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" })}. ` : ""}
        Les liens viennent des données ouvertes et de son propre site. Un compte Instagram sans lien depuis son site n&apos;est pas trouvé automatiquement : ajoutez-le à la main.
      </p>
    </section>
  );
}
