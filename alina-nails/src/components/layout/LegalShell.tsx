import { site } from "@content/site";

const pages = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/confidentialite", label: "Confidentialité" },
  { href: "/cookies", label: "Cookies" },
];

/** Gabarit commun des pages légales : titre, navigation entre les pages, contenu. */
export default function LegalShell({
  eyebrow = "Informations légales",
  title,
  italic,
  current,
  children,
}: {
  eyebrow?: string;
  title: string;
  italic: string;
  current: string;
  children: React.ReactNode;
}) {
  return (
    <article className="shell pb-32 pt-40 md:pt-52">
      <div className="grid gap-16 md:grid-cols-12 md:gap-x-6">
        <header className="md:col-span-5">
          <div className="md:sticky md:top-32">
            <p data-reveal className="eyebrow text-rose-ink">{eyebrow}</p>
            <h1 data-split className="font-display text-giant mt-6">
              {title} <em className="block text-rose-ink">{italic}</em>
            </h1>
            <nav aria-label="Pages légales" className="mt-10">
              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {pages.map((p) => (
                  <li key={p.href}>
                    {p.href === current ? (
                      <span aria-current="page" className="text-ink">{p.label}</span>
                    ) : (
                      <a href={p.href} className="link-underline text-ink-soft hover:text-ink">{p.label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- <a> volontaire : MotionProvider intercepte le clic pour jouer le rideau de transition */}
            <a href="/" className="link-underline mt-8 inline-block text-sm">← Retour à l&apos;accueil</a>
            <p className="mt-8 text-xs text-ink-soft">Dernière mise à jour : {site.legal.updated}</p>
          </div>
        </header>

        <div className="legal-prose space-y-14 md:col-span-6 md:col-start-7">{children}</div>
      </div>
    </article>
  );
}
