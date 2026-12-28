"use client";

import { useState } from "react";
import { input } from "@/components/ui/styles";
import { GLOSSARY } from "@/lib/tools-guide";

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function Glossary() {
  const [q, setQ] = useState("");
  const rows = GLOSSARY.filter(([a, b]) => fold(`${a} ${b}`).includes(fold(q.trim())));
  return (
    <div>
      <input type="search" className={`${input} max-w-md`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher un mot : DNS, commit, cache…" aria-label="Chercher dans le vocabulaire" data-glossaire />
      <dl className="mt-4 grid gap-x-8 gap-y-3 md:grid-cols-2">
        {rows.map(([a, b]) => <div key={a} className="border-t border-encre/10 pt-3"><dt className="font-semibold text-encre">{a}</dt><dd className="text-encre/80">{b}</dd></div>)}
      </dl>
      {!rows.length && <p className="mt-4 text-encre/70">Aucun mot trouvé.</p>}
    </div>
  );
}
