export default function NotFound() {
  return (
    <section className="shell flex min-h-[80svh] flex-col justify-center pt-32">
      <p className="eyebrow text-rose-ink">Erreur 404</p>
      <h1 className="font-display text-giant mt-6">
        Page <em className="text-rose-ink">introuvable</em>
      </h1>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- <a> volontaire : MotionProvider intercepte le clic pour jouer le rideau de transition */}
      <a href="/" className="link-underline mt-10 inline-block w-fit">← Retour à l&apos;accueil</a>
    </section>
  );
}
