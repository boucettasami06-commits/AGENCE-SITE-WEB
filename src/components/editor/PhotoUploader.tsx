"use client";

import { errorText } from "@/lib/errors";
import { useRef, useState } from "react";

/** Réduit une image dans le navigateur (2000 px au plus, JPEG) : envoi rapide, et le site reste léger. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error(`« ${file.name} » n'est pas une image lisible.`);
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.84));
  if (!blob) throw new Error(`« ${file.name} » n'a pas pu être préparée.`);
  return blob;
}

/** Ajout des photos du commerce : glisser-déposer ou choix de fichiers, envoi une par une. */
export function PhotoUploader({ siteId, count, onAdded, compact = false }: { siteId: string; count: number; onAdded: (urls: string[]) => void; compact?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<{ busy: number; error: string | null }>({ busy: 0, error: null });
  const [over, setOver] = useState(false);

  const send = async (files: File[]) => {
    const list = files.filter((f) => f.type.startsWith("image/")).slice(0, Math.max(0, 12 - count));
    if (!list.length) return setState({ busy: 0, error: files.length ? "Choisissez des images (JPEG, PNG ou WebP), 12 au plus par site." : null });
    const urls: string[] = [];
    let error: string | null = null;
    for (const [i, file] of list.entries()) {
      setState({ busy: list.length - i, error: null });
      try {
        const body = new FormData();
        body.set("siteId", siteId);
        body.set("photo", new File([await shrink(file)], "photo.jpg", { type: "image/jpeg" }));
        const res = await fetch("/api/photos", { method: "POST", body });
        const json = await res.json().catch(() => null);
        if (!res.ok) throw new Error(json?.error ?? "Envoi impossible.");
        urls.push(json.url);
      } catch (e) {
        error = errorText(e, "Envoi impossible.");
        break;
      }
    }
    if (urls.length) onAdded(urls);
    setState({ busy: 0, error });
  };

  return (
    <div data-uploader>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          send([...e.dataTransfer.files]);
        }}
        disabled={state.busy > 0}
        className={`w-full rounded-2xl border-2 border-dashed text-center transition ${compact ? "px-3 py-4" : "px-4 py-6"} ${over ? "border-cuivre bg-cuivre/10" : "border-encre/20 bg-white hover:border-cuivre/60"}`}
      >
        <span className="block text-sm font-semibold text-encre">{state.busy ? `Envoi en cours… (${state.busy} restante${state.busy > 1 ? "s" : ""})` : "Ajouter les photos du commerce"}</span>
        <span className="mt-1 block text-xs text-encre/55">Glissez-les ici ou cliquez pour les choisir. Devanture, salle, réalisations, équipe…</span>
      </button>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { send([...(e.target.files ?? [])]); e.target.value = ""; }} />
      {state.error && <p className="mt-2 text-xs font-semibold text-alerte" role="alert">{state.error}</p>}
    </div>
  );
}
