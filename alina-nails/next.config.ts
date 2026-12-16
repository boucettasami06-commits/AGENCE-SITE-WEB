import path from "node:path";
import type { NextConfig } from "next";

// Le projet vit dans un sous-dossier : on fixe sa racine pour ne rien reprendre du dépôt parent.
const racine = path.resolve(__dirname);

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 2560, 3840],
  },
  outputFileTracingRoot: racine,
  turbopack: {
    root: racine,
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
