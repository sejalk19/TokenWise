import "server-only";
import { createHash } from "node:crypto";
import { supabase } from "@/lib/server/db";

const localHits = new Map<string, { count: number; reset: number }>();
const localBudget = new Map<string, number>();
const MAX_BODY = 16_000;

export async function allowRequest(request: Request, endpoint: string, max = 8, windowMs = 60_000) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",").map((part) => part.trim()).filter(Boolean);
  // Prefer platform-supplied client IP headers; when absent, use the trusted proxy's rightmost hop.
  const ip = request.headers.get("x-vercel-forwarded-for") ?? request.headers.get("x-real-ip") ?? forwarded?.at(-1) ?? "unknown";
  const key = createHash("sha256").update(ip).digest("hex");
  if (supabase) {
    const { data, error } = await supabase.rpc("consume_rate_limit", { p_key: key, p_endpoint: endpoint, p_max: max, p_window_seconds: Math.ceil(windowMs / 1000) });
    return !error && data === true;
  }
  const now = Date.now();
  const id = `${endpoint}:${key}`;
  const current = localHits.get(id);
  if (!current || current.reset < now) { localHits.set(id, { count: 1, reset: now + windowMs }); return true; }
  current.count += 1;
  return current.count <= max;
}

export async function allowGeminiSpend(maxDollars = 5) {
  const day = new Date().toISOString().slice(0, 10);
  if (supabase) {
    const { data, error } = await supabase.rpc("reserve_gemini_budget", { p_day: day, p_amount: 0.002, p_limit: maxDollars });
    return !error && data === true;
  }
  // Single-process fallback is for local development only. Production intake stays off without Supabase.
  if (process.env.NODE_ENV === "production") return false;
  const next = (localBudget.get(day) ?? 0) + 0.002;
  if (next > maxDollars) return false;
  localBudget.set(day, next);
  return true;
}

export async function readJson(request: Request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY) throw new Error("Request is too large.");
  const text = await request.text();
  if (text.length > MAX_BODY) throw new Error("Request is too large.");
  return JSON.parse(text) as unknown;
}
