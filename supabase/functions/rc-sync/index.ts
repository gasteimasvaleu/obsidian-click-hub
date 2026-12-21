import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "jsr:@supabase/supabase-js@2/cors";
import { activeAccess, fetchProject, saveForUser } from "../_shared/assinatura.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const auth = req.headers.get("Authorization");
    if (!auth?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);
    const userClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: auth } },
    });
    const { data: claims, error } = await userClient.auth.getClaims(auth.replace("Bearer ", ""));
    if (error || !claims?.claims) return json({ error: "Unauthorized" }, 401);
    const userId = claims.claims.sub as string;

    const access = activeAccess(await Promise.all([
      fetchProject(userId, Deno.env.get("REVENUECAT_SECRET_API_KEY_IOS")),
      fetchProject(userId, Deno.env.get("REVENUECAT_SECRET_API_KEY_ANDROID")),
    ]));
    // Never removes access here: without a confirmed subscription the stored row stays as it is.
    if (!access) return json({ active: false });

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const saved = await saveForUser(admin, userId, access);
    return json(saved === "manual" ? { active: true, vip: true } : { active: true, expiresAt: access.expiresAt });
  } catch (e) {
    console.error("rc-sync error", e);
    return json({ error: "internal" }, 500);
  }
});
