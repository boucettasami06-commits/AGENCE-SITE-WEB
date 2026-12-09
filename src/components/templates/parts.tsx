import type { CSSProperties } from "react";
import { accentColor, formatHours } from "@/lib/sites/content";
import type { SiteContent } from "@/lib/types";

export const telHref = (p: string) => `tel:${p.replace(/[^\d+]/g, "")}`;
export const mapsHref = (c: SiteContent["contact"]) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.address} ${c.postalCode} ${c.city}`)}`;
export const accentStyle = (c: SiteContent) => ({ "--accent": accentColor(c.accent) }) as CSSProperties;

export function Photo({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  if (!src) return <div className={`bg-black/10 ${className}`} aria-hidden />;
  return <img src={src} alt={alt} className={`object-cover ${className}`} loading="lazy" />;
}

export function HoursList({ c, className = "", rowClass = "" }: { c: SiteContent; className?: string; rowClass?: string }) {
  return (
    <dl className={className}>
      {c.hours.map((h) => (
        <div key={h.day} className={`flex items-baseline justify-between gap-4 py-2 ${rowClass}`}>
          <dt className="font-medium">{h.day}</dt>
          <dd className={h.closed ? "opacity-60" : "tabular-nums"}>{formatHours(h)}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Paragraphs({ text, className = "" }: { text: string; className?: string }) {
  return (
    <>
      {text
        .split(/\n{2,}/)
        .filter(Boolean)
        .map((p, i) => (
          <p key={i} className={className}>
            {p}
          </p>
        ))}
    </>
  );
}

export function FictitiousNote({ c, dark = false }: { c: SiteContent; dark?: boolean }) {
  if (!c.fictitious) return null;
  return (
    <p className={`text-xs ${dark ? "text-white/60" : "text-black/50"}`}>
      Commerce fictif utilisé pour la démonstration — nom, adresse et numéro sont inventés.
    </p>
  );
}
