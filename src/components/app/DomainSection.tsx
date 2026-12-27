"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { checkDomain, confirmPurchase, connectDomain, removeDomain, requestPurchase, searchDomains, type DomainResult } from "@/app/domain-actions";
import { btn, card, input, label } from "@/components/ui/styles";
import { PROBLEM_TEXT, REGISTRARS, STEP_LABEL, registrarOf, stepOf, type DomainOffer, type DomainState, type DomainStep } from "@/lib/domain-shared";
import { errorText } from "@/lib/errors";
import type { DomainRecord } from "@/lib/types";

interface SiteRef {
  id: string;
  slug: string;
  published: boolean;
}

const BADGE: Record<DomainStep, string> = {
  achat: "bg-cuivre-100 text-cuivre-800",
  dns: "bg-cuivre-100 text-cuivre-800",
  verification: "bg-encre-100 text-encre-700",
  connecte: "bg-sauge-100 text-sauge",
  action: "bg-alerte/10 text-alerte",
};

const PURPOSE: Record<DomainRecord["purpose"], string> = {
  site: "Fait pointer le domaine vers le site",
  www: "Variante « www », renvoyée vers l'adresse principale",
  preuve: "Preuve de contrôle demandée par l'hébergeur",
};

const money = (n: number) => `${n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`;

function ago(iso: string | undefined, now: number) {
  if (!iso || !now) return null;
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (s < 50) return "à l'instant";
  if (s < 3600) return `il y a ${Math.max(1, Math.round(s / 60))} min`;
  if (s < 86400) return `il y a ${Math.round(s / 3600)} h`;
  return `le ${new Date(iso).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" })}`;
}

/**
 * Nom de domaine du site d'un prospect : domaine existant à connecter, ou domaine à acheter chez un fournisseur.
 * L'état affiché est celui que le serveur vient de vérifier ; il se revérifie seul tant qu'une étape est en attente.
 */
