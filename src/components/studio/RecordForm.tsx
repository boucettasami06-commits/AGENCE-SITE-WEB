"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { saveRecord } from "@/app/studio-actions";
import { btn, input, label } from "@/components/ui/styles";
import { errorText } from "@/lib/errors";
import { FIELDS, type Field, type Table } from "@/lib/studio/types";

type Editable = keyof typeof FIELDS;
export type Refs = Partial<Record<Table, { id: string; label: string }[]>>;
const toLocal = (iso: unknown) => { if (!iso) return ""; const d = new Date(String(iso)); return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16); };
const start = (f: Field, row: Record<string, unknown>) => {
  const v = row[f.key];
  if (f.type === "bool") return v === true;
  if (f.type === "datetime") return toLocal(v);
  return v == null ? (f.type === "select" ? f.options![0][0] : "") : String(v);
};

/** Formulaire d'une fiche du studio, construit d'après la description de ses champs. */
export function RecordForm({ table, id, row, refs = {}, lists = {}, base }: { table: Editable; id: string | null; row: Record<string, unknown>; refs?: Refs; lists?: Record<string, string[]>; /** Adresse de la rubrique, pour ouvrir la fiche créée. */ base: string }) {
  const router = useRouter();
  const fields = FIELDS[table];
  const [v, setV] = useState<Record<string, string | boolean>>(() => Object.fromEntries(fields.map((f) => [f.key, start(f, row)])));
  const [dirty, setDirty] = useState(!id);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, go] = useTransition();
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty && id) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, id]);
  const set = (k: string, x: string | boolean) => { setV({ ...v, [k]: x }); setDirty(true); setMessage(null); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    go(async () => {
      try {
        const sent = Object.fromEntries(fields.map((f) => [f.key, f.type === "datetime" && v[f.key] ? new Date(String(v[f.key])).toISOString() : v[f.key]]));
        const r = await saveRecord(table, id, sent);
        setDirty(false);
        setMessage({ ok: true, text: "Enregistré" });
        if (id) router.refresh();
        else router.push(`${base}/${r.id}`);
      } catch (err) { setMessage({ ok: false, text: errorText(err) }); }
    });
  };
  const groups = [...new Set(fields.map((f) => f.group))];
  return (
    <form onSubmit={submit} className="space-y-6" data-fiche={table}>
      {groups.map((g) => (
        <fieldset key={g} className="rounded-2xl border border-encre/10 bg-white p-5">
          <legend className="float-left mb-4 w-full text-lg font-semibold text-encre">{g}</legend>
          <div className="clear-both grid gap-x-4 gap-y-4 sm:grid-cols-2">
            {fields.filter((f) => f.group === g).map((f) => {
              const uid = `${table}-${f.key}`;
              const list = lists[f.key] ?? f.list;
              const common = { id: uid, name: f.key, className: `${input} text-[16px] sm:text-sm`, "aria-describedby": f.hint ? `${uid}-aide` : undefined };
              if (f.type === "bool")
                return <label key={f.key} className="flex items-start gap-3 text-encre sm:col-span-2"><input type="checkbox" name={f.key} checked={v[f.key] === true} onChange={(e) => set(f.key, e.target.checked)} className="mt-1 size-5 accent-[#3d7bf0]" /><span>{f.label}{f.hint && <span className="block text-sm text-encre/60">{f.hint}</span>}</span></label>;
              return (
                <div key={f.key} className={f.type === "area" ? "sm:col-span-2" : ""}>
                  <label htmlFor={uid} className={label}>{f.label}{f.required && " *"}</label>
                  {f.type === "area" ? <textarea {...common} rows={["services", "hours"].includes(f.key) ? 7 : 3} value={String(v[f.key])} onChange={(e) => set(f.key, e.target.value)} />
                    : f.type === "select" ? <select {...common} value={String(v[f.key])} onChange={(e) => set(f.key, e.target.value)}>{f.options!.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                    : f.type === "ref" ? <select {...common} value={String(v[f.key])} onChange={(e) => set(f.key, e.target.value)}><option value="">Aucun</option>{(refs[f.ref!] ?? []).filter((o) => o.id !== id).map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select>
                    : <input {...common} type={f.type === "int" ? "number" : f.type === "date" ? "date" : f.type === "datetime" ? "datetime-local" : f.type === "url" ? "url" : "text"} min={f.min} max={f.type === "int" ? f.max : undefined} maxLength={f.type === "text" ? (f.max ?? 160) : undefined} required={f.required} list={list ? `${uid}-liste` : undefined} placeholder={f.type === "url" ? "https://" : undefined} value={String(v[f.key])} onChange={(e) => set(f.key, e.target.value)} />}
                  {list && <datalist id={`${uid}-liste`}>{list.map((x) => <option key={x} value={x} />)}</datalist>}
                  {f.hint && <p id={`${uid}-aide`} className="mt-1.5 text-sm text-encre/60">{f.hint}</p>}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
      <div className="sticky bottom-3 z-10 flex flex-wrap items-center gap-3 rounded-2xl p-3 ring-1 ring-encre/20 [background:#0d1430]">
        <button type="submit" className={btn.copper} disabled={busy || !dirty} data-enregistrer>{busy ? "Enregistrement…" : id ? "Enregistrer" : "Créer"}</button>
        {message && <p role={message.ok ? "status" : "alert"} className={message.ok ? "text-sauge" : "text-alerte"} data-message>{message.text}</p>}
      </div>
    </form>
  );
}
