"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** Les versions à comparer. Chacune vit sur sa propre adresse, avec la même base de données. */
const VERSIONS = [
  { id: "A", nom: "Clean Premium", url: "https://devanto-git-websolt-a-boumoon.vercel.app", teinte: "#f4f5f7" },
  { id: "B", nom: "Dark Tech", url: "https://devanto-git-websolt-b-boumoon.vercel.app", teinte: "#2a2f37" },
  { id: "C", nom: "Glass & Modern", url: "https://devanto-git-websolt-c-boumoon.vercel.app", teinte: "#bcd6f5" },
  { id: "D", nom: "Swiss Editorial", url: "https://devanto-git-websolt-d-swiss-boumoon.vercel.app", teinte: "#2a63d6" },
  { id: "E", nom: "Galactic Universe", url: "https://devanto-git-websolt-e-galactic-boumoon.vercel.app", teinte: "#7657ff" },
];
const ACTUELLE = "E";

/** Pages vues par un commerçant (démo, devis, aperçu) ou reprises en vignette : le bouton n'y apparaît jamais. */
const SANS_BOUTON = /^\/(s|d|apercu|exemples)\/|^\/modeles\/./;

/** Même page dans une autre version. Une fiche précise appartient à l'espace ouvert ici : on renvoie à sa liste. */
function memePage(path: string) {
  if (path === "/app/offres") return "/offres";
  const parts = path.split("/");
  const i = parts.findIndex((x) => /^[0-9a-f]{8}-[0-9a-f-]{27}$|^[0-9a-f]{32}$/i.test(x));
  return i > 0 ? parts.slice(0, i).join("/") || "/" : path;
}

/** Bouton de comparaison des variantes : affiché sur les adresses d'essai, absent de la production. */
export function SelecteurVariantes() {
  const path = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const out = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", out);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", out);
    };
  }, [open]);
  if (SANS_BOUTON.test(path)) return null;
  const cible = memePage(path);
  return (
    <div ref={root} className="gx-variantes" data-variantes>
      {open && (
        <nav id="gx-variantes-liste" aria-label="Variantes de Websolt">
          {VERSIONS.map((v) => (
            <a key={v.id} href={v.url + cible} aria-current={v.id === ACTUELLE ? "true" : undefined} onClick={(e) => { if (v.id === ACTUELLE) { e.preventDefault(); setOpen(false); } }}>
              <i style={{ background: v.teinte }} aria-hidden />
              <b>{v.id}</b>
              <span>{v.nom}</span>
            </a>
          ))}
          <a href={`https://websolt.app${cible}`}>
            <i style={{ background: "#3d7bf0" }} aria-hidden />
            <span>Version actuelle</span>
          </a>
        </nav>
      )}
      <button type="button" aria-expanded={open} aria-controls="gx-variantes-liste" onClick={() => setOpen((o) => !o)}>
        <i style={{ background: "#7657ff" }} aria-hidden />
        Variante {ACTUELLE}
        <svg viewBox="0 0 24 24" aria-hidden><path d={open ? "M6 9l6 6 6-6" : "M6 15l6-6 6 6"} /></svg>
      </button>
    </div>
  );
}
