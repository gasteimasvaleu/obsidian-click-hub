// Single source of truth for paid access, shared by `revenuecat-webhook` and `rc-sync`.
// Apple and Google live in separate RevenueCat projects, so access is decided by asking both.

export type Access = {
  status: "active" | "expired";
  expiresAt: string | null;
  source: string;
  txn: string | null;
};

type Entitlement = { expires: string | null; store: string | null; txn: string | null };
export type ProjectResult = { ok: true; best: Entitlement | null } | { ok: false };

/** Access granted by hand in the admin area, which store events must not change. */
const MANUAL_SOURCES = ["vip", "admin"];
const GRANTING_EVENTS = ["INITIAL_PURCHASE", "RENEWAL", "PRODUCT_CHANGE", "UNCANCELLATION"];

const time = (iso: string | null | undefined) => (iso ? Date.parse(iso) : Infinity);
const sourceOf = (store: string | null | undefined) => (store ? `revenuecat_${store.toLowerCase()}` : "revenuecat");

/** Longest entitlement still valid, counting the store's billing grace period. */
// deno-lint-ignore no-explicit-any
export function bestEntitlement(data: any, now: number): Entitlement | null {
  let best: Entitlement | null = null;
  // deno-lint-ignore no-explicit-any
  for (const e of Object.values<any>(data?.subscriber?.entitlements ?? {})) {
    const grace = e.grace_period_expires_date;
    const expires = e.expires_date && grace && time(grace) > time(e.expires_date) ? grace : e.expires_date ?? null;
    if (time(expires) <= now || (best && time(expires) <= time(best.expires))) continue;
    const sub = data.subscriber.subscriptions?.[e.product_identifier];
    best = { expires, store: sub?.store ?? null, txn: sub?.original_transaction_id ?? sub?.store_transaction_id ?? null };
  }
  return best;
}

/** A failed lookup is reported as `ok: false`, never as "no subscription". */
export async function fetchProject(userId: string, key: string | undefined): Promise<ProjectResult> {
  if (!key) {
    console.error("RevenueCat API key not configured");
    return { ok: false };
  }
  try {
    const r = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(userId)}`, {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) {
      await r.body?.cancel();
      console.error("RevenueCat error", r.status);
      return { ok: false };
    }
    return { ok: true, best: bestEntitlement(await r.json(), Date.now()) };
  } catch (e) {
    console.error("RevenueCat unreachable", e);
    return { ok: false };
  }
}

/** Longest active access across the projects, or null when none reported one. */
export function activeAccess(results: ProjectResult[]): Access | null {
  let best: Entitlement | null = null;
  for (const r of results) {
    if (r.ok && r.best && (!best || time(r.best.expires) > time(best.expires))) best = r.best;
  }
  return best && { status: "active", expiresAt: best.expires, source: sourceOf(best.store), txn: best.txn };
}

/**
 * What to store after a webhook event. `own` is the project that sent it, `other` the other store.
 * Returns "retry" when RevenueCat could not confirm: access is only removed once both projects answered.
 */
// deno-lint-ignore no-explicit-any
export function decideAccess(event: any, own: ProjectResult, other: ProjectResult, now: number): Access | "retry" {
  const eventSource = sourceOf(event.store);
  const eventTxn = event.original_transaction_id ?? null;
  const expiresAt = event.expiration_at_ms ? new Date(event.expiration_at_ms).toISOString() : null;

  const active = activeAccess([own, other]);
  if (active) return active.source === eventSource ? { ...active, txn: eventTxn ?? active.txn } : active;

  // RevenueCat is down right after a purchase or renewal: the signed event is enough to let the payer in.
  if (!own.ok && GRANTING_EVENTS.includes(event.type) && time(expiresAt) > now) {
    return { status: "active", expiresAt, source: eventSource, txn: eventTxn };
  }
  if (!own.ok || !other.ok) return "retry";
  return { status: "expired", expiresAt, source: eventSource, txn: eventTxn };
}

const toRow = (a: Access) => ({
  subscription_status: a.status,
  subscription_expires_at: a.expiresAt,
  product_source: a.source,
  transaction_id: a.txn,
  updated_at: new Date().toISOString(),
});

// deno-lint-ignore no-explicit-any
function isManual(row: any): boolean {
  return MANUAL_SOURCES.includes(row.product_source) && row.subscription_status === "active" &&
    time(row.subscription_expires_at) > Date.now();
}

/** Throws the database error so the caller can answer 500 and RevenueCat delivers the event again. */
function check<T>({ data, error }: { data: T; error: unknown }): T {
  if (error) throw error;
  return data;
}

const COLUMNS = "id, product_source, subscription_status, subscription_expires_at";
type SubscriberRow = {
  id: string;
  product_source: string | null;
  subscription_status: string | null;
  subscription_expires_at: string | null;
};

/** Saves the access on the user's row. `db` must be a service-role client. */
export async function saveForUser(
  // deno-lint-ignore no-explicit-any
  db: any,
  userId: string,
  access: Access,
): Promise<"saved" | "manual" | "no_user"> {
  const [own] = check<SubscriberRow[] | null>(await db.from("subscribers").select(COLUMNS).eq("user_id", userId)) ?? [];
  if (own) {
    if (isManual(own)) return "manual";
    check(await db.from("subscribers").update(toRow(access)).eq("id", own.id));
    return "saved";
  }

  const { data: auth, error } = await db.auth.admin.getUserById(userId);
  if (error && error.status !== 404) throw error;
  if (!auth?.user) return "no_user";
  const email: string = auth.user.email ?? `${userId}@user.local`;

  // A row created by e-mail (VIP invite, old purchase) may not be linked to the account yet.
  const [byEmail] = check<SubscriberRow[] | null>(
    await db.from("subscribers").select(COLUMNS).is("user_id", null).in("email", [...new Set([email, email.toLowerCase()])]),
  ) ?? [];
  if (byEmail) {
    const manual = isManual(byEmail);
    check(await db.from("subscribers").update({ ...(manual ? {} : toRow(access)), user_id: userId }).eq("id", byEmail.id));
    return manual ? "manual" : "saved";
  }

  const profile = check<{ full_name: string | null } | null>(await db.from("profiles").select("full_name").eq("id", userId).maybeSingle());
  check(await db.from("subscribers").insert({ ...toRow(access), user_id: userId, email, full_name: profile?.full_name ?? null }));
  return "saved";
}

/** Keeps a purchase made before login, or by a deleted account, without attaching it to anyone. */
// deno-lint-ignore no-explicit-any
export async function saveOrphan(db: any, access: Access, eventId: string): Promise<void> {
  const email = `anonymous+${access.txn ?? eventId}@revenuecat.local`;
  check(await db.from("subscribers").upsert({ ...toRow(access), email }, { onConflict: "email" }));
}
