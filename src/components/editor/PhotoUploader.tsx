"use client";

import { errorText } from "@/lib/errors";
import { useEffect, useRef, useState } from "react";

export const MAX_PHOTOS = 12;

/** Réduit une image dans le navigateur (2000 px au plus, JPEG) : envoi rapide, et le site reste léger. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) {
    const heic = /\.(heic|heif)$/i.test(file.name) || /hei[cf]/i.test(file.type);
    throw new Error(heic ? `« ${file.name} » est au format HEIC, que ce navigateur ne lit pas : choisissez-la depuis l'iPhone, ou exportez-la en JPEG.` : `« ${file.name} » n'est pas une image lisible.`);
  }
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.84));
  if (!blob) throw new Error(`« ${file.name} » n'a pas pu être préparée.`);
  return blob;
}

async function upload(siteId: string, file: File): Promise<string> {
  const body = new FormData();
  body.set("siteId", siteId);
  body.set("photo", new File([await shrink(file)], "photo.jpg", { type: "image/jpeg" }));
  const res = await fetch("/api/photos", { method: "POST", body });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.error ?? "Envoi impossible.");
  return json.url as string;
}

const isImage = (f: File) => f.type.startsWith("image/") || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name);

/**
 * Le seul emplacement d'import des photos du commerce : bouton « Ajouter des photos » (sélecteur natif :
 * photothèque de l'iPhone ou d'Android, fichiers de l'ordinateur, sélection multiple), glisser-déposer sur ordinateur,
 * aperçu immédiat, puis pour chaque photo : en faire la principale, la remplacer ou la retirer.
 */