export function DomainSection({
  prospectId,
  prospectName,
  initial,
  site,
  origin,
  hostName,
  compact = false,
}: {
  prospectId: string;
  prospectName: string;
  initial: DomainState;
  site: SiteRef | null;
  origin: string;
  /** Hébergeur auprès duquel prix et valeurs DNS sont obtenus ; null si l'accès n'est pas configuré. */
  hostName: string | null;
  /** Version resserrée, sans le rappel du site (page Clients). */
  compact?: boolean;
}) {
  const router = useRouter();
  const [state, setState] = useState<DomainState>(initial);
  const [text, setText] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [offers, setOffers] = useState<{ list: DomainOffer[]; priced: boolean } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [now, setNow] = useState(0);
  const [pending, start] = useTransition();
  /** Action de l'utilisateur en cours (un double clic ne lance pas deux demandes). */
  const busy = useRef(false);
  /** Relecture automatique en cours, et numéro de la dernière action : une relecture partie avant une action est ignorée. */
  const reading = useRef(false);
  const turn = useRef(0);

  const step = stepOf(state.status);
  const info = state.info ?? {};
  const domain = state.domain;

  const last = useRef(initial);
  const apply = useCallback(
    (r: DomainResult, quiet = false) => {
      // Changement d'étape : le reste de la fiche (lien public, liste des clients) est relu.
      if (last.current.status !== r.state.status || last.current.domain !== r.state.domain) router.refresh();
      last.current = r.state;
      setState(r.state);
      setNow(Date.now());
      if (r.confirm) setConfirm(r.confirm.domain);
      else if (!quiet) {
        setConfirm(null);
        setMsg(r.message ? { ok: r.ok, text: r.message } : null);
      }
    },
    [router],
  );

  /** Une seule action à la fois : un double clic ne lance pas deux demandes. */
  const run = (fn: () => Promise<DomainResult>) => {
    if (busy.current) return;
    busy.current = true;
    turn.current++;
    setMsg(null);
    start(async () => {
      try {
        apply(await fn());
      } catch (e) {
        setMsg({ ok: false, text: errorText(e) });
      } finally {
        busy.current = false;
      }
    });
  };

  // Tant qu'une étape attend (achat, DNS, certificat), l'état réel est relu sans intervention.
  const waiting = step === "achat" || step === "dns" || step === "verification";
  useEffect(() => {
    // L'heure n'est lue qu'après l'affichage, pour que le rendu du serveur et celui du navigateur coïncident.
    const first = setTimeout(() => setNow(Date.now()), 0);
    const tick = setInterval(() => setNow(Date.now()), 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(tick);
    };
  }, []);
  /** Relit l'état réel sans rien afficher d'autre ; ne gêne ni ne remplace une action de l'utilisateur. */
  const reread = useCallback(() => {
    if (busy.current || reading.current) return;
    reading.current = true;
    const at = turn.current;
    checkDomain(prospectId)
      .then((r) => {
        if (at === turn.current && !busy.current) apply(r, true);
      })
      .catch(() => null)
      .finally(() => {
        reading.current = false;
      });
  }, [prospectId, apply]);

  // À l'ouverture de la fiche, une demande qui n'a pas abouti est relue une fois : l'état affiché est l'état réel.
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || !step || step === "connecte") return;
    opened.current = true;
    const seen = initial.info?.checkedAt ? Date.now() - Date.parse(initial.info.checkedAt) : Infinity;
    if (step === "action" || seen >= 30_000) reread();
  }, [step, initial, reread]);
  useEffect(() => {
    if (!waiting) return;
    let n = 0;
    const every = step === "achat" ? 60_000 : 20_000;
    const id = setInterval(() => {
      n++;
      // Après une demi-heure, les relectures s'espacent.
      if (document.hidden || (n > 90 && n % 6 !== 0)) return;
      reread();
    }, every);
    return () => clearInterval(id);
  }, [waiting, step, reread]);

  const copy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      /* presse-papiers refusé : la valeur reste sélectionnable */
    }
  };

  const search = () => {
    if (busy.current) return;
    busy.current = true;
    setMsg(null);
    setConfirm(null);
    start(async () => {
      try {
        const r = await searchDomains(prospectId, text);
        setOffers(r.offers.length ? { list: r.offers, priced: r.priced } : null);
        if (r.message) setMsg({ ok: false, text: r.message });
      } catch (e) {
        setMsg({ ok: false, text: errorText(e) });
      } finally {
        busy.current = false;
      }
    });
  };

  const siteUrl = site?.published ? `${origin}/s/${site.slug}` : null;
  const publicUrl = step === "connecte" && domain ? `https://${domain}` : siteUrl;
  const provider = registrarOf(info.provider);
  const shops = provider ? [provider, ...REGISTRARS.filter((r) => r.id !== provider.id)] : REGISTRARS;
  const checked = ago(info.checkedAt, now);

  return (
    <section className={compact ? "min-w-0" : `${card} min-w-0 p-5`} data-domain data-domain-status={step ?? "aucun"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold text-encre">Nom de domaine</h2>
        {step && (
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${BADGE[step]}`} data-domain-badge>
            {STEP_LABEL[step]}
          </span>
        )}
      </div>

      {!compact && (
        <dl className="mt-3 space-y-1.5 text-sm">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
            <dt className="shrink-0 text-encre/50">Site associé</dt>
            <dd className="min-w-0 truncate text-right" data-domain-site>
              {site ? (
                <Link href={`/app/sites/${site.id}`} className="underline">{site.published ? "Site publié" : "Brouillon non publié"}</Link>
              ) : (
                <Link href={`/app/prospects/${prospectId}/demo`} className="text-cuivre-800 underline">Aucun site : en créer un</Link>
              )}
            </dd>
          </div>
          <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
            <dt className="shrink-0 text-encre/50">Adresse publique</dt>
            <dd className="min-w-0 truncate text-right" data-domain-url>
              {publicUrl ? <a href={publicUrl} target="_blank" rel="noreferrer" className="underline">{publicUrl.replace(/^https?:\/\//, "")}</a> : <span className="text-encre/40">Pas encore publié</span>}
            </dd>
          </div>
          <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
            <dt className="shrink-0 text-encre/50">Domaine actuel</dt>
            <dd className="min-w-0 truncate text-right font-semibold" data-domain-name>{domain ?? <span className="font-normal text-encre/40">Aucun</span>}</dd>
          </div>
        </dl>
      )}

      {!domain || !step ? (
        <div className="mt-4">
          <label htmlFor={`domaine-${prospectId}`} className={label}>Saisir un nom de domaine</label>
          <input
            id={`domaine-${prospectId}`}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setConfirm(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && text.trim()) run(() => connectDomain(prospectId, text));
            }}
            placeholder="monrestaurant.fr"
            className={input}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            data-domain-input
          />
          <div className="mt-2.5 flex flex-wrap gap-2">
            <button type="button" disabled={pending || !text.trim()} onClick={() => run(() => connectDomain(prospectId, text))} className={btn.primary} data-domain-connect>
              Connecter un domaine existant
            </button>
            <button type="button" disabled={pending} onClick={search} className={btn.ghost} data-domain-search>
              Rechercher et acheter un domaine
            </button>
          </div>
          {!site && <p className="mt-2 text-xs leading-relaxed text-encre/55">Le domaine saisi est gardé sur la fiche : son raccordement reprendra dès que le site sera créé et publié.</p>}

          {confirm && (
            <div className="mt-3 rounded-xl border border-cuivre/40 bg-cuivre-100 p-3 text-sm text-encre" data-domain-confirm-box>
              <p>
                <strong>{confirm}</strong> affiche déjà un site. Une fois ses DNS modifiés, ce site cessera de s&apos;afficher et le site de {prospectName} prendra sa place. Les e-mails du domaine ne sont pas concernés.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button type="button" disabled={pending} onClick={() => run(() => connectDomain(prospectId, confirm, { confirmLive: true }))} className={btn.copper} data-domain-confirm>
                  Raccorder quand même
                </button>
                <button type="button" onClick={() => setConfirm(null)} className={btn.small}>Annuler</button>
              </div>
            </div>
          )}

          {offers && (
            <ul className="mt-3 divide-y divide-encre/10 rounded-xl border border-encre/10" data-domain-offers>
              {offers.list.map((o) => (
                <li key={o.domain} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5 text-sm" data-domain-offer={o.domain} data-offer-state={o.state}>
                  <span className="min-w-0 flex-1 truncate font-semibold text-encre">{o.domain}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${o.state === "libre" ? "bg-sauge-100 text-sauge" : o.state === "pris" ? "bg-encre/5 text-encre/55" : "bg-cuivre-100 text-cuivre-800"}`}>
                    {o.state === "libre" ? "Libre" : o.state === "pris" ? "Déjà pris" : "À vérifier"}
                  </span>
                  {o.state !== "pris" && (
                    <button type="button" disabled={pending} onClick={() => run(() => requestPurchase(prospectId, o.domain, o.price ? "vercel" : offers.priced ? "gandi" : null))} className={btn.small} data-domain-choose>
                      Choisir
                    </button>
                  )}
                  {o.state === "libre" && (
                    <span className="w-full text-xs text-encre/55">
                      {o.price
                        ? `${money(o.price.amount)} la première année${o.price.renewal != null ? `, puis ${money(o.price.renewal)} par an` : ""} chez ${hostName ?? "l'hébergeur"}`
                        : offers.priced
                          ? `Extension non vendue par ${hostName ?? "l'hébergeur"} : prix à voir chez un autre fournisseur`
                          : "Prix à voir chez le fournisseur"}
                    </span>
                  )}
                </li>
              ))}
              <li className="px-3 py-2 text-xs leading-relaxed text-encre/55">
                Rien n&apos;est acheté ici : « Choisir » note le domaine sur la fiche, puis l&apos;achat se confirme et se règle chez le fournisseur.
              </li>
            </ul>
          )}
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {compact && (
            <p className="text-sm font-semibold text-encre" data-domain-name>
              {step === "connecte" ? <a href={`https://${domain}`} target="_blank" rel="noreferrer" className="underline">{domain}</a> : domain}
            </p>
          )}

          {step === "achat" && (
            <div className="rounded-xl border border-encre/10 bg-ivoire-50 p-3 text-sm text-encre" data-domain-purchase>
              <p>
                La demande est enregistrée. Achetez <strong>{domain}</strong> chez le fournisseur de votre choix : l&apos;achat se confirme et se règle chez lui, rien n&apos;est commandé depuis Websolt.
              </p>
              {info.price && (
                <p className="mt-1.5 text-xs text-encre/60">
                  Prix relevé chez {provider?.name ?? "le fournisseur"} : {money(info.price.amount)} la première année{info.price.renewal != null ? `, puis ${money(info.price.renewal)} par an` : ""}.
                </p>
              )}
              <div className="mt-2.5 flex flex-wrap gap-2">
                {shops.map((r, i) => (
                  <a
                    key={r.id}
                    href={r.buy(domain)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => {
                      if (!r.prefilled) void copy(domain, `shop-${r.id}`);
                    }}
                    className={i === 0 ? btn.copper : btn.small}
                    data-domain-buy={r.id}
                  >
                    Acheter chez {r.name} ↗
                  </a>
                ))}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-encre/55">
                {shops.some((r) => !r.prefilled) && `Chez ${shops.filter((r) => !r.prefilled).map((r) => r.name).join(" et ")}, le nom est copié : collez-le dans leur recherche. `}
                Une fois l&apos;achat terminé, revenez ici.
              </p>
              <button type="button" disabled={pending} onClick={() => run(() => confirmPurchase(prospectId))} className={`${btn.primary} mt-3`} data-domain-bought>
                J&apos;ai acheté le domaine
              </button>
            </div>
          )}

          {step === "dns" && (
            <div data-domain-dns>
              {info.managed ? (
                <p className="text-sm text-encre/75">Les DNS de ce domaine sont gérés par l&apos;hébergeur : leur réglage se fait automatiquement, il n&apos;y a rien à copier.</p>
              ) : (
                <p className="text-sm text-encre/75">
                  Créez ces enregistrements chez le fournisseur du domaine (là où il a été acheté), dans sa rubrique « Zone DNS ». Les valeurs viennent de l&apos;hébergeur{hostName ? ` (${hostName})` : ""}.
                </p>
              )}
              <Records list={info.records ?? []} copy={copy} copied={copied} />
              <p className="mt-2 text-xs leading-relaxed text-encre/55">
                {info.mail
                  ? "Ce domaine reçoit des e-mails : ne modifiez et ne supprimez aucun enregistrement MX ou TXT existant, et ne changez pas ses serveurs de noms. Ajoutez seulement les lignes ci-dessus."
                  : "Ne changez pas les serveurs de noms du domaine et laissez ses enregistrements MX en place : la messagerie n'est pas concernée."}{" "}
                La prise en compte demande de quelques minutes à quelques heures ; la vérification se relance toute seule.
              </p>
            </div>
          )}

          {step === "verification" && (
            <p className="text-sm text-encre/75" data-domain-verifying>
              Les DNS sont en place. L&apos;hébergeur délivre le certificat de sécurité (https), ce qui prend d&apos;ordinaire quelques minutes. Le statut passera à « Connecté » dès que le domaine affichera le site.
            </p>
          )}

          {step === "connecte" && (
            <div data-domain-connected>
              <p className="text-sm text-encre/75">
                <a href={`https://${domain}`} target="_blank" rel="noreferrer" className="font-semibold text-encre underline">https://{domain}</a> répond en https et affiche le site de {prospectName}.
              </p>
              {(info.records ?? []).some((r) => r.purpose === "www" && r.ok === false) && (
                <p className="mt-1.5 text-xs leading-relaxed text-encre/55">
                  La variante « www » n&apos;est pas encore réglée (facultatif) : un enregistrement CNAME « www » vers {(info.records ?? []).find((r) => r.purpose === "www")?.value} la renverra vers l&apos;adresse principale.
                </p>
              )}
            </div>
          )}

          {step === "action" && (
            <div className="rounded-xl border border-alerte/25 bg-alerte/5 p-3 text-sm text-encre" data-domain-action={info.problem ?? ""}>
              <p>{info.problem ? PROBLEM_TEXT[info.problem] : "Une vérification est nécessaire."}</p>
              {info.detail && <p className="mt-1 text-xs text-encre/60">Réponse de l&apos;hébergeur : {info.detail}</p>}
              {info.problem === "site" && <Link href={`/app/prospects/${prospectId}/demo`} className={`${btn.copper} mt-2.5`}>Créer le site</Link>}
              {info.problem === "publication" && site && <Link href={`/app/sites/${site.id}`} className={`${btn.copper} mt-2.5`}>Ouvrir l&apos;éditeur</Link>}
              {(info.problem === "delai" || info.problem === "conflit") && (info.records ?? []).length > 0 && <Records list={info.records ?? []} copy={copy} copied={copied} />}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" disabled={pending} onClick={() => run(() => checkDomain(prospectId))} className={btn.small} data-domain-check>
              {pending ? "Vérification…" : "Vérifier maintenant"}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                if (window.confirm(step === "connecte" ? `Retirer ${domain} ? Le site ne s'affichera plus à cette adresse.` : `Retirer ${domain} de cette fiche ?`)) run(() => removeDomain(prospectId));
              }}
              className="text-xs font-semibold text-alerte/80 hover:text-alerte"
              data-domain-remove
            >
              Retirer le domaine
            </button>
            {checked && <span className="ml-auto text-xs text-encre/45">Vérifié {checked}</span>}
          </div>
        </div>
      )}

      {msg && (
        <p role="status" className={`mt-3 text-sm ${msg.ok ? "text-encre/75" : "font-semibold text-alerte"}`} data-domain-message>
          {msg.text}
        </p>
      )}
    </section>
  );
}

