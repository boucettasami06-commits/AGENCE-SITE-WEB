import type { Metadata } from "next";
import { CallDesk } from "@/components/app/CallDesk";
import { crmData } from "@/lib/crm-data";

export const metadata: Metadata = { title: "Appels" };

export default async function CallsPage({ searchParams }: PageProps<"/app/appels">) {
  const [{ mine, caller }, sp] = await Promise.all([crmData(), searchParams]);
  const id = typeof sp.p === "string" && mine.some((p) => p.id === sp.p) ? sp.p : null;
  return <CallDesk prospects={mine} caller={caller} initialId={id} />;
}
