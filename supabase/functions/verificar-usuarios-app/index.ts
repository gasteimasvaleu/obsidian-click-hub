import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { phoneKey } from "./key.ts";
import { findNames } from "./name.ts";
import { buildDetails, type DetailSubscriber, type DetailUser } from "./detail.ts";

const headers = { ...corsHeaders, "Access-Control-Allow-Headers": `${corsHeaders["Access-Control-Allow-Headers"]}, x-lookup-secret`, "Content-Type": "application/json" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });

const Body = z.object({
  phones: z.array(z.string().max(30)).min(1).max(500).optional(),
  names: z.array(z.string().min(1).max(255)).min(1).max(500).optional(),
  detail: z.boolean().optional().default(false),
}).refine((body) => body.phones !== undefined || body.names !== undefined, { message: "phones or names is required" });

function safeEqual(a: string, b: string): boolean {
  const ea = new TextEncoder().encode(a), eb = new TextEncoder().encode(b);
  let diff = ea.length ^ eb.length;
  for (let i = 0; i < Math.max(ea.length, eb.length); i++) diff |= (ea[i] ?? 0) ^ (eb[i] ?? 0);
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);

  const expected = Deno.env.get("APP_LOOKUP_SECRET") ?? "";
  const given = req.headers.get("x-lookup-secret") ?? "";
  if (!expected || !safeEqual(given, expected)) return json({ error: "unauthorized" }, 401);

  let raw: unknown;
  try { raw = await req.json(); } catch { return json({ error: "invalid json" }, 400); }
  const parsed = Body.safeParse(raw);
  if (!parsed.success) return json({ error: "invalid input" }, 400);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json({ error: "lookup failed" }, 500);
  const admin = createClient(url, serviceKey);
  const phones = parsed.data.phones ?? [];
  const names = parsed.data.names ?? [];
  const detail = parsed.data.detail;
  const keys = new Set<string>();
  const subscribers: DetailSubscriber[] = [];
  const pageSize = 1000;
  for (let from = 0; phones.length > 0 || detail; from += pageSize) {
    const select = detail ? "user_id, phone, subscription_status, subscription_expires_at" : "phone";
    const query = admin.from("subscribers").select(select);
    const { data, error } = detail
      ? await query.range(from, from + pageSize - 1)
      : await query.not("phone", "is", null).neq("phone", "").range(from, from + pageSize - 1);
    if (error) { console.error("lookup failed", error.code); return json({ error: "lookup failed" }, 500); }
    for (const r of data ?? []) {
      const k = phoneKey(r.phone as string);
      if (k) keys.add(k);
      if (detail) subscribers.push(r as DetailSubscriber);
    }
    if (!data || data.length < pageSize) break;
  }

  const userNames: string[] = [];
  const users: DetailUser[] = [];
  if (names.length > 0 || detail) {
    const usersById = new Map<string, DetailUser>();
    for (let page = 1; ; page++) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: pageSize });
      if (error) return json({ error: "lookup failed" }, 500);
      for (const user of data.users) {
        const ownNames: string[] = [];
        for (const value of [user.user_metadata?.full_name, user.user_metadata?.name]) {
          if (typeof value === "string" && value.trim()) {
            userNames.push(value);
            ownNames.push(value);
          }
        }
        const summary = { id: user.id, created_at: user.created_at, names: ownNames };
        users.push(summary);
        usersById.set(user.id, summary);
      }
      if (data.users.length < pageSize) break;
    }
    for (let from = 0; names.length > 0; from += pageSize) {
      const { data, error } = await admin.from("profiles").select("id, full_name").order("id").range(from, from + pageSize - 1);
      if (error) return json({ error: "lookup failed" }, 500);
      for (const profile of data ?? []) {
        const user = usersById.get(profile.id);
        if (user && typeof profile.full_name === "string" && profile.full_name.trim()) {
          userNames.push(profile.full_name);
          user.names.push(profile.full_name);
        }
      }
      if (!data || data.length < pageSize) break;
    }
  }
  const encontrados = phones.filter((p) => { const k = phoneKey(p); return k !== null && keys.has(k); });
  const nomesEncontrados = findNames(names, userNames);
  if (!detail) return json({ encontrados, nomesEncontrados });

  const adminIds = new Set<string>();
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await admin.from("user_roles").select("user_id").eq("role", "admin").range(from, from + pageSize - 1);
    if (error) { console.error("lookup failed", error.code); return json({ error: "lookup failed" }, 500); }
    for (const row of data ?? []) adminIds.add(row.user_id);
    if (!data || data.length < pageSize) break;
  }

  const lessonIdsByUser = new Map<string, Set<string>>();
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await admin.from("free_lesson_views").select("user_id, lesson_id").range(from, from + pageSize - 1);
    if (error) { console.error("lookup failed", error.code); return json({ error: "lookup failed" }, 500); }
    for (const row of data ?? []) {
      if (typeof row.user_id !== "string" || typeof row.lesson_id !== "string") continue;
      const lessonIds = lessonIdsByUser.get(row.user_id) ?? new Set<string>();
      lessonIds.add(row.lesson_id);
      lessonIdsByUser.set(row.user_id, lessonIds);
    }
    if (!data || data.length < pageSize) break;
  }
  const lessonCounts = new Map([...lessonIdsByUser].map(([userId, lessonIds]) => [userId, lessonIds.size]));
  const details = buildDetails({ phones: encontrados, names: nomesEncontrados, users, subscribers, lessonCounts, adminIds });
  return json({ encontrados, nomesEncontrados, details });
});
