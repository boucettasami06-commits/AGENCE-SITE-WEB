import type { Metadata } from "next";
import { Explorer } from "@/components/app/Explorer";
import { realProviderEnabled } from "@/lib/config";
import { COUNTRY_NAMES, DEMO_CITIES } from "@/lib/demo-data";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Explorateur" };

export default async function ExplorerPage({ searchParams }: PageProps<"/app/explorer">) {
  const { session, repo } = await getRepo();
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const prospects = await repo.listProspects();
  const saved = Object.fromEntries(prospects.filter((p) => p.externalId).map((p) => [p.externalId!, p.id]));
  const realAvailable = realProviderEnabled() && !(session.demo && session.backend === "supabase");
  return (
    <Explorer
      initial={{
        // Ancien format : « ?q=France » désignait le pays.
        q: /^france$/i.test(one(sp.q).trim()) ? "" : one(sp.q).slice(0, 60),
        pays: one(sp.pays).slice(0, 40) || "France",
        autorun: /^france$/i.test(one(sp.q).trim()) || (Boolean(one(sp.pays)) && !one(sp.q)),
        metier: one(sp.metier) === "tous" ? "" : one(sp.metier).slice(0, 40),
        source: one(sp.source) === "google" && realAvailable ? "google" : "demo",
        filtre: one(sp.sansSite) === "1" ? "aucun" : (["aucun", "faible", "tous"].find((f) => f === one(sp.filtre)) as "aucun" | "faible" | "tous" | undefined) ?? "opportunites",
      }}
      saved={saved}
      realAvailable={realAvailable}
      countries={COUNTRY_NAMES}
      demoCities={DEMO_CITIES.map((c) => ({ name: c.name, cp: c.postalCodes[0] }))}
      tilesUrl={process.env.NEXT_PUBLIC_MAP_TILES_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png"}
    />
  );
}
