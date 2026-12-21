import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Miniatures de 32 px des photos de bibliothèque, pour l'aperçu flouté d'un site réservé aux abonnés.
  images: { remotePatterns: [{ protocol: "https", hostname: "images.pexels.com", pathname: "/photos/**" }] },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
