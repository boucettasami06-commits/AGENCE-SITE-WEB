"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { fold } from "@/lib/help/search";

/** Met en valeur les mots cherchés, au début des mots. */
function mark(text: string, marks: string[], key: string): ReactNode {
  if (!marks.length) return text;
  const folded = fold(text);
  const spans: [number, number][] = [];
  for (const m of marks) {
    for (let i = folded.indexOf(m); i !== -1; i = folded.indexOf(m, i + m.length)) if (i === 0 || !/[a-z0-9]/.test(folded[i - 1])) spans.push([i, i + m.length]);
  }
  spans.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const out: ReactNode[] = [];
  let at = 0;
  for (const [s, e] of spans) {
    if (s < at) continue;
    out.push(text.slice(at, s), <mark key={`${key}-${s}`} className="rounded bg-[#7fb0ff]/30 text-white">{text.slice(s, e)}</mark>);
    at = e;
  }
  out.push(text.slice(at));
  return out;
}

export function Inline({ text, marks = [] }: { text: string; marks?: string[] }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
        if (link) return <Link key={i} href={link[2]} prefetch={false} className="font-semibold text-[#9fc0ff] underline decoration-[#9fc0ff]/40 underline-offset-4 hover:decoration-current">{mark(link[1], marks, `${i}`)}</Link>;
        if (part.startsWith("**")) return <strong key={i} className="font-semibold text-white">{mark(part.slice(2, -2), marks, `${i}`)}</strong>;
        return <span key={i}>{mark(part, marks, `${i}`)}</span>;
      })}
    </>
  );
}

type Block = { kind: "p"; text: string } | { kind: "note"; text: string } | { kind: "ul"; items: string[] } | { kind: "ol"; items: string[] };
/** Découpe une réponse en paragraphes, listes, étapes et encadrés (règles dans src/lib/help/types.ts). */
function blocks(answer: string): Block[] {
  const out: Block[] = [];
  for (const line of answer.split("\n").map((l) => l.trim()).filter(Boolean)) {
    const step = /^\d+\. (.*)$/.exec(line);
    const kind = step ? "ol" : line.startsWith("- ") ? "ul" : line.startsWith("! ") ? "note" : "p";
    const text = step ? step[1] : kind === "p" ? line : line.slice(2);
    const last = out.at(-1);
    if (kind === "ol" || kind === "ul") {
      if (last && last.kind === kind && "items" in last) last.items.push(text);
      else out.push({ kind, items: [text] });
    } else out.push({ kind, text });
  }
  return out;
}

export function Answer({ text, marks }: { text: string; marks?: string[] }) {
  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-white/80">
      {blocks(text).map((b, i) => {
        if (b.kind === "ol")
          return (
            <ol key={i} className="space-y-2.5">
              {b.items.map((t, k) => (
                <li key={k} className="flex gap-3">
                  <span aria-hidden className="mt-px grid size-6 shrink-0 place-items-center rounded-full bg-[#3d7bf0]/30 text-xs font-bold text-white tabular-nums ring-1 ring-[#7fb0ff]/40">{k + 1}</span>
                  <span className="min-w-0"><Inline text={t} marks={marks} /></span>
                </li>
              ))}
            </ol>
          );
        if (b.kind === "ul")
          return (
            <ul key={i} className="space-y-1.5">
              {b.items.map((t, k) => (
                <li key={k} className="flex gap-3">
                  <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-[#7fb0ff]" />
                  <span className="min-w-0"><Inline text={t} marks={marks} /></span>
                </li>
              ))}
            </ul>
          );
        if (b.kind === "note")
          return <p key={i} className="rounded-xl bg-[#f5b94a]/12 px-4 py-3 text-[14px] text-[#ffe3ae] ring-1 ring-[#f5b94a]/30"><span className="sr-only">À retenir : </span><Inline text={b.text} marks={marks} /></p>;
        return <p key={i}><Inline text={b.text} marks={marks} /></p>;
      })}
    </div>
  );
}
