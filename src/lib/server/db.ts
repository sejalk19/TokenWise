import "server-only";
import { createClient } from "@supabase/supabase-js";
import { hasSupabase, serverEnv } from "@/lib/server/env";

export const supabase = hasSupabase
  ? createClient(serverEnv.SUPABASE_URL!, serverEnv.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } })
  : null;

export function newPublicId() {
  return `${crypto.randomUUID()}${crypto.randomUUID().replaceAll("-", "")}`;
}

export async function insertReport(workload: unknown, result: unknown) {
  if (!supabase) return null;
  const publicId = newPublicId();
  const { error } = await supabase.from("reports").insert({ public_id: publicId, workload, result });
  if (error) throw new Error("Report storage is unavailable.");
  return publicId;
}

export async function findReport(publicId: string) {
  if (!supabase) return null;
  const { data, error } = await supabase.from("reports").select("public_id, workload, result, created_at").eq("public_id", publicId).maybeSingle();
  if (error) throw new Error("Report storage is unavailable.");
  return data;
}
