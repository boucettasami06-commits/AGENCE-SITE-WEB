/** Transition d'une page à l'autre : un fondu bref (opacité seule, pour ne pas gêner les éléments fixes). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="wb-page">{children}</div>;
}