export function PhotoUploader({
  siteId,
  photos,
  hero,
  onAdded,
  onRemove,
  onReplace,
  onMain,
  thumb = (u) => u,
}: {
  siteId: string;
  photos: string[];
  hero?: string;
  onAdded: (urls: string[]) => void;
  onRemove?: (url: string) => void;
  onReplace?: (old: string, url: string) => void;
  onMain?: (url: string) => void;
  thumb?: (url: string) => string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const swap = useRef<HTMLInputElement>(null);
  const target = useRef<string | null>(null);
  const [pending, setPending] = useState<{ id: number; src: string; replaces?: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const busy = pending.length > 0;
  const room = MAX_PHOTOS - photos.length;

  // Libère les aperçus locaux.
  const previews = useRef<string[]>([]);
  useEffect(() => () => previews.current.forEach((u) => URL.revokeObjectURL(u)), []);
  const preview = (f: File) => {
    const u = URL.createObjectURL(f);
    previews.current.push(u);
    return u;
  };

  const add = async (files: File[]) => {
    const images = files.filter(isImage);
    if (!images.length) return setError(files.length ? "Choisissez des images (JPEG, PNG, WebP ou photos de l'iPhone)." : null);
    const list = images.slice(0, Math.max(0, room));
    if (!list.length) return setError(`${MAX_PHOTOS} photos au plus : retirez-en une pour en ajouter.`);
    const items = list.map((f, i) => ({ id: Date.now() + i, src: preview(f), file: f }));
    setPending((p) => [...p, ...items.map(({ id, src }) => ({ id, src }))]);
    setError(images.length > list.length ? `${MAX_PHOTOS} photos au plus : ${images.length - list.length} n'ont pas été ajoutées.` : null);
    const urls: string[] = [];
    const failed: string[] = [];
    for (const it of items) {
      try {
        urls.push(await upload(siteId, it.file));
      } catch (e) {
        failed.push(errorText(e, "Envoi impossible."));
      }
      setPending((p) => p.filter((x) => x.id !== it.id));
    }
    if (urls.length) onAdded(urls);
    if (failed.length) setError(failed.length === items.length ? failed[0] : `${urls.length} photo${urls.length > 1 ? "s" : ""} ajoutée${urls.length > 1 ? "s" : ""}, ${failed.length} non envoyée${failed.length > 1 ? "s" : ""} : ${failed[0]}`);
  };

  const replace = async (file: File | undefined) => {
    const old = target.current;
    target.current = null;
    if (!file || !old || !onReplace) return;
    if (!isImage(file)) return setError("Choisissez une image.");
    const it = { id: Date.now(), src: preview(file), replaces: old };
    setPending((p) => [...p, it]);
    setError(null);
    try {
      onReplace(old, await upload(siteId, file));
    } catch (e) {
      setError(errorText(e, "Envoi impossible."));
    }
    setPending((p) => p.filter((x) => x.id !== it.id));
  };

  const shown = photos.length + pending.filter((p) => !p.replaces).length;
  return (
    <div
      data-uploader
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (!busy) add([...e.dataTransfer.files]);
      }}
      className={`rounded-2xl border-2 border-dashed p-3 transition ${over ? "border-cuivre bg-cuivre/10" : "border-encre/15 bg-white"}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-encre">Photos du commerce{shown ? ` · ${shown}/${MAX_PHOTOS}` : ""}</p>
          <p className="text-xs text-encre/55">{shown ? "Touchez une photo pour en faire la principale." : "Devanture, salle, réalisations, équipe… depuis le téléphone ou l'ordinateur."}</p>
        </div>
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy || room <= 0}
          className="shrink-0 rounded-full bg-encre px-4 py-2 text-sm font-semibold text-ivoire transition hover:bg-encre/85 disabled:opacity-50"
          data-ajouter-photos
        >
          {busy ? `Envoi… (${pending.length})` : "+ Ajouter des photos"}
        </button>
      </div>

      {shown > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4" data-own>
          {photos.map((u) => {
            const swapping = pending.find((p) => p.replaces === u);
            return (
              <div key={u} className="relative" data-photo>
                <button
                  type="button"
                  onClick={() => onMain?.(u)}
                  disabled={!onMain}
                  title={onMain ? "En faire la photo principale" : undefined}
                  className={`block aspect-[4/3] w-full overflow-hidden rounded-lg bg-encre/10 ring-2 ${hero === u ? "ring-cuivre" : "ring-transparent"}`}
                >
                  <img src={swapping?.src ?? thumb(u)} alt="" className={`h-full w-full object-cover ${swapping ? "opacity-50" : ""}`} loading="lazy" />
                </button>
                {hero === u && <span className="pointer-events-none absolute bottom-1 left-1 rounded-full bg-cuivre px-1.5 py-0.5 text-[10px] font-bold text-white">Principale</span>}
                <div className="absolute top-1 right-1 flex gap-1">
                  {onReplace && (
                    <button
                      type="button"
                      aria-label="Remplacer cette photo"
                      title="Remplacer"
                      disabled={busy}
                      onClick={() => {
                        target.current = u;
                        swap.current?.click();
                      }}
                      className="grid size-6 place-items-center rounded-full bg-[#0a0b0d]/80 text-xs leading-none text-white"
                      data-remplacer
                    >
                      ↻
                    </button>
                  )}
                  {onRemove && (
                    <button type="button" aria-label="Retirer cette photo" title="Retirer" disabled={busy} onClick={() => onRemove(u)} className="grid size-6 place-items-center rounded-full bg-[#0a0b0d]/80 text-sm leading-none text-white" data-retirer>
                      ×
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {pending
            .filter((p) => !p.replaces)
            .map((p) => (
              <div key={p.id} className="relative aspect-[4/3] overflow-hidden rounded-lg bg-encre/10" data-envoi>
                <img src={p.src} alt="" className="h-full w-full object-cover opacity-50" />
                <span className="absolute inset-0 grid place-items-center text-[11px] font-semibold text-encre">Envoi…</span>
              </div>
            ))}
        </div>
      )}

      <input ref={input} type="file" accept="image/*,.heic,.heif" multiple hidden onChange={(e) => { add([...(e.target.files ?? [])]); e.target.value = ""; }} data-input-photos />
      <input ref={swap} type="file" accept="image/*,.heic,.heif" hidden onChange={(e) => { replace(e.target.files?.[0]); e.target.value = ""; }} />
      {error && <p className="mt-2 text-xs font-semibold text-alerte" role="alert">{error}</p>}
    </div>
  );
}
