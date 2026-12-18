"use client";

import { useState, type ReactNode } from "react";
import { input, label as labelCls } from "@/components/ui/styles";
import { PHOTO_LIBRARY } from "@/lib/sites/photos";
import { photoAt } from "@/lib/catalog/photos";
import type { TemplateId } from "@/lib/types";

export function Section({
  id,
  title,
  open,
  onToggle,
  badge,
  children,
}: {
  id: string;
  title: string;
  open: boolean;
  onToggle: () => void;
  badge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={`section-${id}`} className="border-b border-encre/10">
      <h2>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left font-semibold text-encre hover:bg-ivoire-200/50"
        >
          <span className="flex items-center gap-2">{title}{badge}</span>
          <span className={`text-encre/40 transition ${open ? "rotate-180" : ""}`}>⌄</span>
        </button>
      </h2>
      {open && <div className="space-y-4 px-5 pb-6">{children}</div>}
    </section>
  );
}

export function Field({
  label,
  value,
  onChange,
  multiline,
  rows = 4,
  placeholder,
  type = "text",
  id,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  rows?: number;
  placeholder?: string;
  type?: string;
  id: string;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelCls}>{label}</label>
      {multiline ? (
        <textarea id={id} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={`${input} leading-relaxed`} />
      ) : (
        <input id={id} type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={input} />
      )}
    </div>
  );
}

/** Choix d'une photo : bibliothèque intégrée ou URL https. */
export function PhotoPicker({
  value,
  onChange,
  template,
  title,
  library,
}: {
  value: string;
  onChange: (src: string) => void;
  template: TemplateId;
  title: string;
  /** Photos proposées à la place de la bibliothèque (celles du modèle choisi). */
  library?: { src: string; alt: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const sorted = library ?? [...PHOTO_LIBRARY].sort((a, b) => Number(b.group === template) - Number(a.group === template));
  return (
    <div className="rounded-xl border border-encre/10 bg-white p-3">
      <div className="flex items-center gap-3">
        {value ? <img src={photoAt(value, 320)} alt="" className="h-14 w-20 rounded-lg object-cover" /> : <div className="h-14 w-20 rounded-lg bg-ivoire-200" />}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-encre">{title}</p>
          <p className="truncate text-xs text-encre/50">{value.startsWith("/photos/") ? "Bibliothèque Websolt" : library?.some((x) => x.src === value) ? "Photo du modèle" : value || "Aucune photo"}</p>
        </div>
        <button type="button" onClick={() => setOpen(!open)} className="rounded-full border border-encre/15 px-3 py-1 text-xs font-semibold hover:border-encre/40">
          {open ? "Fermer" : "Changer"}
        </button>
      </div>
      {open && (
        <div className="mt-3 space-y-3">
          <div className="grid grid-cols-4 gap-1.5">
            {sorted.map((p) => (
              <button
                type="button"
                key={p.src}
                title={p.alt}
                onClick={() => {
                  onChange(p.src);
                  setOpen(false);
                }}
                className={`overflow-hidden rounded-md ring-2 ${p.src === value ? "ring-cuivre" : "ring-transparent hover:ring-encre/30"}`}
              >
                <img src={photoAt(p.src, 320)} alt={p.alt} className="aspect-[4/3] w-full object-cover" loading="lazy" />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://… (photo du commerce)"
              className={`${input} py-1.5 text-xs`}
              aria-label="URL d'une photo"
            />
            <button
              type="button"
              disabled={!/^https:\/\/\S+$/.test(url)}
              onClick={() => {
                onChange(url);
                setUrl("");
                setOpen(false);
              }}
              className="shrink-0 rounded-full bg-encre px-3 text-xs font-semibold text-ivoire disabled:opacity-40"
            >
              Utiliser
            </button>
          </div>
          <p className="text-[11px] text-encre/45">Utilisez uniquement des photos dont vous avez les droits (idéalement celles du commerçant).</p>
        </div>
      )}
    </div>
  );
}
