"use server";

import { revalidatePath } from "next/cache";
import { userError } from "@/lib/errors";
import { getRepo } from "@/lib/session";
import type { SiteLegal } from "@/lib/types";

const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** Marque comme lues les demandes reçues par le site d'un client. */
export async function markRequestsSeen(prospectId: string) {
  const { repo } = await getRepo();
  await repo.markSiteRequestsSeen(String(prospectId));
}

export async function deleteSiteRequest(id: string, prospectId: string) {
  const { repo } = await getRepo();
  await repo.deleteSiteRequest(String(id));
  revalidatePath(`/app/prospects/${prospectId}`);
}

/** Mentions légales du site d'un client : raison sociale, responsable de la publication, SIRET. */
export async function saveSiteLegal(prospectId: string, input: SiteLegal): Promise<SiteLegal> {
  const { repo } = await getRepo();
  if (!(await repo.getProspect(String(prospectId)))) throw userError("Fiche introuvable.");
  const siret = text(input?.siret, 20).replace(/[^0-9]/g, "");
  if (siret && siret.length !== 14) throw userError("Un numéro SIRET compte 14 chiffres.");
  const data: SiteLegal = { company: text(input?.company, 160), director: text(input?.director, 120), siret };
  await repo.saveSiteLegal(String(prospectId), data);
  revalidatePath(`/app/prospects/${prospectId}`);
  return data;
}
