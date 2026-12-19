// Runs both functions end to end against a fake RevenueCat and a fake database.
// deno test --allow-env --allow-net --allow-read supabase/functions/_shared/assinatura_test.ts
// deno-lint-ignore-file no-explicit-any
import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

const USER = "11111111-1111-4111-8111-111111111111";
const DAY = 86_400_000;
const iso = (days: number) => new Date(Date.now() + days * DAY).toISOString();

Object.entries({
  SUPABASE_URL: "https://db.test", SUPABASE_SERVICE_ROLE_KEY: "service", SUPABASE_ANON_KEY: "anon",
  REVENUECAT_WEBHOOK_SECRET: "ios-hook", REVENUECAT_WEBHOOK_SECRET_ANDROID: "android-hook",
  REVENUECAT_SECRET_API_KEY_IOS: "ios-key", REVENUECAT_SECRET_API_KEY_ANDROID: "android-key",
}).forEach(([k, v]) => Deno.env.set(k, v));

let rc: Record<string, any>; // per API key: entitlement, null (none) or "down"
let rows: any[];
let users: any[];
let failWrites: boolean;
const reply = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });

function matches(row: any, q: URLSearchParams) {
  return [...q].every(([k, v]) => {
    if (["select", "on_conflict", "columns", "limit"].includes(k)) return true;
    if (v === "is.null") return row[k] == null;
    if (v.startsWith("eq.")) return String(row[k]) === v.slice(3);
    if (v.startsWith("in.(")) return v.slice(4, -1).split(",").map((s) => s.replaceAll('"', "")).includes(row[k]);
    throw new Error(`filter not faked: ${k}=${v}`);
  });
}

globalThis.fetch = async (input: any, init?: any) => {
  const req = new Request(input, init);
  const url = new URL(req.url);
  if (url.host === "api.revenuecat.com") {
    const e = rc[req.headers.get("Authorization")!.slice(7)];
    if (e === "down") return reply({}, 503);
    return reply({ subscriber: {
      entitlements: e ? { pro: { product_identifier: "p", expires_date: e.expires, grace_period_expires_date: e.grace ?? null } } : {},
      subscriptions: e ? { p: { store: e.store, store_transaction_id: "T" } } : {},
    } });
  }
  if (url.pathname === "/auth/v1/user") return reply({ id: USER, aud: "authenticated" });
  if (url.pathname.startsWith("/auth/v1/admin/users/")) {
    const u = users.find((u) => url.pathname.endsWith(u.id));
    return u ? reply(u) : reply({ code: "user_not_found", msg: "User not found" }, 404);
  }
  if (url.pathname === "/rest/v1/profiles") return reply([{ email: "a@b.com", full_name: "Ana" }]);
  if (url.pathname === "/rest/v1/subscribers") {
    const found = rows.filter((r) => matches(r, url.searchParams));
    if (req.method === "GET") return reply(found);
    if (failWrites) return reply({ code: "57014", message: "db down" }, 500);
    const body = await req.json();
    if (req.method === "PATCH") found.forEach((r) => Object.assign(r, body));
    else {
      const same = rows.find((r) => r.email === body.email);
      if (same && !url.searchParams.has("on_conflict")) return reply({ code: "23505", message: "duplicate email" }, 409);
      same ? Object.assign(same, body) : rows.push({ id: `row${rows.length}`, user_id: null, ...body });
    }
    return new Response(null, { status: 204 });
  }
  throw new Error(`not faked: ${req.method} ${req.url}`);
};

async function load(path: string) {
  let handler: any;
  (Deno as any).serve = (h: any) => { handler = h; };
  await import(path);
  return handler as (r: Request) => Promise<Response>;
}
const webhook = await load("../revenuecat-webhook/index.ts");
const sync = await load("../rc-sync/index.ts");

