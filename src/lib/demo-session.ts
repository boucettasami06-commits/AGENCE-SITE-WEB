import "server-only";
import { randomBytes } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { config } from "./config";

/** Ouvre une session de démo Supabase sur ce client (anonyme, sinon compte de démo créé par le serveur). */
export async function openDemoSession(db: SupabaseClient): Promise<boolean> {
  if (!(await db.auth.signInAnonymously()).error) return true;
  if (!config.demoAccountSecret) return false;
  const password = randomBytes(24).toString("base64url");
  const created = await db.rpc("create_demo_account", { p_secret: config.demoAccountSecret, p_password: password });
  if (created.error || typeof created.data !== "string") return false;
  return !(await db.auth.signInWithPassword({ email: created.data, password })).error;
}

export const cleanName = (v: unknown, max: number) =>
  String(v ?? "")
    .replace(/[\u0000-\u001f<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
