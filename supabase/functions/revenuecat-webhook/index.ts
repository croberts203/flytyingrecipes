import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

// RevenueCat → Supabase. Keeps public.entitlements in step with purchases from the web (Stripe via
// RevenueCat Web Billing), Google Play and the App Store.
// App user ids in RevenueCat are Supabase user ids (the app logs in to RevenueCat with S.user.id).
//
// Secrets:
//   REVENUECAT_WEBHOOK_AUTH  the Authorization header value set on the webhook in the RevenueCat dashboard (required)
//   REVENUECAT_SECRET_KEY    a RevenueCat secret API key (sk_...). Optional but recommended: on every event the
//                            function re-reads the customer from RevenueCat so the row always matches RevenueCat.
// Deploy with verify_jwt = false (RevenueCat doesn't send a Supabase token; the shared secret protects it).

const ENTITLEMENTS = ["hatch_pro"]; // entitlements this app cares about
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

type Row = { user_id: string; entitlement: string; active: boolean; expires_at: string | null; period_type: string | null; store: string | null; product_id: string | null; will_renew: boolean | null; updated_at: string };

// Authoritative state from RevenueCat's REST API (v1 subscribers endpoint).
async function fromRest(userId: string, key: string): Promise<Row[] | null> {
  const r = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(userId)}`, { headers: { Authorization: `Bearer ${key}` } });
  if (!r.ok) { console.error("revenuecat rest", r.status, await r.text()); return null; }
  const sub = (await r.json()).subscriber ?? {};
  const now = new Date().toISOString();
  return ENTITLEMENTS.map((ent) => {
    const e = sub.entitlements?.[ent];
    const s = e ? sub.subscriptions?.[e.product_identifier] : null;
    const exp: string | null = e?.expires_date ?? null;
    const active = !!e && (exp === null || new Date(exp) > new Date() || (e.grace_period_expires_date && new Date(e.grace_period_expires_date) > new Date()));
    return { user_id: userId, entitlement: ent, active, expires_at: e?.grace_period_expires_date ?? exp, period_type: s?.period_type?.toUpperCase?.() ?? null,
      store: s?.store?.toUpperCase?.() ?? null, product_id: e?.product_identifier ?? null, will_renew: s ? !s.unsubscribe_detected_at : null, updated_at: now };
  });
}

// Fallback when no secret key is set: use the event itself.
function fromEvent(userId: string, ev: Record<string, any>): Row[] {
  const ids: string[] = ev.entitlement_ids ?? (ev.entitlement_id ? [ev.entitlement_id] : []);
  const exp = ev.expiration_at_ms ? new Date(ev.expiration_at_ms).toISOString() : null;
  const grace = ev.grace_period_expiration_at_ms ? new Date(ev.grace_period_expiration_at_ms).toISOString() : null;
  const t = ev.type as string;
  const ends = t === "EXPIRATION" || (t === "CANCELLATION" && ev.cancel_reason === "CUSTOMER_SUPPORT"); // refunds end access at once
  return ENTITLEMENTS.filter((e) => ids.includes(e)).map((ent) => ({
    user_id: userId, entitlement: ent,
    active: !ends && (exp === null || new Date(exp) > new Date() || (grace !== null && new Date(grace) > new Date())),
    expires_at: grace ?? exp, period_type: ev.period_type ?? null, store: ev.store ?? null, product_id: ev.product_id ?? null,
    will_renew: t === "CANCELLATION" || t === "EXPIRATION" ? false : t === "UNCANCELLATION" || t === "RENEWAL" || t === "INITIAL_PURCHASE" ? true : null,
    updated_at: new Date().toISOString(),
  }));
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const auth = Deno.env.get("REVENUECAT_WEBHOOK_AUTH");
  if (!auth) return json({ error: "not_configured" }, 503);
  if ((req.headers.get("Authorization") ?? "") !== auth) return json({ error: "unauthorized" }, 401);

  let body: Record<string, any>;
  try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
  const ev = body.event ?? {};
  if (!ev.id) return json({ error: "no_event" }, 400);

  const service = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { error: dup } = await service.from("revenuecat_events").insert({ id: ev.id, type: ev.type, app_user_id: ev.app_user_id ?? null, payload: body });
  if (dup && dup.code === "23505") return json({ ok: true, duplicate: true });
  if (ev.type === "TEST") return json({ ok: true, test: true });

  // Every Supabase user touched by this event (TRANSFER moves access between ids).
  const ids = new Set<string>([ev.app_user_id, ev.original_app_user_id, ...(ev.aliases ?? []), ...(ev.transferred_from ?? []), ...(ev.transferred_to ?? [])]
    .filter((x) => typeof x === "string" && UUID.test(x)));
  const key = Deno.env.get("REVENUECAT_SECRET_KEY");
  const rows: Row[] = [];
  for (const id of ids) {
    const fresh = key ? await fromRest(id, key) : null;
    if (fresh) rows.push(...fresh);
    else if (ev.type === "TRANSFER") rows.push(...ENTITLEMENTS.map((ent) => ({ user_id: id, entitlement: ent, active: (ev.transferred_to ?? []).includes(id), expires_at: null, period_type: null, store: ev.store ?? null, product_id: null, will_renew: null, updated_at: new Date().toISOString() })));
    else if (id === ev.app_user_id) rows.push(...fromEvent(id, ev));
  }
  if (rows.length) {
    const { error } = await service.from("entitlements").upsert(rows, { onConflict: "user_id,entitlement" });
    if (error) { // forget the event so RevenueCat's retry is processed, then ask for a retry
      console.error("upsert", error);
      await service.from("revenuecat_events").delete().eq("id", ev.id);
      return json({ error: "db" }, 500);
    }
  }
  return json({ ok: true, users: ids.size, rows: rows.length });
});
