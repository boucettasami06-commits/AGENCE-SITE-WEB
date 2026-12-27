import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Miniatures de 32 px des photos de bibliothèque, pour l'aperçu flouté d'un site réservé aux abonnés.
  images: { remotePatterns: [{ protocol: "https", hostname: "images.pexels.com", pathname: "/photos/**" }] },
  // Feuilles de style des univers graphiques : l'adresse porte une empreinte (?v=…), le fichier peut rester en cache.
  async headers() {
    return [{ source: "/univers/:fichier", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
