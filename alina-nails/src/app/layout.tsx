import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { site } from "@content/site";
import { salonJsonLd } from "@/lib/schema";
import MotionProvider from "@/components/motion/MotionProvider";
import Cursor from "@/components/motion/Cursor";
import Header from "@/components/layout/Header";
import MobileBook from "@/components/layout/MobileBook";
import Footer from "@/components/layout/Footer";
import Monogram from "@/components/ui/Monogram";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.seo.title, template: `%s — ${site.brand.name}` },
  description: site.seo.description,
  keywords: [...site.seo.keywords],
  applicationName: site.brand.name,
  authors: [{ name: site.brand.name }],
  alternates: { canonical: "/", languages: { "fr-CH": "/" } },
  openGraph: {
    type: "website",
    locale: "fr_CH",
    url: "/",
    siteName: site.brand.name,
    title: site.seo.title,
    description: site.seo.description,
  },
  twitter: { card: "summary_large_image", title: site.seo.title, description: site.seo.description },
  robots: { index: true, follow: true },
  formatDetection: { telephone: true, address: true },
};

export const viewport: Viewport = {
  themeColor: "#F7F2EC",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/** Le preloader ne se joue qu'une fois par session ; « curtain-in » : arrivée depuis une autre page du site. */
const seenScript = `try{var d=document.documentElement,s=sessionStorage;if(s.getItem('an-seen'))d.classList.add('seen');else s.setItem('an-seen','1');if(s.getItem('an-curtain')){s.removeItem('an-curtain');d.classList.add('curtain-in')}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr-CH" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: seenScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(salonJsonLd()).replace(/</g, "\\u003c") }}
        />
      </head>
      <body>
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-porcelain">
          Aller au contenu
        </a>

        {/* Preloader : monogramme tracé puis rideau (CSS pur, < 2 s) */}
        <div className="preloader" aria-hidden="true">
          <div className="preloader__panel preloader__panel--top" />
          <div className="preloader__panel preloader__panel--bottom" />
          <Monogram className="preloader__mark" strokeWidth={1.3} />
          <span className="preloader__count eyebrow text-rose-ink">Alina Nails · Lausanne</span>
        </div>

        <Header />
          <main id="contenu">{children}</main>
          <Footer />
        <MobileBook />

        <div id="page-curtain" className="page-curtain" aria-hidden="true">
          <div className="grid h-full place-items-center">
            <Monogram className="size-20 text-rose-ink/70" />
          </div>
        </div>
        <div className="grain" aria-hidden="true" />
        <Cursor />
        <MotionProvider />
      </body>
    </html>
  );
}
