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
    const kind = /^\d+\. /.test(raw) ? "ol" : raw.startsWith("- ") ? "ul" : raw.startsWith("! ") ? "note" : raw.startsWith("> ") ? "say" : raw.startsWith("## ") ? "h" : /^[PC]: /.test(raw) ? "talk" : raw.startsWith("~ ") ? "coach" : raw.startsWith("x ") ? "bad" : "p";
    const line = kind === "p" || kind === "talk" ? raw : raw.replace(/^(?:\d+\.|-|!|>|##|~|x) /, "");
    const last = groups.at(-1);
    if (last && last.kind === kind && (kind === "ol" || kind === "ul" || kind === "bad")) last.lines.push(line);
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
        if (g.kind === "talk") {
          const me = g.lines[0].startsWith("P: ");
          return (
            <div key={i} className={`flex ${me ? "justify-end" : ""}`} data-replique={me ? "prospecteur" : "commerce"}>
              <p className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-encre ${me ? "rounded-br-sm bg-cuivre/25" : "rounded-bl-sm bg-encre/10"}`}>
                <span className="mb-0.5 block text-xs font-semibold text-encre/60">{me ? "Vous" : "Le commerçant"}</span>{g.lines[0].slice(3)}
              </p>
            </div>
          );
        }
        if (g.kind === "coach") return <p key={i} className="border-l-2 border-sauge/60 pl-4 text-[15px] text-encre/75"><span className="font-semibold text-sauge">Le regard du formateur. </span><Inline text={g.lines[0]} /></p>;
        if (g.kind === "bad")
          return <ul key={i} className="space-y-2">{g.lines.map((l, k) => <li key={k} className="flex gap-3"><span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-alerte/20 text-xs font-bold text-alerte">✕</span><span className="min-w-0"><Inline text={l} /></span></li>)}</ul>;
        if (g.kind === "h") return <h3 key={i} className="pt-2 text-lg font-semibold text-encre"><Inline text={g.lines[0]} /></h3>;
        if (g.kind === "say") return <p key={i} className="rounded-xl bg-cuivre/15 px-4 py-3 text-encre">{g.lines[0]}</p>;
        if (g.kind === "note") return <p key={i} className="rounded-xl bg-[#f5b94a]/12 px-4 py-3 text-[15px] text-[#ffe3ae] ring-1 ring-[#f5b94a]/30"><span className="sr-only">À retenir : </span><Inline text={g.lines[0]} /></p>;
        return <p key={i}><Inline text={g.lines[0]} /></p>;
      })}
    </div>
  );
}
