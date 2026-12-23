import type { Metadata } from "next";
import { Explorer } from "@/components/app/Explorer";
import { googlePhoneEnabled, realProviderEnabled } from "@/lib/config";
import { COUNTRY_NAMES, DEMO_CITIES } from "@/lib/demo-data";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Explorateur" };

export default async function ExplorerPage({ searchParams }: PageProps<"/app/explorer">) {
  const { session, repo } = await getRepo();
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const prospects = await repo.listProspects();
  const saved = Object.fromEntries(prospects.filter((p) => p.externalId).map((p) => [p.externalId!, p.id]));
  const realSource = realProviderEnabled() && !(session.demo && session.backend === "supabase") ? "google" : "osm";
  return (
    <Explorer
      initial={{
        // Ancien format : « ?q=France » désignait le pays.
        q: /^france$/i.test(one(sp.q).trim()) || one(sp.villes) ? "" : one(sp.q).slice(0, 60),
        pays: one(sp.pays).slice(0, 40) || "France",
        autorun: /^france$/i.test(one(sp.q).trim()) || (Boolean(one(sp.pays)) && !one(sp.q)),
        metier: one(sp.metier) === "tous" ? "" : one(sp.metier).slice(0, 40),
        // Commerces fictifs : seulement dans un espace de démonstration.
        source: one(sp.source) === "demo" && session.demo ? "demo" : realSource,
        // Plusieurs villes (« ?q=Lyon&villes=Nantes;Rennes ») : elles deviennent toutes des étiquettes.
        villes: one(sp.villes) ? [one(sp.q), ...one(sp.villes).split(";")].map((v) => v.trim().slice(0, 60)).filter(Boolean).slice(0, 10) : [],
        // Anciennes adresses : ?sansSite=1 et ?filtre= gardent leur sens avec les deux familles.
        cible: (["sans", "avec", "deux"].find((c) => c === one(sp.cible)) as "sans" | "avec" | "deux" | undefined) ?? (one(sp.filtre) === "faible" ? "avec" : one(sp.filtre) === "tous" || one(sp.filtre) === "opportunites" ? "deux" : "sans"),
      }}
      saved={saved}
      realSource={realSource}
      countries={COUNTRY_NAMES}
      googlePhone={googlePhoneEnabled() && !session.demo}
      demoAllowed={session.demo}
      demoCities={DEMO_CITIES.map((c) => ({ name: c.name, cp: c.postalCodes[0] }))}
    />
  );
}
