"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { createSiteFromModel } from "@/app/actions";
import { errorText } from "@/lib/errors";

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
  demo,
  rights = null,
}: {
  trade: { id: string; name: string; business: string; accent: string };
  variant: string;
  variants: Variant[];
  prospects: Choice[];
  preselected: string | null;
  demo: boolean;
  rights?: Rights | null;
}) {
  const router = useRouter();
  const known = prospects.find((p) => p.id === preselected) ?? null;
  const [variant, setVariant] = useState(initial);
  const prospectLocked = Boolean(rights?.fromProspect);
  const [mode, setMode] = useState<"nouveau" | "prospect">(!prospectLocked && (known || prospects.length) ? "prospect" : "nouveau");
  const [picked, setPicked] = useState<string | null>(known?.id ?? null);
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState({ name: "", city: "", phone: "", email: "", address: "", postalCode: "" });
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const shown = useMemo(() => {
    const f = norm(filter.trim());
    const list = f ? prospects.filter((p) => norm(`${p.name} ${p.city} ${p.activity}`).includes(f)) : prospects;
    return list.slice(0, 40);
  }, [filter, prospects]);
  const target = prospects.find((p) => p.id === picked) ?? null;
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
            ? "Vos crédits de génération sont épuisés. Vos sites restent accessibles et modifiables."
            : null;
  const ready = !lockText && (mode === "prospect" ? Boolean(target) : form.name.trim().length > 0);

  const create = () => {
    setError(null);
    if (mode === "prospect" && target?.hasSite && !window.confirm(`${target.name} a déjà un site. Le remplacer par ce modèle ?`)) return;
    const name = variants.find((v) => v.id === variant)?.name ?? variant;
    if (rights?.choose && !window.confirm(`Votre offre ${rights.plan} comprend un seul modèle parmi les trois. « ${name} » deviendra votre modèle pour toute la durée de l'offre ; les deux autres resteront visibles mais verrouillés. Confirmer ce choix ?`)) return;
    start(async () => {
      try {
        const res = await createSiteFromModel({
          trade: trade.id,
          variant,
          ...(mode === "prospect" ? { prospectId: picked, replace: Boolean(target?.hasSite) } : { business: form }),
          ...(rights?.choose ? { choose: true } : {}),
        });
        router.push(`/app/sites/${res.siteId}`);
      } catch (e) {
        setError(errorText(e));
      }
    });
  };

  const field = (key: keyof typeof form, label: string, opts: { type?: string; placeholder?: string; required?: boolean } = {}) => (
    <label className="mu-field">
      <span>{label}{opts.required && " *"}</span>
      <input type={opts.type ?? "text"} value={form[key]} placeholder={opts.placeholder} onChange={(e) => setForm({ ...form, [key]: e.target.value })} data-field={key} />
    </label>
  );

  return (
    <div className="mg-page mg-page-app" data-use-page style={{ ["--c" as string]: trade.accent }}>
      <main className="mg-main mu">
        <Link href={`/app/modeles?metier=${trade.id}${known ? `&prospect=${known.id}` : ""}`} className="mu-back">← Galerie de modèles</Link>
        <div className="mu-grid">
          {/* Le modèle choisi */}
          <section className="mu-model">
            <div className="mg-shot mg-shot-ordinateur mu-shot">
              <span className="mg-frame">
                <img key={variant} src={`/modeles/vignettes/${trade.id}-${variant}.webp`} alt={`Capture du modèle ${trade.name}, style ${variant}`} />
              </span>
            </div>
            <p className="mg-kicker">Modèle choisi</p>
            <h1 className="mg-title" data-chosen-trade>{trade.name}</h1>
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
            {rights?.choose && !styleLock && (
              <p className="mu-sub" data-choix-modele>Offre {rights.plan} : un seul modèle au choix parmi les trois. Votre premier site fixe ce choix.</p>
            )}
            <a href={`/modeles/${trade.id}/${variant}`} target="_blank" rel="noreferrer" className="mu-link">Revoir la démonstration ({trade.business}, commerce fictif) ↗</a>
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
                        {p.hasSite && <span className="mu-tag">a déjà un site</span>}
                      </button>
                    </li>
                  ))}
                  {!shown.length && <li className="mu-none">Aucun prospect ne correspond.</li>}
                </ul>
              </div>
            ) : (
              <div className="mu-fields">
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
                {lockText} <Link href={rights?.subscribed ? "/app/credits" : "/offres"} className="underline">{rights?.subscribed ? "Voir mes crédits et les offres" : "Voir les offres"}</Link>
              </p>
            )}
            {error && <p role="alert" className="mu-error">{error}</p>}
            <button type="button" onClick={create} disabled={!ready || pending} className="mg-btn mg-btn-main mu-go" data-create-site>
              {pending ? "Création du site…" : "Créer le site avec ce modèle"}
            </button>
            {demo && <p className="mu-sub">Vous êtes dans l&apos;espace de démo, sans inscription. <Link href="/connexion" className="underline">Se connecter</Link> pour retrouver vos sites plus tard.</p>}
          </section>
        </div>
      </main>
    </div>
  );
}
