import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { GalaxyBackdrop } from "@/components/landing/GalaxyBackdrop";
import { Logo } from "@/components/ui/Logo";
import { publicPlans } from "@/lib/billing/server";
import { priceLabel } from "@/lib/billing/plans";
import { referralPublic } from "@/lib/referral/server";
import { bonusText, REFERRAL_COOKIE, validCode } from "@/lib/referral/view";

export const metadata: Metadata = { title: "Tu es invité sur Websolt", description: "Un cadeau de bienvenue t'attend à ton premier abonnement Websolt.", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Page vue après l'ouverture d'un lien de parrainage : le cadeau de bienvenue, offre par offre, avant l'inscription. */
export default async function InvitationPage() {
  const code = (await cookies()).get(REFERRAL_COOKIE)?.value;
  const info = validCode(code) ? await referralPublic(code) : null;
  if (!info?.valid || !info.enabled) redirect("/demarrer");
  const plans = (await publicPlans()).filter((p) => p.priceCents > 0 && info.gifts[p.id]);
  return (
    <div className="dv-cosmos mg-page">
      <GalaxyBackdrop fixed dim className="z-[-1]" />
      <header className="mg-top">
        <Logo light />
        <nav className="flex items-center gap-2">
          <Link href="/offres" className="mg-btn mg-btn-ghost mg-hide-s">Offres</Link>
          <Link href="/connexion" className="mg-btn mg-btn-ghost">Connexion</Link>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 pb-20 sm:px-8" data-invitation>
        <section className="mx-auto max-w-2xl pt-10 pb-8 text-center sm:pt-16">
          <p className="mg-eyebrow"><span aria-hidden /> Invitation</p>
          <h1 className="text-[clamp(2rem,5.2vw,3.2rem)] leading-[1.05] font-bold tracking-[-0.035em] text-balance text-white">Un ami t&apos;invite sur Websolt.</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-white/72">
            Websolt trouve des commerces sans site internet, leur crée une démo de site et t&apos;aide à les suivre jusqu&apos;à la vente. Crée ton compte : ton cadeau de bienvenue est ajouté à ton premier abonnement payé.
          </p>
        </section>
        <section className="grid gap-4 sm:grid-cols-3" aria-label="Cadeau de bienvenue selon l'offre">
          {plans.map((p) => (
            <article key={p.id} className="rounded-3xl bg-white/[0.06] p-6 text-white ring-1 ring-white/15 backdrop-blur" data-cadeau={p.id}>
              <h2 className="text-lg font-semibold">{p.name}</h2>
              <p className="text-sm text-white/60">{priceLabel(p.priceCents, p.currency)} par mois</p>
              <p className="mt-4 text-xs font-semibold tracking-wide text-[#9db8ff] uppercase">Ton cadeau de bienvenue</p>
              <p className="mt-1 text-base leading-snug font-semibold">{bonusText(info.gifts[p.id])}</p>
            </article>
          ))}
        </section>
        <p className="mx-auto mt-6 max-w-2xl text-center text-sm leading-relaxed text-white/60">
          Les bonus s&apos;ajoutent à ton solde mensuel, sans le remplacer. Ils sont valables {info.bonus_validity_months} mois et ne sont ni remboursables ni convertibles en argent.
          Le cadeau est crédité une seule fois, après la confirmation de ton premier paiement.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/demarrer" className="mg-btn mg-btn-main" data-invitation-demarrer>Créer mon compte</Link>
          <Link href="/offres" className="mg-btn mg-btn-ghost">Voir les offres</Link>
        </div>
      </main>
    </div>
  );
}
