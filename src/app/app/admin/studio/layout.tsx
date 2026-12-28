import { notFound } from "next/navigation";
import { StudioTabs } from "@/components/studio/StudioTabs";
import { studioAdmin } from "@/lib/studio/db";

/** Studio de tournage : réservé aux administrateurs. Chaque page et chaque action refont le contrôle, la base aussi. */
export default async function StudioLayout({ children }: LayoutProps<"/app/admin/studio">) {
  const db = await studioAdmin();
  if (!db) notFound();
  // Tables absentes : la migration 0042 n'a pas encore été appliquée. On le dit, au lieu d'afficher une erreur.
  if (await db.libraryOpen().then(() => false, () => true))
    return <div className="px-4 py-6 sm:px-8 sm:py-8"><h1 className="font-display text-3xl text-encre">Studio de tournage</h1><p className="mt-4 max-w-xl rounded-2xl border border-encre/10 bg-white p-5 text-encre/85">La base n&apos;est pas encore prête. Appliquez la migration 0042 (studio et scripts), puis rechargez cette page.</p></div>;
  return <div className="px-4 py-6 sm:px-8 sm:py-8"><StudioTabs />{children}</div>;
}
