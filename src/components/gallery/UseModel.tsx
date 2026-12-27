"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { createSiteFromModel, readBusinessSite, sitePreview } from "@/app/actions";
import { SitePaywall, type PaywallOffers } from "@/components/billing/SitePaywall";
import { GenerationScreen, type GenPreview } from "@/components/gallery/GenerationScreen";
import { errorText } from "@/lib/errors";
import { BackButton } from "@/components/ui/BackButton";

interface Variant { id: string; name: string; pitch: string }
interface Choice { id: string; name: string; activity: string; city: string; hasSite: boolean }
/** Droits de l'offre (null : pas de limite, offres non lancées ou démo). */
interface Rights {
  plan: string;
  subscribed: boolean;
  credits: number;
  /** Offre « un modèle au choix » sans choix encore fait. */
  choose: boolean;
  chosen: string | null;
  /** Rendus verrouillés → offre qui les ouvre. */
  locked: Record<string, string>;
  sectorLocked: string | null;
  fromProspect: string | null;
}

/** Temps d'affichage minimal d'une étape, pour qu'elle reste lisible ; l'étape ne se termine qu'à son événement réel. */
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Photos de l'aperçu à charger avant d'afficher le résultat (étape « Finalisation »). */
function preload(content: GenPreview["content"]) {
  const urls = content ? [content.photos.hero, ...content.photos.gallery].filter((u) => typeof u === "string" && u).slice(0, 8) : [];
  return Promise.all(
    urls.map(
      (src) =>
        new Promise<void>((done) => {
          const img = new Image();
          const t = setTimeout(done, 6000);
          img.onload = img.onerror = () => {
            clearTimeout(t);
            done();
          };
          img.src = src;
        }),
    ),
  );
}

interface Gen {
  /** Étapes terminées (0 à 3). */
  step: number;
  siteId?: string;
  preview?: GenPreview;
  error?: string;
  paywall?: boolean;
}

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/**
 * Dernière étape avant l'éditeur : le modèle est choisi (métier et style), on indique le commerce.
 * Un prospect existant apporte ses coordonnées et ses photos ; sinon, un nouveau commerce est saisi ici.
 */
