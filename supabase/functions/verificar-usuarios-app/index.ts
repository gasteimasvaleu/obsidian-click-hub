import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { phoneKey } from "./key.ts";

const headers = { ...corsHeaders, "Access-Control-Allow-Headers": `${corsHeaders["Access-Control-Allow-Headers"]}, x-lookup-secret`, "Content-Type": "application/json" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });

const Body = z.object({ phones: z.array(z.string().max(30)).min(1).max(500) });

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
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const keys = new Set<string>();
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await admin.from("subscribers").select("phone").not("phone", "is", null).neq("phone", "").range(from, from + pageSize - 1);
    if (error) { console.error("lookup failed", error.code); return json({ error: "lookup failed" }, 500); }
    for (const r of data ?? []) { const k = phoneKey(r.phone as string); if (k) keys.add(k); }
    if (!data || data.length < pageSize) break;
  }

  const encontrados = parsed.data.phones.filter((p) => { const k = phoneKey(p); return k !== null && keys.has(k); });
  console.log(`checked=${parsed.data.phones.length} found=${encontrados.length}`);
  return json({ encontrados });
});
