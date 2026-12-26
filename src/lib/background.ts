/** Appel d'une vérification de fond (voir /api/fond), sans bloquer les modifications de l'utilisateur. */
export async function background<T>(op: "site" | "donnees" | "sites" | "communes", args: { id?: string; ids?: string[]; force?: boolean } = {}): Promise<T> {
  const res = await fetch("/api/fond", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op, ...args }) });
  if (!res.ok) throw new Error(`fond ${res.status}`);
  return (await res.json()) as T;
}
