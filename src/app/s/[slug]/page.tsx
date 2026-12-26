import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoBanner } from "@/components/site/DemoBanner";
import { DesignedFrame } from "@/components/site/DesignedFrame";
import { LegalStrip } from "@/components/site/LegalStrip";
import { SiteLiveProvider, ViewBeacon } from "@/components/site/SiteLive";
import { SiteStage } from "@/components/site/SiteStage";
import { siteLook } from "@/lib/sites/style";
import { SiteRenderer } from "@/components/templates";
import { getPublishedSite } from "@/lib/session";
import { siteBase } from "@/lib/site-base";
import { appUrl } from "@/lib/site-url";
import type { PublishedSite } from "@/lib/types";

const urlOf = (site: PublishedSite) => (site.domain ? `https://${site.domain}` : `${appUrl()}/s/${site.slug}`);

export async function generateMetadata({ params }: PageProps<"/s/[slug]">): Promise<Metadata> {
  const site = await getPublishedSite((await params).slug);
  if (!site) return { title: "Démo introuvable", robots: { index: false } };
  const c = site.content;
  const title = `${c.businessName} — ${c.activity} à ${c.contact.city}`;
  const description = c.intro.slice(0, 160);
  // Démo non sollicitée : jamais indexée. Site d'un client mis en ligne : ouvert aux moteurs de recherche.
  if (!site.live) return { title: { absolute: title }, description, robots: { index: false, follow: false } };
  const url = urlOf(site);
  const image = c.photos.hero.startsWith("http") ? c.photos.hero : `${url.replace(/\/s\/.*$/, "")}${c.photos.hero}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: { type: "website", locale: "fr_FR", url, title, description, siteName: c.businessName, images: [{ url: image }] },
  };
}

const DAYS: Record<string, string> = { lundi: "Mo", mardi: "Tu", mercredi: "We", jeudi: "Th", vendredi: "Fr", samedi: "Sa", dimanche: "Su" };
const TYPES = { restaurant: "Restaurant", coiffure: "HairSalon", artisan: "HomeAndConstructionBusiness" } as const;

/** Données d'entreprise locale lues par les moteurs de recherche. */
function businessData(site: PublishedSite) {
  const c = site.content;
  const hours = c.hoursConfirmed
    ? c.hours.flatMap((h) => {
        const d = DAYS[h.day.toLowerCase()];
        return d && !h.closed ? h.slots.filter((s) => s.from && s.to).map((s) => `${d} ${s.from}-${s.to}`) : [];
      })
    : [];
  return {
    "@context": "https://schema.org",
    "@type": TYPES[site.template],
    name: c.businessName,
    description: c.intro.slice(0, 300),
    url: urlOf(site),
    ...(c.contact.phone && { telephone: c.contact.phone }),
    ...(c.contact.email && { email: c.contact.email }),
    address: {
      "@type": "PostalAddress",
      streetAddress: c.contact.address,
      postalCode: c.contact.postalCode,
      addressLocality: c.contact.city,
    },
    ...(hours.length && { openingHours: hours }),
  };
}

export default async function PublicSite({ params }: PageProps<"/s/[slug]">) {
  const site = await getPublishedSite((await params).slug);
  if (!site) notFound();
  // Site en ligne d'un vrai commerce : formulaire réel et pages légales. Une démonstration n'envoie rien.
  const real = site.live && !site.content.fictitious;
  const base = real ? await siteBase(site) : "";
  if (site.content.html) {
    // Site conçu par l'IA : il occupe tout l'écran, sous le bandeau de démonstration.
    return (
      <div className="flex h-dvh flex-col">
        {!site.live && <DemoBanner text={`Proposition de site pour ${site.content.businessName} — aperçu de démonstration`} />}
        <DesignedFrame html={site.content.html} title={site.content.businessName} className="min-h-0 flex-1" />
        {real && <LegalStrip base={base} name={site.content.businessName} />}
        <ViewBeacon slug={site.slug} />
      </div>
    );
  }
  const look = siteLook(site.template, site.content);
  const body = site.content.model ? (
    // Site issu d'un modèle de la galerie : il a sa propre ouverture.
    <SiteRenderer template={site.template} content={site.content} />
  ) : (
    <SiteStage
      name={site.content.businessName}
      kicker={`${site.content.activity} · ${site.content.contact.city}`}
      accent={look.vars["--accent"] ?? "#c98a4b"}
      motion={look.motion}
      seed={site.content.style?.seed ?? 0}
    >
      <SiteRenderer template={site.template} content={site.content} />
    </SiteStage>
  );
  return (
    <>
      {site.live ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessData(site)).replace(/</g, "\\u003c") }} />
      ) : (
        <DemoBanner text={`Proposition de site pour ${site.content.businessName} — aperçu de démonstration`} />
      )}
      {real ? <SiteLiveProvider slug={site.slug}>{body}</SiteLiveProvider> : body}
      {real && <LegalStrip base={base} name={site.content.businessName} />}
      <ViewBeacon slug={site.slug} />
    </>
  );
}
