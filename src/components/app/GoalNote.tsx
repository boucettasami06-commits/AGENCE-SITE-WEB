const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

/** La phrase qui accompagne le montant encaissé : ce qu'il reste à faire, et le rythme. */
export function GoalNote({ cash, goal, avg, expected, m }: { cash: number; goal: number; avg: number; expected: number; m: (n: number) => string }) {
  if (cash >= goal) return <>Objectif atteint ce mois-ci.</>;
  const sites = Math.ceil((goal - cash) / avg);
  return (
    <>
      {pct(cash, goal)} % de l&apos;objectif · encore {m(goal - cash)}, soit {sites} {sites > 1 ? "sites" : "site"} à {m(avg)}.
      {cash > 0 && (cash >= expected ? " Vous êtes en avance sur le rythme du mois." : ` Au rythme du mois, vous devriez être à ${m(expected)}.`)}
    </>
  );
}
