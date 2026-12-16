import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@content/site";

export const alt = "Alina Nails — manucure russe à Lausanne";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const [regular, italic] = await Promise.all([
    readFile(join(process.cwd(), "assets/CormorantGaramond-Regular.ttf")),
    readFile(join(process.cwd(), "assets/CormorantGaramond-Italic.ttf")),
  ]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "70px 80px",
          background: "linear-gradient(140deg, #F7F2EC 0%, #EFDFD6 55%, #E2C6BA 100%)",
          color: "#141212",
          fontFamily: "Cormorant",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, color: "#7E5549", textTransform: "uppercase" }}>
          Prothésiste ongulaire · Lausanne
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 128, lineHeight: 0.9, letterSpacing: -4 }}>
          <span>L&apos;art de la</span>
          <span style={{ fontStyle: "italic", color: "#7E5549", paddingLeft: 120 }}>manucure russe</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34 }}>
          <span>
            {site.brand.name} — {site.brand.venue}
          </span>
          <span style={{ color: "#7E5549" }}>
            {site.rating.value.toFixed(1).replace(".", ",")} / 5 · {site.rating.count} avis
          </span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Cormorant", data: regular, style: "normal", weight: 400 },
        { name: "Cormorant", data: italic, style: "italic", weight: 400 },
      ],
    },
  );
}
