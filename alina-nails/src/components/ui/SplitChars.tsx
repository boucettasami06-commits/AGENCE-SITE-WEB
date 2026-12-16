/**
 * Découpe un texte en lettres côté serveur, pour une révélation
 * lettre par lettre en CSS pur (démarre au premier affichage, sans JS).
 * Chaque mot reste insécable ; le texte complet est porté par le parent (aria-label).
 */
export default function SplitChars({ text, start = 0 }: { text: string; start?: number }) {
  let i = start;
  const words = text.split(" ");
  return (
    <span aria-hidden="true">
      {words.map((word, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap">
          {Array.from(word).map((ch, ci) => (
            <span key={ci} className="char-mask">
              <span className="char" style={{ ["--i" as string]: i++ }}>
                {ch}
              </span>
            </span>
          ))}
          {/* espace réel (pour Google et le copier-coller), largeur fixe à l’écran */}
          {wi < words.length - 1 && <span className="inline-block w-[0.22em]"> </span>}
        </span>
      ))}
    </span>
  );
}

export const charCount = (s: string) => s.replace(/ /g, "").length;
