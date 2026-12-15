import type { Metadata } from "next";
import { Archivo, Bodoni_Moda, Bricolage_Grotesque, DM_Serif_Display, Fraunces, Geist, Instrument_Serif, Inter, Playfair_Display, Plus_Jakarta_Sans, Space_Grotesk, Syne, Unbounded } from "next/font/google";
import "./globals.css";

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

export const metadata: Metadata = {
  title: {
    default: "Devanto — des démos de sites vitrines pour prospecter les commerces locaux",
    template: "%s · Devanto",
  },
  description:
    "Trouvez les commerces de votre ville sans site internet, créez leur site vitrine en quelques minutes et partagez une démo personnalisée avant la vente.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${display.variable} ${sans.variable} ${grotesk.variable} ${jakarta.variable} ${ui.variable} ${playfair.variable} ${syne.variable} ${bodoni.variable} ${dmSerif.variable} ${instrument.variable} ${unbounded.variable} ${bricolage.variable} ${archivo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ivoire text-encre">{children}</body>
    </html>
  );
}
