/* Tie & Tide subscriptions (Hatch Match Pro) through RevenueCat.
   - Web (app.flytyingrecipes.org, Windows/Microsoft Store): RevenueCat Web Billing with Stripe, via @revenuecat/purchases-js.
   - iPhone / Android app: App Store and Google Play billing through the FBNative bridge (react-native-purchases in mobile/App.js).
   - The RevenueCat app user id is always the Supabase user id, so one subscription unlocks every platform.
   - Supabase public.entitlements (written by the revenuecat-webhook function) is the source of truth;
     the SDK's answer is only used to unlock right away while the webhook catches up.
   Usage: TTBilling.init({ sb, user, requireUser, toast }); TTBilling.setUser(user); TTBilling.on(fn); TTBilling.state */
(function () {
  const CFG = {
    entitlement: "hatch_pro",
    offering: "hatch_pro",                 // RevenueCat offering id (falls back to the current offering)
    webKey: "",                            // RevenueCat Web Billing public API key (rcb_...). Empty = web purchases not open yet.
    sdkUrl: "https://esm.sh/@revenuecat/purchases-js@1.41.1",
    fallbackPrices: { monthly: "$2.99", annual: "$19.99" },
    trialDays: 7,
    freeScans: 3,
  };
  const state = { pro: false, freeLeft: null, expiresAt: null, store: null, willRenew: null, periodType: null, prices: null, loading: false };
  const subs = new Set();
  let ctx = { sb: null, user: null, requireUser: null, toast: (m) => console.log(m) };
  let web = null, webUser = null;
  const emit = () => subs.forEach((f) => { try { f(state); } catch (e) { console.error(e); } });
  const native = () => !!(window.FBNative && window.FBNative.purchase);
  // Inside a phone/store app that can't take store payments (an older Fly Bench build, or Fish Bite Forecast's app),
  // never fall back to web checkout: Apple and Google require their own billing in apps from their stores.
  const wrapperNoBilling = () => !native() && !!(window.FBNative || window.ReactNativeWebView);

  async function refresh() {
    if (!ctx.sb || !ctx.user) { Object.assign(state, { pro: false, freeLeft: null, expiresAt: null }); emit(); return state; }
    state.loading = true;
    try {
      const [{ data: row }, st] = await Promise.all([
        ctx.sb.from("entitlements").select("active,expires_at,store,will_renew,period_type").eq("user_id", ctx.user.id).eq("entitlement", CFG.entitlement).maybeSingle(),
        ctx.sb.functions.invoke("bug-id", { body: { mode: "status" } }).then((r) => r.data).catch(() => null),
      ]);
      const live = !!row?.active && (!row.expires_at || new Date(row.expires_at) > new Date());
      Object.assign(state, { pro: live || state.optimistic === true, expiresAt: row?.expires_at || null, store: row?.store || null, willRenew: row?.will_renew ?? null, periodType: row?.period_type || null });
      if (live) state.optimistic = false;
      if (st && typeof st.free_left === "number") state.freeLeft = st.free_left; else if (st?.pro) state.freeLeft = null;
    } catch (e) { console.error("billing refresh", e); }
    state.loading = false; emit(); return state;
  }
  // After a purchase the webhook takes a few seconds; check a few times.
  async function settle() { for (let i = 0; i < 6; i++) { await new Promise((r) => setTimeout(r, 2500)); await refresh(); if (state.pro && !state.optimistic) return; } }

  async function webSdk() {
    if (wrapperNoBilling()) throw new Error("Upgrading isn't available in this version of the app. If you already have Hatch Match Pro, sign in and it unlocks here too.");
    if (!CFG.webKey) throw new Error("Hatch Match Pro opens on the web soon. In the meantime it's available in the Fly Bench phone app.");
    const mod = await import(CFG.sdkUrl);
    const P = mod.Purchases || mod.default?.Purchases || mod.default;
    if (!web) { web = P.configure({ apiKey: CFG.webKey, appUserId: ctx.user.id }); webUser = ctx.user.id; }
    else if (webUser !== ctx.user.id) { await web.changeUser(ctx.user.id); webUser = ctx.user.id; }
    return web;
  }
  const pkgPrice = (p) => p?.webBillingProduct?.currentPrice?.formattedPrice || p?.rcBillingProduct?.currentPrice?.formattedPrice || p?.product?.priceString || null;
  async function webPackages() {
    const w = await webSdk();
    const offs = await w.getOfferings();
    const off = offs.all?.[CFG.offering] || offs.current;
    if (!off) throw new Error("No plans are set up yet.");
    const find = (id, t) => off.availablePackages.find((p) => p.identifier === id) || off[t];
    return { monthly: find("$rc_monthly", "monthly"), annual: find("$rc_annual", "annual") };
  }

  async function loadPrices() {
    if (state.prices) return state.prices;
    try {
      if (native() && window.FBNative.offerings) {
        const o = await window.FBNative.offerings({ offering: CFG.offering, userId: ctx.user?.id });
        if (o && (o.monthly || o.annual)) state.prices = { monthly: o.monthly?.price || null, annual: o.annual?.price || null, trial: o.trial ?? null };
      } else if (CFG.webKey && ctx.user && !wrapperNoBilling()) {
        const p = await webPackages();
        state.prices = { monthly: pkgPrice(p.monthly), annual: pkgPrice(p.annual) };
      }
    } catch (e) { console.warn("prices", e.message); }
    emit(); return state.prices;
  }

  async function purchase(plan) {
    if (!ctx.user) { ctx.requireUser?.(); return false; }
    try {
      let active = false;
      if (native()) {
        const r = await window.FBNative.purchase({ plan, offering: CFG.offering, entitlement: CFG.entitlement, userId: ctx.user.id });
        active = !!r?.active;
      } else {
        const p = await webPackages();
        const pkg = p[plan] || p.annual || p.monthly;
        if (!pkg) throw new Error("That plan isn't available right now.");
        const { customerInfo } = await web.purchase({ rcPackage: pkg, customerEmail: ctx.user.email || undefined });
        active = !!customerInfo?.entitlements?.active?.[CFG.entitlement];
      }
      if (active) { state.optimistic = true; state.pro = true; emit(); ctx.toast("Welcome to Hatch Match Pro!"); settle(); }
      return active;
    } catch (e) {
      const msg = String(e?.message || e);
      if (/cancel/i.test(msg) || e?.errorCode === 1 || e?.userCancelled) return false;
      ctx.toast(msg); return false;
    }
  }

  async function restore() {
    if (!ctx.user) { ctx.requireUser?.(); return; }
    try {
      if (native() && window.FBNative.restore) await window.FBNative.restore({ userId: ctx.user.id });
      else if (CFG.webKey && !wrapperNoBilling()) await (await webSdk()).getCustomerInfo();
      await refresh();
      ctx.toast(state.pro ? "Hatch Match Pro is active." : "No active subscription found for this account.");
    } catch (e) { ctx.toast(String(e?.message || e)); }
  }

  async function manage() {
    const st = (state.store || "").toUpperCase();
    if (native() && window.FBNative.manage && (st === "APP_STORE" || st === "PLAY_STORE")) return window.FBNative.manage();
    if (st === "APP_STORE") return window.open("https://apps.apple.com/account/subscriptions", "_blank");
    if (st === "PLAY_STORE") return window.open("https://play.google.com/store/account/subscriptions", "_blank");
    try { const info = await (await webSdk()).getCustomerInfo(); if (info.managementURL) return window.open(info.managementURL, "_blank"); } catch {}
    ctx.toast("Email support@flytyingrecipes.org and we'll help with your subscription.");
  }

  window.TTBilling = {
    CFG, state,
    init(o) { ctx = { ...ctx, ...o }; return refresh(); },
    setUser(u) { ctx.user = u; state.prices = null; state.optimistic = false; if (!u) state.freeLeft = null; return refresh(); },
    on(fn) { subs.add(fn); return () => subs.delete(fn); },
    refresh, loadPrices, purchase, restore, manage,
    platform: () => (native() ? window.FBNative.platform : "web"),
    canBuy: () => native() || (!wrapperNoBilling() && !!CFG.webKey),
  };
})();
