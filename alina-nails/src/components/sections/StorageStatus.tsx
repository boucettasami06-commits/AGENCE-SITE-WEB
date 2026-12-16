"use client";

import { useState, useSyncExternalStore } from "react";

const KEY = "an-seen";

type Snapshot = { cookies: number; seen: boolean };
let cache: Snapshot = { cookies: 0, seen: false };
const listeners = new Set<() => void>();

function read(): Snapshot {
  let seen = false;
  try {
    seen = sessionStorage.getItem(KEY) !== null;
  } catch {}
  const cookies = document.cookie ? document.cookie.split(";").filter(Boolean).length : 0;
  if (cache.cookies !== cookies || cache.seen !== seen) cache = { cookies, seen };
  return cache;
}
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const notify = () => listeners.forEach((l) => l());

/**
 * État réel du stockage de ce site dans le navigateur, lu en direct,
 * avec un bouton pour effacer la mémoire de session.
 */
export default function StorageStatus() {
  const snap = useSyncExternalStore(subscribe, read, () => null);
  const [done, setDone] = useState(false);

  const clear = () => {
    try {
      sessionStorage.removeItem(KEY);
    } catch {}
    setDone(true);
    notify();
  };

  return (
    <div className="mt-6 rounded-[3px] border border-ink/10 p-6">
      <p className="eyebrow !mt-0 text-rose-ink">Dans votre navigateur, maintenant</p>
      <ul aria-live="polite">
        <li>
          Cookies déposés par ce site : <strong>{snap ? snap.cookies : "…"}</strong>
        </li>
        <li>
          Mémoire de session <code>{KEY}</code> : <strong>{snap ? (snap.seen ? "présente" : "absente") : "…"}</strong>
        </li>
      </ul>
      <button
        type="button"
        onClick={clear}
        className="mt-6 inline-flex h-11 items-center rounded-full border border-ink/20 px-5 text-[0.72rem] font-medium uppercase tracking-[0.16em] transition-colors hover:border-ink hover:bg-ink hover:text-porcelain"
      >
        Effacer le stockage de ce site
      </button>
      {done && (
        <p role="status" className="text-sm">
          Mémoire de session effacée. Elle sera recréée au prochain chargement d&apos;une page, uniquement pour ne pas rejouer l&apos;animation d&apos;ouverture.
        </p>
      )}
    </div>
  );
}
