/** Ciel de la variante Galactic : une image fixe, quelques étoiles et poussières en CSS. Aucun script, aucun WebGL. */
const ETOILES: [number, number, number, number, boolean?][] = [
  [12, 9, 7, 0], [27, 22, 9, 2, true], [38, 6, 6, 1], [47, 31, 8, 3], [58, 12, 10, 0.5, true], [66, 26, 7, 4],
  [74, 7, 6, 2.5], [83, 19, 9, 1.5, true], [91, 34, 8, 3.5], [95, 11, 7, 5], [33, 58, 9, 1], [71, 62, 8, 4.5], [88, 71, 10, 2, true], [20, 80, 9, 3],
];
const POUSSIERES: [number, number, number, number][] = [[52, 48, 26, 0], [69, 78, 32, 9], [84, 55, 28, 16], [36, 88, 34, 5], [94, 86, 30, 21]];

export function Ciel() {
  return (
    <div className="gx-ciel" aria-hidden data-ciel>
      <div className="gx-ciel-img" />
      {ETOILES.map(([x, y, t, d, big], i) => <i key={i} className="gx-etoile" data-g={big ? "" : undefined} style={{ left: `${x}%`, top: `${y}%`, "--t": `${t}s`, "--d": `-${d}s` } as React.CSSProperties} />)}
      {POUSSIERES.map(([x, y, t, d], i) => <i key={i} className="gx-poussiere" style={{ left: `${x}%`, top: `${y}%`, "--t": `${t}s`, "--d": `${d}s` } as React.CSSProperties} />)}
      <div className="gx-ciel-voile" />
    </div>
  );
}
