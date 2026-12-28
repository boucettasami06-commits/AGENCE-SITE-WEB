import Link from "next/link";

const Inline = ({ text }: { text: string }) =>
  text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) return <Link key={i} href={link[2]} className="font-semibold text-cuivre-800 underline underline-offset-4">{link[1]}</Link>;
    return part.startsWith("**") ? <strong key={i} className="font-semibold text-encre">{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>;
  });

/** Texte d'une leçon (règles d'écriture dans src/lib/formation/types.ts). */
export function Rich({ text }: { text: string }) {
  const groups: { kind: string; lines: string[] }[] = [];
  for (const raw of text.split("\n").map((l) => l.trim()).filter(Boolean)) {
    const kind = /^\d+\. /.test(raw) ? "ol" : raw.startsWith("- ") ? "ul" : raw.startsWith("! ") ? "note" : raw.startsWith("> ") ? "say" : raw.startsWith("## ") ? "h" : "p";
    const line = kind === "p" ? raw : raw.replace(/^(?:\d+\.|-|!|>|##) /, "");
    const last = groups.at(-1);
    if (last && last.kind === kind && (kind === "ol" || kind === "ul")) last.lines.push(line);
    else groups.push({ kind, lines: [line] });
  }
  return (
    <div className="space-y-4 text-[16px] leading-relaxed text-encre/85">
      {groups.map((g, i) => {
        if (g.kind === "ol")
          return (
            <ol key={i} className="space-y-2.5">
              {g.lines.map((l, k) => (
                <li key={k} className="flex gap-3"><span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-cuivre text-xs font-bold text-white tabular-nums">{k + 1}</span><span className="min-w-0"><Inline text={l} /></span></li>
              ))}
            </ol>
          );
        if (g.kind === "ul")
          return <ul key={i} className="space-y-1.5">{g.lines.map((l, k) => <li key={k} className="flex gap-3"><span aria-hidden className="mt-[0.65em] size-1.5 shrink-0 rounded-full bg-cuivre" /><span className="min-w-0"><Inline text={l} /></span></li>)}</ul>;
        if (g.kind === "h") return <h3 key={i} className="pt-2 text-lg font-semibold text-encre"><Inline text={g.lines[0]} /></h3>;
        if (g.kind === "say") return <p key={i} className="rounded-xl bg-cuivre/15 px-4 py-3 text-encre">{g.lines[0]}</p>;
        if (g.kind === "note") return <p key={i} className="rounded-xl bg-[#f5b94a]/12 px-4 py-3 text-[15px] text-[#ffe3ae] ring-1 ring-[#f5b94a]/30"><span className="sr-only">À retenir : </span><Inline text={g.lines[0]} /></p>;
        return <p key={i}><Inline text={g.lines[0]} /></p>;
      })}
    </div>
  );
}