function Records({ list, copy, copied }: { list: DomainRecord[]; copy: (value: string, key: string) => void; copied: string | null }) {
  if (!list.length) return null;
  return (
    <ul className="mt-2.5 space-y-2" data-domain-records>
      {list.map((r) => {
        const key = `${r.type}-${r.name}`;
        return (
          <li key={key} className="rounded-xl border border-encre/10 bg-white p-3 text-sm" data-record={r.type} data-record-ok={r.ok === true ? "oui" : "non"}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-encre px-1.5 py-0.5 font-mono text-xs font-bold text-ivoire">{r.type}</span>
              <span className="text-xs text-encre/55">{PURPOSE[r.purpose]}</span>
              <span className={`ml-auto rounded-full px-2 py-0.5 text-xs font-semibold ${r.ok ? "bg-sauge-100 text-sauge" : "bg-cuivre-100 text-cuivre-800"}`}>{r.ok ? "En place" : "À créer"}</span>
            </div>
            <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5">
              <dt className="text-xs text-encre/50">Nom</dt>
              <dd className="truncate font-mono text-xs text-encre" data-record-name>{r.name}</dd>
              <button type="button" onClick={() => copy(r.name, `${key}-n`)} className={btn.small}>{copied === `${key}-n` ? "Copié ✓" : "Copier"}</button>
              <dt className="text-xs text-encre/50">Valeur</dt>
              <dd className="font-mono text-xs break-all text-encre" data-record-value>{r.value}</dd>
              <button type="button" onClick={() => copy(r.value, `${key}-v`)} className={btn.small}>{copied === `${key}-v` ? "Copié ✓" : "Copier"}</button>
            </dl>
          </li>
        );
      })}
    </ul>
  );
}