export function UseModel({
  trade,
  variant: initial,
  variants,
  prospects,
  preselected,
  look = null,
  demo,
  rights = null,
  offers,
  showcase = null,
}: {
  /** Modèle de la collection : l'univers graphique remplace le choix entre les trois styles. */
  showcase?: { id: string; business: string; universe: string; pitch: string; accent: string } | null;
  /** Format choisi à la première étape pour le commerce présélectionné : couleur, typographie et accroche. */
  look?: { index: number; color: string; font: string; title: string } | null;
  trade: { id: string; name: string; business: string; accent: string };
  variant: string;
  variants: Variant[];
  prospects: Choice[];
  preselected: string | null;
  demo: boolean;
  rights?: Rights | null;
  /** Offres affichées si le site généré est réservé aux abonnés. */
  offers: PaywallOffers;
}) {
  const router = useRouter();
  const known = prospects.find((p) => p.id === preselected) ?? null;
  const [variant, setVariant] = useState(initial);
  const prospectLocked = Boolean(rights?.fromProspect);
  const [mode, setMode] = useState<"nouveau" | "prospect">(!prospectLocked && (known || prospects.length) ? "prospect" : "nouveau");
  const [picked, setPicked] = useState<string | null>(known?.id ?? null);
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState({ name: "", city: "", phone: "", email: "", address: "", postalCode: "", website: "" });
  const [reading, setReading] = useState<{ busy: boolean; error?: string; filled?: string[]; photos?: string[] } | null>(null);
  const [gen, setGen] = useState<Gen | null>(null);
  const request = useRef<Parameters<typeof createSiteFromModel>[0] | null>(null);
  const pending = gen !== null && !gen.error && !gen.paywall;

  const shown = useMemo(() => {
    const f = norm(filter.trim());
    const list = f ? prospects.filter((p) => norm(`${p.name} ${p.city} ${p.activity}`).includes(f)) : prospects;
    // Le commerce pour lequel on est venu reste en tête de liste (sinon il se perd parmi des centaines de prospects).
    return (!f && known ? [known, ...list.filter((p) => p.id !== known.id)] : list).slice(0, 40);
  }, [filter, prospects, known]);
  const target = prospects.find((p) => p.id === picked) ?? null;
  const thumb = showcase ? `/modeles/vignettes/c-${showcase.id}.webp` : `/modeles/vignettes/${trade.id}-${variant}.webp`;
  const styleLock = rights?.locked[variant] ?? null;
  const lockText = !rights
    ? null
    : !rights.subscribed && rights.credits < 1
      ? "Choisissez une offre pour créer des sites à partir des modèles."
      : styleLock
        ? rights.chosen
          ? `Votre offre ${rights.plan} comprend un seul modèle : vous avez choisi « ${variants.find((v) => v.id === rights.chosen)?.name ?? rights.chosen} ». Ce modèle est disponible à partir de l'offre ${styleLock}.`
          : `Ce modèle est disponible à partir de l'offre ${styleLock}.`
        : rights.sectorLocked
          ? `Les modèles de ce métier sont disponibles à partir de l'offre ${rights.sectorLocked}.`
          : rights.credits < 1
            ? "Vous n'avez plus de jetons. Vos sites restent accessibles et modifiables."
            : null;
  const ready = !lockText && (mode === "prospect" ? Boolean(target) : form.name.trim().length > 0);

  const create = () => {
    const name = showcase ? `${showcase.universe} (style Signature)` : (variants.find((v) => v.id === variant)?.name ?? variant);
    if (rights?.choose && !window.confirm(`Votre offre ${rights.plan} comprend un seul modèle parmi les trois. « ${name} » deviendra votre modèle pour toute la durée de l'offre ; les deux autres resteront visibles mais verrouillés. Confirmer ce choix ?`)) return;
    request.current = {
      trade: trade.id,
      variant,
      ...(showcase ? { showcase: showcase.id } : {}),
      ...(mode === "prospect" ? { prospectId: picked } : { business: form }),
      // Le format a été composé pour le commerce présélectionné : il ne s'applique qu'à lui.
      ...(look && mode === "prospect" && picked === known?.id ? { format: look.index } : {}),
      ...(rights?.choose ? { choose: true } : {}),
    };
    void run();
  };

  /** Génération pas à pas : chaque étape avance sur un événement réel (réponse du serveur, aperçu reçu, photos chargées). */
  const run = async (siteId?: string) => {
    let id = siteId;
    let done = 0;
    try {
      if (!id) {
        setGen({ step: 0 });
        const [res] = await Promise.all([createSiteFromModel(request.current!), wait(900)]);
        id = res.siteId;
      }
      done = 1;
      setGen({ step: 1, siteId: id });
      const [preview] = await Promise.all([sitePreview(id), wait(700)]);
      done = 2;
      setGen({ step: 2, siteId: id, preview });
      await Promise.all([preload(preview.content), wait(700)]);
      setGen({ step: 3, siteId: id, preview, paywall: preview.locked });
      if (!preview.locked) router.push(`/app/sites/${id}?nouvelle=1`);
    } catch (e) {
      setGen((g) => ({ ...(g ?? {}), step: done, siteId: id, error: errorText(e, "La génération a été interrompue. Vérifiez votre connexion puis réessayez.") }));
    }
  };

  /** Lit le site actuel du commerce et remplit les champs encore vides avec ce qui y est écrit. */
  const readSite = async () => {
    const url = form.website.trim();
    if (!url) return;
    setReading({ busy: true });
    try {
      const found = await readBusinessSite(url);
      const labels: Record<string, string> = { name: "nom", phone: "téléphone", email: "e-mail", address: "adresse", postalCode: "code postal", city: "ville" };
      const filled: string[] = [];
      setForm((f) => {
        const next = { ...f, website: found.url };
        for (const k of ["name", "phone", "email", "address", "postalCode", "city"] as const) {
          const v = found[k];
          if (v && !f[k].trim()) {
            next[k] = v;
            filled.push(labels[k]);
          }
        }
        return next;
      });
      setReading({ busy: false, filled, photos: found.photos });
    } catch (e) {
      setReading({ busy: false, error: errorText(e, "Ce site n'a pas pu être lu. Saisissez les informations à la main.") });
    }
  };

  const field = (key: keyof typeof form, label: string, opts: { type?: string; placeholder?: string; required?: boolean } = {}) => (
    <label className="mu-field">
      <span>{label}{opts.required && " *"}</span>
      <input type={opts.type ?? "text"} value={form[key]} placeholder={opts.placeholder} onChange={(e) => setForm({ ...form, [key]: e.target.value })} data-field={key} />
    </label>
  );

  return (
    <div className="mg-page mg-page-app" data-use-page style={{ ["--c" as string]: showcase?.accent ?? trade.accent }}>
      {gen?.paywall && gen.siteId && gen.preview ? (
        <SitePaywall
          offers={offers}
          siteId={gen.siteId}
          name={gen.preview.name}
          template={gen.preview.template}
          content={gen.preview.content}
          backHref={`/app/modeles?metier=${trade.id}`}
        />
      ) : gen ? (
        <GenerationScreen
          step={gen.step}
          thumb={thumb}
          modelLabel={showcase ? `${trade.name}, univers ${showcase.universe}` : `${trade.name}, style ${variants.find((v) => v.id === variant)?.name ?? variant}`}
          preview={gen.preview ?? null}
          error={gen.error ?? null}
          onRetry={() => void run(gen.siteId)}
          onClose={() => setGen(null)}
        />
      ) : null}
      <main className="mg-main mu">
        <BackButton href={known && look ? `/app/prospects/${known.id}/demo?format=${look.index}` : `/app/modeles?metier=${trade.id}${known ? `&prospect=${known.id}` : ""}`} tone="sombre" className="mu-back" />
        <div className="mu-grid">
          {/* Le modèle choisi */}
          <section className="mu-model">
            <div className="mg-shot mg-shot-ordinateur mu-shot">
              <span className="mg-frame">
                <img key={thumb} src={thumb} alt={showcase ? `Capture du modèle ${showcase.business}, univers ${showcase.universe}` : `Capture du modèle ${trade.name}, style ${variant}`} />
              </span>
            </div>
            <p className="mg-kicker">Modèle choisi</p>
            <h1 className="mg-title" data-chosen-trade>{trade.name}</h1>
            {showcase ? (
              <>
                <div className="mu-variants" role="group" aria-label="Univers graphique">
                  <button type="button" aria-pressed data-univers={showcase.id}>Univers {showcase.universe}</button>
                </div>
                <p className="mg-card-text" data-univers-choisi>{showcase.pitch}</p>
                <p className="mu-sub">
                  Vous préférez l&apos;un des trois styles classiques ?{" "}
                  <Link href={`/app/modeles/utiliser?metier=${trade.id}&style=signature${known ? `&prospect=${known.id}` : ""}${look ? `&format=${look.index}` : ""}`} className="underline">Signature, Studio ou Immersif</Link>
                </p>
              </>
            ) : (
              <>
                <div className="mu-variants" role="group" aria-label="Style du modèle">
                  {variants.map((v) => (
                    <button key={v.id} type="button" aria-pressed={variant === v.id} onClick={() => setVariant(v.id)} data-style={v.id} data-verrouille={rights?.locked[v.id] ? "" : undefined}>
                      {rights?.locked[v.id] && <span aria-label="Verrouillé">🔒 </span>}
                      {v.name}
                      {rights?.chosen === v.id && <span className="sr-only"> (votre modèle)</span>}
                    </button>
                  ))}
                </div>
                <p className="mg-card-text">{variants.find((v) => v.id === variant)?.pitch}</p>
              </>
            )}
            {rights?.choose && !styleLock && (
              <p className="mu-sub" data-choix-modele>Offre {rights.plan} : un seul modèle au choix parmi les trois. Votre premier site fixe ce choix.</p>
            )}
            {look && known && (
              <p className="mu-sub" data-format-choisi>
                <span aria-hidden style={{ display: "inline-block", width: "0.8rem", height: "0.8rem", borderRadius: "99px", background: look.color, marginRight: "0.45rem", verticalAlign: "-1px", boxShadow: "0 0 0 2px rgb(255 255 255 / 0.25)" }} />
                {showcase
                  ? `Format ${look.index + 1} retenu pour ${known.name} : son accroche « ${look.title} » sera reprise ; la couleur et la typographie restent celles de l'univers.`
                  : `Format ${look.index + 1} retenu pour ${known.name} : sa couleur, sa typographie (${look.font}) et son accroche « ${look.title} » habilleront ce style.`}{" "}
                <Link href={`/app/prospects/${known.id}/demo`} className="underline">Changer de format</Link>
              </p>
            )}
            <a href={showcase ? `/modeles/collection/${showcase.id}` : `/modeles/${trade.id}/${variant}`} target="_blank" rel="noreferrer" className="mu-link">Revoir la démonstration ({showcase?.business ?? trade.business}, commerce fictif) ↗</a>
          </section>

          {/* Le commerce */}
          <section className="mu-form">
            <h2>Pour quel commerce ?</h2>
            <p className="mu-sub">Le site reprend la composition du modèle. Le nom, les coordonnées et les photos du commerce remplacent ceux de la démonstration ; les textes, prix et horaires restent à relire dans l&apos;éditeur.</p>
            <div className="mu-modes" role="tablist">
              <button type="button" role="tab" aria-selected={mode === "prospect"} onClick={() => setMode("prospect")} disabled={!prospects.length || prospectLocked} title={prospectLocked ? `Disponible à partir de l'offre ${rights?.fromProspect}` : undefined}>
                {prospectLocked && <span aria-hidden>🔒 </span>}Un de mes prospects
              </button>
              <button type="button" role="tab" aria-selected={mode === "nouveau"} onClick={() => setMode("nouveau")} data-mode-new>Nouveau commerce</button>
            </div>

            {mode === "prospect" ? (
              <div>
                {prospects.length > 6 && <input type="search" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filtrer par nom ou par ville" aria-label="Filtrer les prospects" className="mu-filter" />}
                <ul className="mu-list" data-prospects>
                  {shown.map((p) => (
                    <li key={p.id}>
                      <button type="button" aria-pressed={picked === p.id} onClick={() => setPicked(p.id)} data-prospect={p.id}>
                        <span className="mu-name">{p.name}</span>
                        <span className="mu-meta">{[p.activity, p.city].filter(Boolean).join(" · ")}</span>
                        {p.hasSite && <span className="mu-tag">déjà une démo · une nouvelle s&apos;ajoute</span>}
                      </button>
                    </li>
                  ))}
                  {!shown.length && <li className="mu-none">Aucun prospect ne correspond.</li>}
                </ul>
              </div>
            ) : (
              <div className="mu-fields">
                <div className="mu-import" data-import-site>
                  <label className="mu-field">
                    <span>Site actuel du commerce (facultatif)</span>
                    <div className="mu-import-row">
                      <input
                        type="url"
                        inputMode="url"
                        value={form.website}
                        placeholder="www.exemple.fr"
                        onChange={(e) => setForm({ ...form, website: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            void readSite();
                          }
                        }}
                        data-field="website"
                      />
                      <button type="button" onClick={() => void readSite()} disabled={!form.website.trim() || reading?.busy} className="mu-import-go" data-lire-site>
                        {reading?.busy ? "Lecture…" : "Lire le site"}
                      </button>
                    </div>
                  </label>
                  {!reading && <p className="mu-hint">Websolt lit sa page d&apos;accueil publique et remplit les champs vides : nom, téléphone, e-mail, adresse. Ses photos remplaceront celles du modèle.</p>}
                  {reading?.error && <p className="mu-hint mu-hint-error" role="alert" data-lecture-erreur>{reading.error}</p>}
                  {reading && !reading.busy && !reading.error && (
                    <div className="mu-hint" role="status" data-lecture-ok>
                      {reading.filled?.length ? `Repris du site : ${reading.filled.join(", ")}.` : "Aucune nouvelle information trouvée sur la page d'accueil : complétez les champs à la main."}
                      {reading.photos?.length ? ` ${reading.photos.length} photo${reading.photos.length > 1 ? "s" : ""} du commerce ${reading.photos.length > 1 ? "seront utilisées" : "sera utilisée"} sur le site.` : " Aucune photo exploitable : celles du modèle seront gardées."}
                      {" "}Vérifiez avant de générer.
                      {Boolean(reading.photos?.length) && (
                        <span className="mu-import-photos" data-photos-site>
                          {reading.photos!.slice(0, 5).map((src) => (
                            <img key={src} src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={(e) => (e.currentTarget.style.display = "none")} />
                          ))}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                {field("name", "Nom du commerce", { required: true, placeholder: "Ex. Le Comptoir des Halles" })}
                {field("city", "Ville", { placeholder: "Ex. Lyon" })}
                {field("phone", "Téléphone", { type: "tel" })}
                {field("email", "E-mail", { type: "email" })}
                {field("address", "Adresse")}
                {field("postalCode", "Code postal")}
              </div>
            )}

            {prospectLocked && (
              <p className="mu-sub" data-prospect-verrouille>Créer un site directement depuis un prospect enregistré est disponible à partir de l&apos;offre {rights?.fromProspect}. Saisissez le commerce ci-dessous.</p>
            )}
            {lockText && (
              <p className="mu-error" data-modele-verrouille>
                {lockText} <Link href={rights?.subscribed ? "/app/credits" : "/offres"} className="underline">{rights?.subscribed ? "Voir les packs et les offres" : "Voir les offres"}</Link>
              </p>
            )}
            <button type="button" onClick={create} disabled={!ready || pending} className="mg-btn mg-btn-main mu-go" data-create-site>
              {pending ? "Génération…" : rights ? "Générer un site · 1 jeton" : "Générer un site"}
            </button>
            {rights && !lockText && <p className="mu-sub" data-cout-jeton>1 jeton utilisé une fois le site créé : il vous en restera {(rights.credits - 1).toLocaleString("fr-FR")}. Les modifications ne coûtent rien.</p>}
            {demo && <p className="mu-sub">Vous êtes dans l&apos;espace de démo, sans inscription. <Link href="/connexion" className="underline">Se connecter</Link> pour retrouver vos sites plus tard.</p>}
          </section>
        </div>
      </main>
    </div>
  );
}
