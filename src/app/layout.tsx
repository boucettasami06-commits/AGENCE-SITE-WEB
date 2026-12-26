import { SelecteurVariantes } from "@/components/galactic/SelecteurVariantes";
import { appUrl } from "@/lib/site-url";
import type { Metadata } from "next";
import { Archivo, Bodoni_Moda, Bricolage_Grotesque, DM_Serif_Display, Fraunces, Geist, Instrument_Serif, Inter, Playfair_Display, Plus_Jakarta_Sans, Space_Grotesk, Syne, Unbounded } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import "./galactic.css";

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
});

const sans = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const grotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const ui = Geist({ variable: "--font-ui", subsets: ["latin"] });

// Polices réservées aux sites générés : chargées seulement quand un site les utilise.
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], style: ["normal", "italic"], preload: false });
const syne = Syne({ variable: "--font-syne", subsets: ["latin"], preload: false });
// Polices de titre des sites générés : chargées seulement par les sites qui s'en servent.
const bodoni = Bodoni_Moda({ variable: "--font-bodoni", subsets: ["latin"], style: ["normal", "italic"], preload: false });
const dmSerif = DM_Serif_Display({ variable: "--font-dmserif", subsets: ["latin"], weight: "400", style: ["normal", "italic"], preload: false });
const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["normal", "italic"], preload: false });
const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin"], preload: false });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], preload: false });
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"], preload: false });

// Titres et chiffres de la variante Galactic : Archivo élargi, fichier hébergé avec l'application.
const galactic = localFont({ src: "./fonts/archivo.woff2", variable: "--font-galactic", weight: "100 900", declarations: [{ prop: "font-stretch", value: "62% 125%" }] });

const DESCRIPTION =
  "Websolt est l'outil des indépendants et des agences web pour créer des sites internet et les vendre : trouvez les commerces sans site, générez leur site vitrine en quelques minutes, partagez la démo, puis envoyez le devis et la facture.";

export const metadata: Metadata = {
  // Adresse officielle du site : toutes les adresses des balises (canonique, partage) en découlent.
  metadataBase: new URL(appUrl()),
  applicationName: "Websolt",
  title: {
    default: "Websolt – Créez des sites internet à vendre",
    template: "%s · Websolt",
  },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Websolt",
    locale: "fr_FR",
    title: "Websolt – Créez des sites internet à vendre",
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: "Websolt – Créez des sites internet à vendre", description: DESCRIPTION },
  // Validation Google Search Console par balise (code public, fourni par Google).
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${display.variable} ${sans.variable} ${grotesk.variable} ${jakarta.variable} ${ui.variable} ${playfair.variable} ${syne.variable} ${bodoni.variable} ${dmSerif.variable} ${instrument.variable} ${unbounded.variable} ${bricolage.variable} ${archivo.variable} ${galactic.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ivoire text-encre">
        {children}
        {/* Comparaison des variantes : jamais en production, donc jamais vu par les clients. */}
        {process.env.VERCEL_ENV !== "production" && <SelecteurVariantes />}
      </body>
    </html>
  );
}
