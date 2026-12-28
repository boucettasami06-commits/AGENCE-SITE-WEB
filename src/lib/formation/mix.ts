/** Mélange une liste (Fisher-Yates). `salt` ne sert qu'à demander un nouveau tirage depuis React. */
export function mix<T>(list: readonly T[], salt = 0): T[] {
  void salt;
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
