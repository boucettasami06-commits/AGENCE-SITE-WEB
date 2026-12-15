import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "archive/**",
    // Site Alina Nails : projet autonome, outillage propre.
    "alina-nails/**",
  ]),
  {
    rules: {
      // Les sites générés affichent des photos choisies librement (URL externes) : <img> volontaire.
      "@next/next/no-img-element": "off",
    },
  },
]);

export default eslintConfig;
