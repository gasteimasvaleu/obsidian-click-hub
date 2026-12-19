import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { decideAccess, fetchProject, type ProjectResult, saveForUser, saveOrphan } from "../_shared/assinatura.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const HANDLED_EVENTS = ["INITIAL_PURCHASE", "RENEWAL", "PRODUCT_CHANGE", "UNCANCELLATION", "CANCELLATION", "EXPIRATION"];

function isAnonymousId(id: string): boolean {
  return id.startsWith("$RCAnonymousID:");
}

function isValidUUID(str: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
}

function resolveUserId(event: any): string | null {
  const appUserId = event.app_user_id;
  if (appUserId && !isAnonymousId(appUserId) && isValidUUID(appUserId)) {
    return appUserId;
  }
  const aliases: string[] = event.aliases ?? [];
  for (const alias of aliases) {
    if (!isAnonymousId(alias) && isValidUUID(alias)) {
      return alias;
    }
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const authHeader = req.headers.get("Authorization");
  const token = authHeader?.replace("Bearer ", "");
  const expectedSecret = Deno.env.get("REVENUECAT_WEBHOOK_SECRET");
  const expectedSecretAndroid = Deno.env.get("REVENUECAT_WEBHOOK_SECRET_ANDROID");

  if (!token || (token !== expectedSecret && token !== expectedSecretAndroid)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json();
    console.log("RevenueCat webhook received:", JSON.stringify(body));

    const event = body.event;
    if (!event) {
      return new Response(JSON.stringify({ error: "No event in payload" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const resolvedUserId = resolveUserId(event);
    console.log(`Processing: ${event.type} | store: ${event.store} | resolved: ${resolvedUserId} | product: ${event.product_id}`);

    if (!HANDLED_EVENTS.includes(event.type)) {
      console.log(`Unhandled event type: ${event.type}`);
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const iosKey = Deno.env.get("REVENUECAT_SECRET_API_KEY_IOS");
    const androidKey = Deno.env.get("REVENUECAT_SECRET_API_KEY_ANDROID");
    const [ownKey, otherKey] = event.store === "PLAY_STORE" ? [androidKey, iosKey] : [iosKey, androidKey];
    // An anonymous ID only exists in the project that sent the event.
    const none: ProjectResult = { ok: true, best: null };
    const [own, other] = await Promise.all([
      fetchProject(resolvedUserId ?? event.app_user_id, ownKey),
      resolvedUserId ? fetchProject(resolvedUserId, otherKey) : none,
    ]);

    const access = decideAccess(event, own, other, Date.now());
    if (access === "retry") {
      // Any status other than 200 makes RevenueCat deliver the event again.
      return new Response(JSON.stringify({ error: "RevenueCat unavailable, retry later" }), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const saved = resolvedUserId ? await saveForUser(supabase, resolvedUserId, access) : "no_user";
    if (saved === "no_user") await saveOrphan(supabase, access, event.id);
    console.log(`Result: ${saved} | ${access.status} until ${access.expiresAt} | ${access.source}`);

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("RevenueCat webhook error:", error);
    const message = (error as { message?: string })?.message ?? "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
