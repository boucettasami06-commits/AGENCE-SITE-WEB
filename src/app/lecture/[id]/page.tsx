import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Prompter } from "@/components/studio/Prompter";
import { getRepo } from "@/lib/session";
import { scriptsAccess, scriptText, studioAdmin } from "@/lib/studio/db";
import { placeVars } from "@/lib/studio/text";

export const metadata: Metadata = { title: "Lecture du script", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Lecture du prospecteur. Un abonné reçoit le texte filtré par la base ; un administrateur peut aussi lire un script non publié. */
export default async function ReadPage({ params, searchParams }: PageProps<"/lecture/[id]">) {
  const [{ id }, q, { session, repo }] = await Promise.all([params, searchParams, getRepo()]);
  if (q.studio === "1") {
    const admin = await studioAdmin();
    const s = admin && (await admin.get("studio_scripts", id));
    if (!s) notFound();
    const vars = placeVars(s.place_id ? await admin.get("studio_places", s.place_id) : null);
    const lines = s.lines.filter((l) => l.who === "p").map((l) => l.text);
    if (!lines.length) redirect(`/app/admin/studio/scripts/${id}?vue=repliques`);
    return <Prompter title={s.title} lines={lines} vars={vars} caller="Sami" back={`/app/admin/studio/scripts/${id}`} />;
  }
  if ((await scriptsAccess()) !== "ouvert") redirect("/app/scripts");
  const t = await scriptText(id);
  if (!t || !t.lines.length) notFound();
  const team = await repo.getTeam().catch(() => null);
  return <Prompter title={t.title} lines={t.lines} vars={t.vars} caller={team?.members.find((m) => m.userId === session.ownerId)?.name ?? ""} back="/app/scripts" />;
}