async function send(type: string, o: any = {}) {
  const r = await webhook(new Request("https://f.test", {
    method: "POST", headers: { Authorization: `Bearer ${o.secret ?? "android-hook"}` },
    body: JSON.stringify({ event: {
      id: "ev1", type, store: o.store ?? "PLAY_STORE", app_user_id: o.user ?? USER, aliases: [], product_id: "p",
      original_transaction_id: "GPA.1", expiration_at_ms: Date.parse(o.expires ?? iso(20)),
    } }),
  }));
  await r.body?.cancel();
  return r.status;
}
async function callSync() {
  const b64 = (v: unknown) => btoa(JSON.stringify(v)).replaceAll("=", "").replaceAll("+", "-").replaceAll("/", "_");
  const jwt = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: USER, exp: Math.floor(Date.now() / 1000) + 3600 })}.c2ln`;
  return await (await sync(new Request("https://f.test", { method: "POST", headers: { Authorization: `Bearer ${jwt}` }, body: "{}" }))).json();
}

const base = { id: "row0", user_id: USER, email: "a@b.com", subscription_status: "active", product_source: "revenuecat", transaction_id: null };
const test = (name: string, fn: () => Promise<void>) =>
  Deno.test({ name, sanitizeResources: false, sanitizeOps: false, fn: async () => {
    rc = { "ios-key": null, "android-key": null };
    rows = [{ ...base, subscription_expires_at: iso(20) }];
    users = [{ id: USER, email: "a@b.com" }];
    failWrites = false;
    await fn();
  } });

test("senha errada é recusada", async () => {
  assertEquals(await send("RENEWAL", { secret: "errada" }), 401);
});
test("cancelar mantém o acesso até o fim do período pago", async () => {
  const expires = iso(20);
  rc["android-key"] = { expires, store: "play_store" };
  assertEquals(await send("CANCELLATION", { expires }), 200);
  assertEquals([rows[0].subscription_status, rows[0].subscription_expires_at], ["active", expires]);
});
test("cancelamento com reembolso tira o acesso", async () => {
  assertEquals(await send("CANCELLATION"), 200);
  assertEquals(rows[0].subscription_status, "expired");
});
test("grava a loja de origem", async () => {
  rc["android-key"] = { expires: iso(30), store: "play_store" };
  await send("INITIAL_PURCHASE");
  assertEquals(rows[0].product_source, "revenuecat_play_store");
  rc = { "ios-key": { expires: iso(30), store: "app_store" }, "android-key": null };
  await send("INITIAL_PURCHASE", { store: "APP_STORE", secret: "ios-hook" });
  assertEquals(rows[0].product_source, "revenuecat_app_store");
});
test("fim no Google não derruba a assinatura da Apple", async () => {
  const expires = iso(15);
  rc["ios-key"] = { expires, store: "app_store" };
  assertEquals(await send("EXPIRATION", { expires: iso(-0.1) }), 200);
  assertEquals([rows[0].subscription_status, rows[0].subscription_expires_at, rows[0].product_source], ["active", expires, "revenuecat_app_store"]);
});
test("fim na Apple não derruba a assinatura do Google", async () => {
  rc["android-key"] = { expires: iso(15), store: "play_store" };
  await send("EXPIRATION", { store: "APP_STORE", secret: "ios-hook", expires: iso(-0.1) });
  assertEquals([rows[0].subscription_status, rows[0].product_source], ["active", "revenuecat_play_store"]);
});
test("fim sem outra assinatura tira o acesso", async () => {
  assertEquals(await send("EXPIRATION", { expires: iso(-0.1) }), 200);
  assertEquals(rows[0].subscription_status, "expired");
});
test("aviso de fim atrasado não apaga uma renovação", async () => {
  rc["android-key"] = { expires: iso(30), store: "play_store" };
  await send("EXPIRATION", { expires: iso(-0.1) });
  assertEquals(rows[0].subscription_status, "active");
});
test("falha ao gravar devolve erro para o RevenueCat reenviar", async () => {
  rc["android-key"] = { expires: iso(30), store: "play_store" };
  failWrites = true;
  assertEquals(await send("RENEWAL"), 500);
  rows = [];
  assertEquals(await send("INITIAL_PURCHASE"), 500);
});
test("RevenueCat fora do ar: libera quem comprou", async () => {
  rc = { "ios-key": "down", "android-key": "down" };
  rows[0].subscription_status = "pending";
  assertEquals(await send("INITIAL_PURCHASE"), 200);
  assertEquals(rows[0].subscription_status, "active");
});
test("RevenueCat fora do ar: não tira acesso, pede reenvio", async () => {
  rc["ios-key"] = "down";
  assertEquals(await send("EXPIRATION", { expires: iso(-0.1) }), 503);
  assertEquals(rows[0].subscription_status, "active");
});
test("tolerância de cobrança da loja mantém o acesso", async () => {
  const grace = iso(3);
  rc["android-key"] = { expires: iso(-1), grace, store: "play_store" };
  await send("CANCELLATION");
  assertEquals([rows[0].subscription_status, rows[0].subscription_expires_at], ["active", grace]);
});
test("VIP e conta criada pelo admin não são alterados enquanto valem", async () => {
  for (const product_source of ["vip", "admin"]) {
    rows = [{ ...base, product_source, subscription_expires_at: null }];
    assertEquals(await send("EXPIRATION", { expires: iso(-0.1) }), 200);
    assertEquals([rows[0].subscription_status, rows[0].product_source], ["active", product_source]);
  }
});
test("VIP vencido que assina é liberado", async () => {
  rows = [{ ...base, product_source: "vip", subscription_status: "expired", subscription_expires_at: iso(-5) }];
  rc["android-key"] = { expires: iso(30), store: "play_store" };
  await send("INITIAL_PURCHASE");
  assertEquals(rows[0].subscription_status, "active");
});
test("conta nova e cadastro antigo com o mesmo e-mail", async () => {
  rc["android-key"] = { expires: iso(30), store: "play_store" };
  rows = [];
  assertEquals(await send("INITIAL_PURCHASE"), 200);
  assertEquals([rows.length, rows[0].user_id, rows[0].email, rows[0].full_name], [1, USER, "a@b.com", "Ana"]);
  rows = [{ ...base, user_id: null, subscription_status: "pending" }];
  assertEquals(await send("INITIAL_PURCHASE"), 200);
  assertEquals([rows.length, rows[0].user_id, rows[0].subscription_status], [1, USER, "active"]);
});
test("compra anônima ou de conta apagada fica guardada sem dono, uma vez só", async () => {
  rows = []; users = [];
  rc["android-key"] = { expires: iso(30), store: "play_store" };
  for (const user of ["$RCAnonymousID:abc", "$RCAnonymousID:abc", USER]) assertEquals(await send("INITIAL_PURCHASE", { user }), 200);
  assertEquals([rows.length, rows[0].user_id, rows[0].transaction_id], [1, null, "GPA.1"]);
});
test("rc-sync: libera pelas duas lojas e grava a origem", async () => {
  rows[0].subscription_status = "cancelled";
  rc["ios-key"] = { expires: iso(9), store: "app_store" };
  assertEquals((await callSync()).active, true);
  assertEquals([rows[0].subscription_status, rows[0].product_source], ["active", "revenuecat_app_store"]);
});
test("rc-sync: falha do RevenueCat não altera o que está gravado", async () => {
  rc = { "ios-key": "down", "android-key": "down" };
  const before = { ...rows[0] };
  assertEquals((await callSync()).active, false);
  assertEquals(rows[0], before);
});
