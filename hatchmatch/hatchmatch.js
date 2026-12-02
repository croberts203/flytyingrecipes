/* Hatch Match — bug photo → nymph ID → fly to tie.
   A Tie & Tide module. Runs on its own page (index.html) and mounts inside Fly Bench:
     import { mountHatchMatch } from "./hatchmatch/hatchmatch.js";
     mountHatchMatch(document.querySelector("#hatch"), { sb, user: S.user });
   Needs window.HM from data.js. */

const H = window.HM;
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ICON = {
  scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="12" r="3.5"/>',
  guide: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
  log: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 10h6M9 14h6M9 18h4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const store = {
  get(k, d) { try { const v = localStorage.getItem("hm:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("hm:" + k, JSON.stringify(v)); } catch {} },
};

const STAGES = {
  nymph: [["early", "Light wing pads", "Same color as the body: weeks to go"], ["mid", "Darkening wing pads", "Getting close"], ["dark", "Black, swollen wing pads", "Hatching in hours to days"]],
  larva: [["early", "Larva", "Feeding on the bottom"], ["pupa", "Pupa or sealed case", "Getting ready to hatch"]],
  pupa: [["pupa", "Pupa", "Rising to hatch now"]],
  none: [["early", "All stages look alike", "Scuds, worms and similar food"]],
};
const stageSet = (t) => (t.stageFixed ? "pupa" : ["mayfly", "stonefly", "odonata"].includes(t.group) ? "nymph" : ["caddis", "trueflies"].includes(t.group) && t.id !== "tipulidae" ? "larva" : "none");
const WATER = [["riffle", "Riffle / fast run"], ["run", "Run / pocket water"], ["pool", "Pool / slow glide"], ["still", "Lake or pond"]];

const GRID_URL = "https://app.flytyingrecipes.org/hatch/grid/";

export function mountHatchMatch(el, opts = {}) {
  el.classList.add("hm");
  const S = {
    view: "scan", sb: opts.sb || null, user: opts.user || null, embedded: !!opts.embedded,
    photo: null, measure: { mode: "scale", pts: [], gridMm: 10, mm: null, zoom: 1 },
    region: store.get("region", "ma"), month: new Date().getMonth() + 1, water: store.get("water", "riffle"),
    id: null, stage: null, color: null, keyAt: "start", keyTrail: [], busy: "", msg: "",
    samples: store.get("samples", []), cloud: [], guideQ: "", guideGroup: "",
    cond: { sky: "", airF: null, wind: null, rain48: null, clarity: store.get("clarity", "clear"), flow: store.get("flow", "normal"), waterF: null, light: "", auto: false, loading: false },
    // A host app can hand over conditions it already knows (Fish Bite Forecast does): sky, clarity, light, waterF, airF, wind, source.
    condFrom: "",
  };
  let canvasImg = null;
  if (opts.region && H.REGIONS.some((r) => r.id === opts.region)) S.region = opts.region;
  if (opts.water && WATER.some((w) => w[0] === opts.water)) S.water = opts.water;
  if (opts.cond) {
    const c = opts.cond, okSky = ["sun", "partly", "overcast", "rain", "storm"], okClar = ["clear", "slight", "stained", "muddy"], okLight = ["low", "flat", "bright", "dark"];
    if (okSky.includes(c.sky)) S.cond.sky = c.sky;
    if (okClar.includes(c.clarity)) { S.cond.clarity = c.clarity; S.cond.userClarity = true; }
    if (okLight.includes(c.light)) { S.cond.light = c.light; S.cond.userLight = true; }
    if (c.waterF != null && c.waterF !== "" && isFinite(c.waterF)) S.cond.waterF = Math.round(+c.waterF);
    if (c.airF != null && isFinite(c.airF)) S.cond.airF = Math.round(+c.airF);
    if (c.wind != null && isFinite(c.wind)) S.cond.wind = Math.round(+c.wind);
    S.condFrom = c.source || "";
  }
  const B = opts.billing || null;
  const locked = () => !S.pro && !!(S.sb || B);
  S.pro = !!B?.state.pro; S.freeLeft = B?.state.freeLeft ?? null; S.paywall = null; S.plan = "annual";
  B?.on((st) => { S.pro = !!st.pro; S.freeLeft = st.freeLeft ?? null; if (el.isConnected) render(); });
  setTimeout(() => { if (!S.cond.light) { S.cond.light = lightGuess(); render(); } }, 0);

  const set = (patch) => { Object.assign(S, patch); render(); };
  const toast = (m) => { if (opts.toast) return opts.toast(m); S.msg = m; render(); setTimeout(() => { if (S.msg === m) { S.msg = ""; render(); } }, 3500); };

  /* ---------- helpers ---------- */
  const taxon = () => S.id && H.taxon(S.id.taxon);
  const lengthMm = () => S.bugLen ?? S.measure.mm;
  const hook = () => {
    const t = taxon(); if (!t) return null;
    const mm = lengthMm(); const est = !mm;
    const h = H.hookFor(mm || (t.size[0] + t.size[1]) / 2);
    return h && { ...h, est, mm: mm || (t.size[0] + t.size[1]) / 2 };
  };
  function emerging() {
    const t = taxon(); return t && (S.stage === "dark" || S.stage === "pupa" || t.stageFixed === "pupa");
  }
  function pickFlies(t) {
    const em = emerging();
    const base = t.flies.filter((f) => f.role !== "emerger");
    const emr = t.flies.filter((f) => f.role === "emerger" || (t.stageFixed && f.role === "pupa"));
    if (t.stageFixed) return { first: t.flies.filter((f) => f.role === "pupa"), backup: t.flies.filter((f) => f.role === "emerger"), firstLabel: "Tie these", backupLabel: "For fish rising to the hatch" };
    if (em && emr.length) return { first: emr, backup: base, firstLabel: "Hatch is close: tie emergers", backupLabel: "Keep a nymph on as the point fly" };
    return { first: base, backup: emr, firstLabel: "Tie these", backupLabel: emr.length ? "Have ready for the hatch" : "" };
  }
  function tactic(t) {
    const tips = [];
    const em = emerging();
    if (t.group === "stonefly" && em) tips.push("Stoneflies crawl out on rocks to hatch. Fish the nymph tight to the banks and along the edges.");
    else if (t.group === "odonata" && em) tips.push("Nymphs swim toward shore and reeds to hatch. Retrieve toward the bank in short pulls.");
    else if (em) tips.push("Fish the emerger in the top foot of water, or swing a soft hackle at the end of the drift. Watch for rises.");
    if (S.water === "riffle") tips.push("Fast water: use a tungsten bead or a jig hook and fish tight-line or Euro style near the bottom.");
    if (S.water === "run") tips.push("Pocket water: a short drift under an indicator or a dry-dropper covers each slot.");
    if (S.water === "pool") tips.push("Slow water: go lighter (brass bead or none) and use a longer, finer tippet.");
    if (S.water === "still") tips.push("Stillwater: hang it under an indicator at the depth of the weed tops, or use a slow hand-twist retrieve.");
    if (t.id === "amphipoda") tips.push("Live scuds are gray-olive; dead ones turn orange, which is why orange scuds work below dams.");
    if (t.id === "annelida" || t.id === "tipulidae") tips.push("Best when the water is rising or off-color after rain.");
    return tips;
  }
  const hatchLine = (t) => {
    const st = H.emergingNow(t, S.month, S.region);
    if (st === "now") return { cls: "ok", text: `In season now for ${regionName()}: ${t.time}.` };
    if (st === "soon") return { cls: "soon", text: `Hatch due next month for ${regionName()}. ${t.time}.` };
    if (st === "later") return { cls: "later", text: `Not the usual hatch month for ${regionName()}, but nymphs live in the river all year.` };
    return { cls: "ok", text: "Available to fish all year." };
  };
  const regionName = () => (H.REGIONS.find((r) => r.id === S.region) || {}).name || "your area";

  /* ---------- weather + water conditions ---------- */
  const SKY = [["sun", "Sunny"], ["partly", "Partly cloudy"], ["overcast", "Overcast"], ["rain", "Rain / drizzle"], ["storm", "Storms"]];
  const CLARITY = [["clear", "Clear"], ["slight", "Slightly stained"], ["stained", "Stained"], ["muddy", "Muddy"]];
  const FLOW = [["low", "Low"], ["normal", "Normal"], ["high", "High"]];
  const LIGHT = [["low", "Low light (dawn / dusk)"], ["flat", "Flat, soft light"], ["bright", "Bright sun / glare"], ["dark", "After dark"]];
  /* Rough light level from the clock when we don't have sunrise and sunset. */
  function lightGuess(now = new Date(), rise = null, set = null) {
    const t = now.getHours() + now.getMinutes() / 60;
    const r = rise ?? 6.75, st = set ?? 18.5;
    if (t < r - 0.5 || t > st + 0.75) return "dark";
    if (t < r + 1.25 || t > st - 1.25) return "low";
    return S.cond.sky === "overcast" || S.cond.sky === "rain" ? "flat" : "bright";
  }
  async function fetchWeather() {
    if (!navigator.geolocation) return toast("Location isn't available here. Set the sky by hand.");
    S.cond.loading = true; render();
    try {
      const pos = await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, no, { timeout: 8000, maximumAge: 600000 }));
      const { latitude: la, longitude: lo } = pos.coords;
      S.region = H.regionFromLatLng(la, lo); store.set("region", S.region);
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${la.toFixed(3)}&longitude=${lo.toFixed(3)}&current=temperature_2m,cloud_cover,weather_code,wind_speed_10m&daily=precipitation_sum,sunrise,sunset&past_days=2&forecast_days=1&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=auto`;
      const w = await (await fetch(u)).json();
      const c = w.current || {}, rain = (w.daily?.precipitation_sum || []).reduce((a, b) => a + (b || 0), 0);
      Object.assign(S.cond, { sky: H.skyFrom(c.weather_code, c.cloud_cover), airF: Math.round(c.temperature_2m), wind: Math.round(c.wind_speed_10m), rain48: +rain.toFixed(2), auto: true });
      const hh = (iso) => { if (!iso) return null; const d = new Date(iso); return d.getHours() + d.getMinutes() / 60; };
      const today = (w.daily?.sunrise || []).length - 1;
      if (!S.cond.userLight) S.cond.light = lightGuess(new Date(), hh(w.daily?.sunrise?.[today]), hh(w.daily?.sunset?.[today]));
      if (rain >= 0.75 && !S.cond.userClarity) { S.cond.clarity = "stained"; S.cond.flow = "high"; }
      else if (rain >= 0.3 && !S.cond.userClarity && S.cond.clarity === "clear") S.cond.clarity = "slight";
    } catch { toast("Couldn't get the weather. Set the sky by hand."); }
    S.cond.loading = false; render();
  }
  async function clarityFromPhoto(file) {
    if (!file) return;
    if (locked()) return paywall("clarity");
    if (!S.sb) { S.cond.clarQ = true; return toast("Water photo reading works in the live app. Answer the question below instead."); }
    if (!S.user) { if (opts.requireUser) return opts.requireUser(); S.view = "account"; return toast("Sign in to read water from a photo."); }
    S.cond.clarBusy = true; render();
    try {
      const dataUrl = await new Promise((ok, no) => { const img = new Image(), u = URL.createObjectURL(file);
        img.onload = () => { const k = Math.min(1, 1024 / Math.max(img.width, img.height)), c = document.createElement("canvas");
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", 0.8)); };
        img.onerror = no; img.src = u; });
      const { data, error } = await S.sb.functions.invoke("bug-id", { body: { mode: "clarity", image: dataUrl, media_type: "image/jpeg" } });
      if (error) { let msg = "Couldn't read the water right now."; try { const j = await error.context.json(); msg = j.message || msg; } catch {} throw new Error(msg); }
      if (!data || !CLARITY.some((x) => x[0] === data.clarity)) throw new Error(data?.reason || "Couldn't judge clarity from that photo. Answer the question instead.");
      if (LIGHT.some((x) => x[0] === data.light)) Object.assign(S.cond, { light: data.light, userLight: true });
      Object.assign(S.cond, { clarity: data.clarity, userClarity: true,
        clarNote: `From your photo: ${(CLARITY.find((x) => x[0] === data.clarity) || [, ""])[1].toLowerCase()}${data.visibility ? `, you can see about ${data.visibility} down` : ""}${data.tint ? `, ${data.tint} tint` : ""}${data.light ? `; light: ${(LIGHT.find((x) => x[0] === data.light) || [, data.light])[1].toLowerCase()}` : ""}. ${data.reason || ""}` });
      store.set("clarity", S.cond.clarity);
    } catch (e) { S.cond.clarQ = true; toast(e.message); }
    S.cond.clarBusy = false; render();
  }
  function condAdvice() {
    const c = S.cond, out = { steps: 0, color: [], notes: [], picks: [], why: [] };
    const add = (list, why) => { list.forEach((f) => { if (!out.picks.some((p) => p.id === f.id)) out.picks.push({ ...f, why }); }); };
    if (c.clarity === "clear") { out.steps -= 1; out.color.push("Natural colors that match the bug; skip the flash"); out.notes.push("Clear water: go a size smaller, slimmer and on finer tippet."); if (c.flow === "low") add(H.COND.clear.slice(0, 3), "Clear, low water"); }
    if (c.clarity === "slight") out.color.push("Natural body with a small hot spot (orange or pink collar)");
    if (c.clarity === "stained") { out.steps += 1; out.color.push("Add flash or a hot spot so fish can find it"); add(H.COND.stained.slice(0, 3), "Stained water"); }
    if (c.clarity === "muddy") { out.steps += 2; out.color.push("Dark (black, purple) or bright (chartreuse, pink) for a strong silhouette"); out.notes.push("Muddy water: fish bigger flies slowly along the edges, where the water is clearest."); add(H.COND.muddy.slice(0, 4), "Muddy water"); }
    if (c.flow === "high") { out.notes.push("High water knocks worms, crane fly larvae and stoneflies loose. Add weight and fish the soft edges."); add(H.COND.highflow, "High water"); }
    if (c.sky === "overcast" || c.sky === "rain") { out.notes.push("Cloudy and drizzly days bring the best mayfly hatches, especially Blue-winged olives. Have emergers ready."); add(H.COND.overcast, "Overcast / drizzle"); }
    if (c.sky === "sun" && c.clarity === "clear" && c.light !== "bright") out.notes.push("Bright sun on clear water: fish deeper, in shade and broken water, and keep a low profile.");
    if (c.light === "low") { out.color.push("Low light: darker, bulkier silhouettes show up best"); out.notes.push("Dawn and dusk: fish move shallow and get bolder. Fish the tail-outs and edges; emergers and soft hackles shine now."); add(H.COND.overcast.slice(1, 3), "Low light"); }
    if (c.light === "bright") { out.notes.push("Bright, high sun: fish hold deep and in shade. Fish the bottom of runs, undercut banks and broken water; wear polarized glasses to spot them."); if (c.clarity === "clear") { out.steps -= 1; out.color.push("Bright light on clear water: drop the flash, it can spook fish"); } }
    if (c.light === "flat") out.notes.push("Soft, flat light: fish feel safe and feed in the open, and hatches last longer. A good time to fish emergers and dries.");
    if (c.light === "dark") { out.color.push("After dark: black is the most visible color from below"); out.notes.push("Night: big fish hunt. Swing large dark nymphs and streamers slowly; in June and July this is Hex time on silt-bottom water."); add([H.COND.muddy[3]], "After dark"); }
    if (c.sky === "storm") out.notes.push("Lightning: get off the water until 30 minutes after the last thunder.");
    if (c.wind >= 15) out.notes.push(`Wind ${c.wind} mph: blows terrestrials onto the water and makes rises hard to see. A heavier rig drifts better.`);
    const wf = c.waterF;
    if (wf != null && wf !== "") {
      if (wf < 45) { out.steps -= 1; out.notes.push(`Water ${wf}°F is cold: fish slow and deep in the slowest runs. Midges and scuds are the main food.`); add(H.COND.cold.slice(0, 3), "Cold water"); }
      else if (wf <= 65) out.notes.push(`Water ${wf}°F is in the prime range for trout feeding.`);
      else if (wf < 68) out.notes.push(`Water ${wf}°F is warming: fish early and late in the day.`);
      else out.warn = `Water ${wf}°F: at 68°F and above, caught trout struggle to recover. Fish early morning, move to cooler water, or target warm-water species.`;
    } else if (c.airF != null && c.airF < 40) out.notes.push(`Air ${c.airF}°F: expect cold water. Small, slow and deep; midges are a safe bet.`);
    return out;
  }
  function condCard() {
    const c = S.cond;
    const chips = (list, key, userFlag) => list.map(([v, n]) => `<button class="chip ${c[key] === v ? "on" : ""}" data-cond="${key}" data-val="${v}"${userFlag ? ` data-user="1"` : ""}>${n}</button>`).join("");
    const wx = c.auto ? `<p class="small">From the forecast: <b>${esc((SKY.find((x) => x[0] === c.sky) || [, ""])[1])}</b>, ${c.airF}°F air, wind ${c.wind} mph, ${c.rain48}" of rain in the last 48 h.</p>` : "";
    return `<section class="card" id="hm-cond"><div class="row"><h2 class="grow">Today's conditions</h2>
        <button class="btn alt sm" id="hm-wx" ${c.loading ? "disabled" : ""}>${c.loading ? "Checking…" : c.auto ? "Refresh weather" : "Get my weather"}</button></div>
      ${wx}${S.condFrom && !c.auto ? `<p class="small">Filled in from ${esc(S.condFrom)}. Change anything that's different at the water.</p>` : ""}
      <p class="lbl">Sky</p><div class="chips">${chips(SKY, "sky")}</div>
      <p class="lbl">Light</p><div class="chips">${LIGHT.map(([v, n]) => `<button class="chip ${c.light === v ? "on" : ""}" data-cond="light" data-val="${v}" data-ulight="1">${n}</button>`).join("")}</div>
      <p class="lbl">Water clarity</p><div class="chips">${chips(CLARITY, "clarity", true)}</div>
      <div class="row wrap gap clar">
        ${!locked() ? `<label class="btn alt sm file">${c.clarBusy ? "Reading the water…" : "Not sure? Photo the water and light"}<input type="file" accept="image/*" capture="environment" id="hm-clarphoto" ${c.clarBusy ? "disabled" : ""}></label>`
          : `<button class="btn alt sm" data-pay="clarity">Not sure? Photo the water and light <span class="pro">Pro</span></button>`}
        <button class="btn ghost sm" id="hm-clarq">Or answer one question</button></div>
      ${c.clarNote ? `<p class="small">${esc(c.clarNote)}</p>` : ""}
      ${c.clarQ ? `<div class="clarq"><p class="small"><b>Wade to your knees. How far down can you see your boots or the bottom?</b></p><div class="chips">${[["clear", "3 ft or more"], ["slight", "1 to 3 ft"], ["stained", "6 to 12 in"], ["muddy", "Under 6 in"]].map(([v, n]) => `<button class="chip" data-clarans="${v}">${n}</button>`).join("")}</div></div>` : ""}
      ${c.rain48 >= 0.3 && !c.userClarity ? `<p class="small muted">Rain in the last two days usually stains the water. Check the clarity and change it if needed.</p>` : ""}
      <p class="lbl">Flow</p><div class="chips">${chips(FLOW, "flow")}</div>
      <label class="inline small">Water temp (optional) <input type="number" id="hm-wt" inputmode="numeric" min="28" max="95" value="${c.waterF ?? ""}"> °F</label>
    </section>`;
  }
  function condResult(h) {
    const a = condAdvice();
    if (!S.cond.sky && !S.cond.light && S.cond.clarity === "clear" && S.cond.flow === "normal" && S.cond.waterF == null) return `<p class="small muted">Set today's conditions above to adjust the size, color and flies for the weather and water.</p>`;
    if (locked()) {
      const n = (a.steps ? 1 : 0) + a.color.length + a.notes.length + a.picks.length + (a.warn ? 1 : 0);
      return `<div class="locked"><p><b>${n} adjustment${n === 1 ? "" : "s"} ready for today's water.</b> Hatch Match Pro tunes the hook size, color and flies to the weather, light, clarity, flow and water temperature you set above.</p>
        <button class="btn brass sm" data-pay="adjust">Unlock with Pro</button></div>`;
    }
    const adj = h && a.steps ? H.shiftHook(h.size, a.steps) : null;
    return `${a.warn ? `<p class="warn">${esc(a.warn)}</p>` : ""}
      ${adj && adj !== h.size ? `<p><b>Size for today: #${adj}</b> <span class="small muted">(bug matches #${h.size}; ${a.steps < 0 ? "smaller for clear or cold water" : "bigger so fish can see it"})</span></p>` : ""}
      ${a.color.length ? `<p class="small"><b>Color:</b> ${a.color.map(esc).join(". ")}.</p>` : ""}
      ${a.notes.length ? `<ul class="traits">${a.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}
      ${a.picks.length ? `<p class="lbl">Add these for today's water</p><ul class="flies">${a.picks.slice(0, 5).map((f) => `<li class="fly"><div class="grow"><a href="${H.flyUrl(f)}" data-open="${f.id}" target="_blank" rel="noopener"><b>${esc(f.name)}</b></a> <span class="small muted">· ${esc(f.why)}${f.note ? ", " + esc(f.note) : ""}</span></div><a class="btn alt sm" href="${H.flyUrl(f)}" data-open="${f.id}" target="_blank" rel="noopener">Recipe</a></li>`).join("")}</ul>` : ""}`;
  }
  function gearCard() {
    return `<section class="card" id="hm-gear"><h3>Gear for sampling bugs</h3>
      <p class="small muted">A seine or kick net, a white tray, and a clear flat-bottomed cup over a printed grid are all you need. Where to get them:</p>
      ${["net", "cup"].map((kind) => `<p class="lbl">${kind === "cup" ? "Cups and vials to scan with your phone" : "Nets, seines and trays"}</p><ul class="gear">${H.GEAR.filter((g) => (g.kind || "net") === kind).map((g) => `<li><div class="grow"><b>${esc(g.name)}</b>${g.partner ? ` <span class="pill">Tie &amp; Tide partner</span>` : ""}
        <div class="small muted">${esc(g.shop)}${g.price ? " · " + esc(g.price) : ""}</div><div class="small">${esc(g.what)}</div></div>
        ${g.url ? `<a class="btn ${g.partner ? "brass" : "alt"} sm" href="${g.url}" target="_blank" rel="noopener">Shop</a>` : ""}</li>`).join("")}</ul>`).join("")}
      <p class="small"><a href="${GRID_URL}" target="_blank" rel="noopener">Print the free mm grid</a></p></section>`;
  }

  /* ---------- photo + measurement ---------- */
  async function loadPhoto(file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      canvasImg = c;
      S.photo = { w: c.width, h: c.height, dataUrl: c.toDataURL("image/jpeg", 0.85), thumb: thumb(c) };
      S.measure = { mode: "scale", pts: [], gridMm: S.measure.gridMm, mm: null, zoom: 1, ppm: null };
      S.id = null; S.stage = null; S.color = null; S.keyAt = "start"; S.keyTrail = []; S.found = []; S.bugLen = null;
      render();
      URL.revokeObjectURL(url);
      setTimeout(() => el.querySelector("#hm-measure")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    };
    img.onerror = () => toast("That file couldn't be opened as a photo.");
    img.src = url;
  }
  function thumb(c) {
    const t = document.createElement("canvas"); const k = 160 / Math.max(c.width, c.height);
    t.width = Math.round(c.width * k); t.height = Math.round(c.height * k);
    t.getContext("2d").drawImage(c, 0, 0, t.width, t.height); return t.toDataURL("image/jpeg", 0.7);
  }
  function drawCanvas() {
    const cv = el.querySelector("#hm-canvas"); if (!cv || !canvasImg) return;
    const wrap = cv.parentElement; const W = wrap.clientWidth * S.measure.zoom;
    const k = W / canvasImg.width; cv.width = Math.round(W * devicePixelRatio); cv.height = Math.round(canvasImg.height * k * devicePixelRatio);
    cv.style.width = W + "px"; cv.style.height = canvasImg.height * k + "px";
    const g = cv.getContext("2d"); g.setTransform(k * devicePixelRatio, 0, 0, k * devicePixelRatio, 0, 0);
    g.drawImage(canvasImg, 0, 0);
    const m = S.measure, r = 7 / k;
    const seg = (a, b, col, label) => {
      g.strokeStyle = col; g.lineWidth = 3 / k; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      if (label) { g.font = `700 ${14 / k}px Manrope, sans-serif`; const tx = (a[0] + b[0]) / 2, ty = (a[1] + b[1]) / 2 - 10 / k;
        g.lineWidth = 4 / k; g.strokeStyle = "#fff"; g.strokeText(label, tx, ty); g.fillStyle = col; g.fillText(label, tx, ty); }
    };
    const dot = (p, col) => { g.fillStyle = col; g.strokeStyle = "#fff"; g.lineWidth = 2 / k; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); g.stroke(); };
    const sp = m.scalePts || (m.mode === "scale" ? m.pts : []);
    if (sp[0]) dot(sp[0], "#c9a24a"); if (sp[1]) { seg(sp[0], sp[1], "#c9a24a", `${m.gridMm} mm`); dot(sp[1], "#c9a24a"); }
    const bp = m.mode === "bug" ? m.pts : m.bugPts || [];
    if (bp[0]) dot(bp[0], "#b4452f"); if (bp[1]) { seg(bp[0], bp[1], "#b4452f", m.mm ? `${m.mm.toFixed(1)} mm` : ""); dot(bp[1], "#b4452f"); }
  }
  function onCanvasTap(e) {
    const cv = e.currentTarget, rect = cv.getBoundingClientRect();
    const k = rect.width / canvasImg.width;
    const p = [(e.clientX - rect.left) / k, (e.clientY - rect.top) / k];
    const m = S.measure;
    if (m.mode === "done") return;
    m.pts.push(p);
    if (m.pts.length === 2) {
      const d = Math.hypot(m.pts[0][0] - m.pts[1][0], m.pts[0][1] - m.pts[1][1]);
      if (m.mode === "scale") { m.ppm = d / m.gridMm; m.scalePts = m.pts; m.pts = []; m.mode = "bug"; }
      else { m.mm = d / m.ppm; m.bugPts = m.pts; m.pts = []; m.mode = "done"; }
    }
    render();
  }

  /* ---------- identification ---------- */
  async function aiIdentify() {
    if (!S.photo) return;
    if (!S.sb) return toast("Photo ID works in the live app. Use the field key below.");
    if (!S.user) { if (opts.requireUser) { opts.requireUser(); return; } set({ view: "account" }); return toast("Sign in with your Fly Bench account to use photo ID."); }
    if (!S.pro && S.freeLeft === 0) return paywall("scans");
    if (navigator.onLine === false) { S.keyOpen = true; render(); return toast("No signal here. Use the field key now; your photo stays on screen, so tap Identify again when you're back in signal."); }
    set({ busy: "ai" });
    try {
      const { data, error } = await S.sb.functions.invoke("bug-id", { body: {
        image: S.photo.dataUrl, media_type: "image/jpeg", length_mm: lengthMm(), month: S.month, region: S.region, water: S.water, conditions: { sky: S.cond.sky, light: S.cond.light, clarity: S.cond.clarity, water_f: S.cond.waterF },
      } });
      if (error) { let msg = "Photo ID is unavailable right now.", j = null; try { j = await error.context.json(); msg = j.message || msg; } catch {}
        if (error.context?.status === 402 || j?.error === "upgrade") { S.busy = ""; if ((j?.feature || "scans") === "scans") S.freeLeft = 0; return paywall(j?.feature || "scans"); }
        throw new Error(msg); }
      if (typeof data?.free_left === "number") { S.freeLeft = data.free_left; if (B) B.state.freeLeft = data.free_left; }
      if (!data || data.not_an_insect || !data.taxon_id || !H.taxon(data.taxon_id)) {
        S.busy = ""; toast(data?.quality_tip || "No bug found in that photo. Try the tray and grid tips, or use the field key."); return;
      }
      const found = (data.bugs || []).filter((b) => H.taxon(b.taxon_id));
      if (!found.some((b) => b.taxon_id === data.taxon_id)) found.unshift({ taxon_id: data.taxon_id, count: 1, stage: data.stage, wing_pads: data.wing_pads, length_mm: data.length_mm, color: data.color, confidence: data.confidence, features: data.features || [] });
      S.found = found;
      S.id = { taxon: data.taxon_id, source: "ai", confidence: data.confidence || "medium", features: data.features || [],
        alts: (data.alternatives || []).filter((a) => H.taxon(a.taxon_id) && !found.some((b) => b.taxon_id === a.taxon_id)), tip: data.quality_tip || "", remaining: data.remaining_today };
      selectFound(0, true);
      S.busy = ""; render(); scrollToResult();
    } catch (e) { S.busy = ""; toast(e.message); }
  }
  function selectFound(i, quiet) {
    const b = S.found[i]; if (!b) return;
    const t = H.taxon(b.taxon_id);
    S.id = { ...S.id, taxon: b.taxon_id, confidence: b.confidence || S.id.confidence, features: b.features || [] };
    S.stage = mapStage(t, b.stage, b.wing_pads); S.color = H.COLORS[b.color] ? b.color : t.colors[0];
    S.bugLen = b.length_mm ? +b.length_mm : (i === 0 ? null : null);
    if (!quiet) { render(); scrollToResult(); }
  }
  function mapStage(t, stage, pads) {
    const ss = stageSet(t);
    if (ss === "pupa") return "pupa";
    if (ss === "larva") return stage === "pupa" ? "pupa" : "early";
    if (ss === "nymph") return pads === "dark" ? "dark" : pads === "darkening" ? "mid" : "early";
    return "early";
  }
  function choose(taxonId, source) {
    const t = H.taxon(taxonId);
    S.id = { taxon: taxonId, source, confidence: source === "key" ? "key" : "picked", features: [], alts: [] };
    S.found = []; S.bugLen = null;
    S.keyOpen = false; S.keyOnly = false;
    S.stage = stageSet(t) === "pupa" ? "pupa" : "early"; S.color = S.color && t.colors.includes(S.color) ? S.color : t.colors[0];
    render(); scrollToResult();
  }
  const scrollToResult = () => setTimeout(() => el.querySelector("#hm-result")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);

  /* ---------- saving ---------- */
  async function saveSample() {
    const t = taxon(); if (!t) return;
    if (locked()) return paywall("log");
    const h = hook();
    const rec = { id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), at: new Date().toISOString(), taxon: t.id, stage: S.stage, color: S.color,
      mm: lengthMm(), hook: h ? h.size : null, water: S.water, region: S.region, source: S.id.source, confidence: S.id.confidence,
      cond: { sky: S.cond.sky, light: S.cond.light, clarity: S.cond.clarity, flow: S.cond.flow, airF: S.cond.airF, waterF: S.cond.waterF, rain48: S.cond.rain48 },
      flies: pickFlies(t).first.slice(0, 3).map((f) => f.id), thumb: S.photo?.thumb || null, note: el.querySelector("#hm-note")?.value || "" };
    S.samples = [rec, ...S.samples].slice(0, 200); store.set("samples", S.samples);
    if (S.sb && S.user) {
      try {
        let lat = null, lng = null;
        try { const pos = await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, no, { timeout: 4000 })); lat = +pos.coords.latitude.toFixed(4); lng = +pos.coords.longitude.toFixed(4); } catch {}
        const { error } = await S.sb.from("hatch_samples").insert({ user_id: S.user.id, taken_at: rec.at, taxon_id: rec.taxon, stage: rec.stage, color: rec.color,
          length_mm: rec.mm, hook_size: rec.hook, water_type: rec.water, region: rec.region, id_source: rec.source, confidence: rec.confidence,
          fly_ids: rec.flies, notes: rec.note, lat, lng, conditions: rec.cond });
        if (error) throw error;
        rec.synced = true; store.set("samples", S.samples);
        toast("Saved to your log and your Fly Bench account.");
      } catch { toast("Saved on this device. It will sync to your account when you're back in signal."); }
    } else toast("Saved to your log on this device.");
  }
  // Samples saved with no signal are uploaded the next time the app is online.
  async function syncPending() {
    if (!S.sb || !S.user || !S.pro || navigator.onLine === false) return;
    const pend = S.samples.filter((r) => !r.synced && !r.cloud);
    for (const r of pend) {
      const { error } = await S.sb.from("hatch_samples").insert({ user_id: S.user.id, taken_at: r.at, taxon_id: r.taxon, stage: r.stage, color: r.color,
        length_mm: r.mm, hook_size: r.hook, water_type: r.water, region: r.region, id_source: r.source, confidence: r.confidence,
        fly_ids: r.flies || [], notes: r.note || "", conditions: r.cond || null });
      if (error) break;
      r.synced = true;
    }
    if (pend.length) { store.set("samples", S.samples); toast(`Synced ${pend.filter((r) => r.synced).length} saved sample(s) to your account.`); }
  }
  addEventListener("online", () => { syncPending().then(loadCloud); });
  async function loadCloud() {
    if (!S.sb || !S.user) return;
    await syncPending().catch(() => {});
    const { data } = await S.sb.from("hatch_samples").select("*").order("taken_at", { ascending: false }).limit(200);
    S.cloud = data || []; render();
  }

  /* ---------- materials check against Fly Bench inventory ---------- */
  async function checkMaterials(flyId, box) {
    if (locked()) return paywall("materials");
    if (!S.sb) { box.innerHTML = `<p class="small muted">Open this in the live app to check your inventory.</p>`; return; }
    box.innerHTML = `<p class="small muted">Checking your inventory…</p>`;
    try {
      const [{ data: mats }, inv] = await Promise.all([
        S.sb.from("fly_materials").select("part,material_text,material_id").eq("fly_id", flyId).order("sort"),
        S.user ? S.sb.from("inventory").select("material_id,quantity,materials(name,color)").eq("user_id", S.user.id) : Promise.resolve({ data: [] }),
      ]);
      const have = inv.data || [];
      const ids = new Set(have.filter((i) => (i.quantity ?? 1) > 0).map((i) => i.material_id));
      const names = have.map((i) => `${i.materials?.color || ""} ${i.materials?.name || ""}`.toLowerCase().trim()).filter(Boolean);
      const owned = (m) => (m.material_id && ids.has(m.material_id)) || names.some((n) => n.length > 3 && m.material_text.toLowerCase().includes(n));
      const rows = (mats || []).map((m) => `<li class="${S.user ? (owned(m) ? "have" : "need") : ""}"><b>${esc(m.part)}</b> ${esc(m.material_text)}</li>`).join("");
      const missing = S.user ? (mats || []).filter((m) => !owned(m)).length : null;
      box.innerHTML = `<ul class="mats">${rows || "<li>No materials listed.</li>"}</ul>` +
        (S.user ? `<p class="small">${missing ? `You're missing ${missing}. <a href="${H.FLYBENCH}/#fly=${flyId}" target="_blank" rel="noopener">Buy links in Fly Bench</a>` : "You have everything to tie this."}</p>`
                : `<p class="small muted">Sign in to compare with your inventory.</p>`);
    } catch { box.innerHTML = `<p class="small muted">Couldn't reach Fly Bench right now.</p>`; }
  }

  /* ---------- views ---------- */
  function viewScan() {
    const m = S.measure;
    const step1 = `
      <section class="card hm-hero">
        <div class="heroart">${H.art(H.taxon("heptageniidae"), { padTone: 0.6 })}</div>
        <h2>What's in the water?</h2>
        <p class="muted">Flip a few rocks or kick the bottom upstream of a net. Drop the bugs into a white tray or flat dish over a <a href="${GRID_URL}" target="_blank" rel="noopener">printed mm grid</a> and shoot straight down. <a href="#hm-gear" id="hm-gearlink">Need cups or vials?</a></p>
        <div class="row wrap gap">
          <label class="btn big file">${svg("scan")} Take photo<input type="file" accept="image/*" capture="environment" id="hm-cam"></label>
          <label class="btn alt big file">Choose photo<input type="file" accept="image/*" id="hm-pick"></label>
        </div>
        <div class="grid3">
          <label>Region<select id="hm-region">${H.REGIONS.map((r) => `<option value="${r.id}" ${r.id === S.region ? "selected" : ""}>${esc(r.name)}</option>`).join("")}</select></label>
          <label>Month<select id="hm-month">${H.MONTHS.map((n, i) => `<option value="${i + 1}" ${i + 1 === S.month ? "selected" : ""}>${n}</option>`).join("")}</select></label>
          <label>Water<select id="hm-water">${WATER.map(([v, n]) => `<option value="${v}" ${v === S.water ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        </div>
        ${navigator.geolocation && S.sb ? `<button class="btn ghost sm" id="hm-gps">Use my location for region</button>` : ""}
      </section>`;
    if (!S.photo) return step1 + condCard() + `<button class="btn alt wide" id="hm-skipphoto">No photo? Use the field key</button>` + (S.keyOnly ? keyCard() : "") + resultCard() + tipsCard() + gearCard();
    const prompt = m.mode === "scale" ? `<b>Step 1 of 2:</b> tap two grid lines <b>${m.gridMm} mm</b> apart.`
      : m.mode === "bug" ? `<b>Step 2 of 2:</b> tap the bug's head, then the end of its abdomen (skip the tails).`
      : `Body length: <b>${m.mm.toFixed(1)} mm</b> → hook size <b>#${H.hookFor(m.mm).size}</b> (${H.hookFor(m.mm).style}).`;
    const measure = `
      <section class="card" id="hm-measure">
        <div class="row"><h2 class="grow">Measure it</h2>
          <select id="hm-grid" aria-label="Grid square size" class="mini"><option value="5" ${m.gridMm == 5 ? "selected" : ""}>5 mm grid</option><option value="10" ${m.gridMm == 10 ? "selected" : ""}>10 mm grid</option><option value="25.4" ${m.gridMm == 25.4 ? "selected" : ""}>1 inch grid</option></select></div>
        <p class="small">${prompt}</p>
        <div class="canvaswrap ${S.measure.zoom > 1 ? "zoomed" : ""}"><canvas id="hm-canvas" aria-label="Your photo; tap to measure"></canvas></div>
        <div class="row wrap gap">
          <button class="btn alt sm" id="hm-zoom">${m.zoom > 1 ? "Fit" : "Zoom 2×"}</button>
          <button class="btn alt sm" id="hm-remeasure">Start over</button>
          <span class="grow"></span>
          <label class="inline small">or type length <input type="number" id="hm-mm" min="1" max="150" step="0.5" inputmode="decimal" value="${m.mm ? m.mm.toFixed(1) : ""}"> mm</label>
        </div>
      </section>`;
    const ident = `
      <section class="card">
        <h2>Identify it</h2>
        <p class="small muted">Photo ID reads tails, gills, wing pads and body shape. If it isn't sure, it says so.${!S.pro && (S.sb || B) && S.freeLeft != null ? ` <b>${S.freeLeft} of ${B?.CFG.freeScans ?? 3} free scans left this month.</b>` : ""}</p>
        <div class="row wrap gap">
          <button class="btn brass" id="hm-ai" ${S.busy ? "disabled" : ""}>${S.busy === "ai" ? "Looking closely…" : "Identify from photo"}</button>
          <button class="btn alt" id="hm-keybtn">Use the field key</button>
        </div>
      </section>`;
    return step1 + measure + condCard() + ident + (S.keyOpen ? keyCard() : "") + resultCard();
  }
  function tipsCard() {
    return `<section class="card tips"><h3>Better photos, better IDs</h3><ul>
      <li><b>Flat beats round.</b> A curved vial distorts the bug. Use a flat dish or a white tray.</li>
      <li><b>Put a scale in it.</b> A mm grid under the dish gives true size and the right hook.</li>
      <li><b>Shoot from above</b>, in shade, with an inch or so of water so legs and gills float out.</li>
      <li><b>Get close</b> and tap to focus; crop later. Several bugs in one shot is fine.</li></ul></section>`;
  }
  function keyCard() {
    const node = H.KEY[S.keyAt];
    const crumbs = S.keyTrail.map((k, i) => `<button class="chip" data-crumb="${i}">${esc(k.label)}</button>`).join("");
    return `<section class="card" id="hm-key"><div class="row"><h2 class="grow">Field key</h2><button class="btn ghost sm" id="hm-keyclose">Close</button></div>
      ${crumbs ? `<div class="crumbs">${crumbs}</div>` : ""}
      <p class="q">${esc(node.q)}</p>${node.help ? `<p class="small muted">${esc(node.help)}</p>` : ""}
      <div class="answers">${node.a.map(([label, to], i) => {
        const t = H.taxon(to);
        return `<button class="answer" data-ans="${i}">${t ? `<span class="mini-art">${H.art(t)}</span>` : ""}<span>${esc(label)}</span></button>`;
      }).join("")}</div></section>`;
  }
  function resultCard() {
    const t = taxon(); if (!t) return "";
    const h = hook(), pf = pickFlies(t), hl = hatchLine(t), ss = stageSet(t);
    const conf = { high: "Confident", medium: "Likely", low: "Best guess", key: "From the field key", picked: "Picked from the guide" }[S.id.confidence] || "";
    const padTone = { early: 0.2, mid: 0.5, dark: 0.92, pupa: 0.6 }[S.stage] ?? 0.35;
    const flyRow = (f) => `<li class="fly"><div class="grow"><a href="${H.flyUrl(f)}" data-open="${f.id}" target="_blank" rel="noopener"><b>${esc(f.name)}</b></a>${f.note ? ` <span class="small muted">· ${esc(f.note)}</span>` : ""}
        <div class="small muted">#${h ? h.size : "?"} · ${esc(S.color)}</div><div class="matbox" data-fly="${f.id}"></div></div>
        <div class="col"><a class="btn sm" href="${H.flyUrl(f)}" data-open="${f.id}" target="_blank" rel="noopener">Recipe</a><button class="btn alt sm" data-mats="${f.id}">Materials</button></div></li>`;
    return `${(S.found || []).length > 1 ? `<section class="card">${foundList()}</section>` : ""}<section class="card result" id="hm-result">
      <div class="badge ${S.id.confidence}">${esc(conf)}</div>
      <div class="resart">${H.art(t, { color: S.color, padTone })}</div>
      <h2>${esc(t.name)}</h2>
      <p class="sub">${esc(t.common)} · <i>${esc(t.sci)}</i></p>
      ${S.id.features.length ? `<p class="small"><b>Seen in your photo:</b> ${S.id.features.map(esc).join("; ")}</p>` : `<ul class="traits">${t.traits.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`}
      ${S.id.alts.length ? `<p class="small">Could also be: ${S.id.alts.map((a) => `<button class="chip" data-alt="${a.taxon_id}">${esc(H.taxon(a.taxon_id).name)}</button>`).join(" ")}</p>` : ""}
      ${S.id.tip ? `<p class="small muted">${esc(S.id.tip)}</p>` : ""}
      ${lengthMm() && (lengthMm() > t.size[1] * 1.4 || lengthMm() < t.size[0] * 0.6) ? `<p class="warn">You measured ${lengthMm().toFixed(1)} mm, but this bug is usually ${t.size[0]}–${t.size[1]} mm. Check the grid size and measurement, or the ID.</p>` : ""}
      <div class="facts">
        <div><span>Hook</span><b>${h ? "#" + h.size : "—"}</b><small>${h ? esc(h.style) + (h.est ? " · typical size, not measured" : ` · ${h.mm.toFixed(1)} mm`) : ""}</small></div>
        <div><span>Typical size</span><b>${t.size[0]}–${t.size[1]} mm</b><small>${esc(t.where)}</small></div>
        <div class="hatch ${hl.cls}"><span>Hatch</span><b>${hl.cls === "ok" ? "In season" : hl.cls === "soon" ? "Coming soon" : "Off season"}</b><small>${esc(hl.text)}</small></div>
      </div>
      <div class="explain"><div><h3>The hatch</h3><p class="small">${esc(t.hatchHow)}</p></div><div><h3>How fish react</h3><p class="small">${esc(t.fishReact)}</p></div></div>
      <h3>Stage</h3>
      <div class="chips">${STAGES[ss].map(([v, n, d]) => `<button class="chip ${S.stage === v ? "on" : ""}" data-stage="${v}" title="${esc(d)}">${esc(n)}</button>`).join("")}</div>
      <p class="small muted">${esc((STAGES[ss].find((x) => x[0] === S.stage) || [])[2] || "")}</p>
      <h3>Body color</h3>
      <div class="swatches">${Object.entries(H.COLORS).map(([n, c]) => `<button class="sw ${S.color === n ? "on" : ""}" data-color="${n}" style="--c:${c}" aria-label="${n}" title="${n}"></button>`).join("")}<span class="small">${esc(S.color)}</span></div>
      <h3>${esc(pf.firstLabel)}</h3><ul class="flies">${pf.first.map(flyRow).join("")}</ul>
      ${pf.backup.length && pf.backupLabel ? `<h3>${esc(pf.backupLabel)}</h3><ul class="flies">${pf.backup.slice(0, 3).map(flyRow).join("")}</ul>` : ""}
      <h3>Adjusted for today</h3>${condResult(h)}
      <h3>How to fish it</h3><ul class="traits">${tactic(t).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <label class="small">Note (optional)<input id="hm-note" placeholder="River, spot, water temp…"></label>
      <div class="row wrap gap"><button class="btn brass" id="hm-save">Save to log</button><button class="btn alt" id="hm-new">Scan another</button></div>
    </section>`;
  }
  function foundList() {
    const total = S.found.reduce((a, b) => a + (+b.count || 1), 0);
    return `<div class="found"><h3>Found in your photo <span class="small muted">${S.found.length} kinds, about ${total} bugs</span></h3>
      <ol>${S.found.map((b, i) => { const t = H.taxon(b.taxon_id), on = b.taxon_id === S.id.taxon, hl = hatchLine(t);
        const st = b.stage === "pupa" ? "pupa" : b.wing_pads === "dark" ? "hatching soon" : b.wing_pads === "darkening" ? "maturing" : "";
        return `<li class="${on ? "on" : ""}"><button class="frow" data-found="${i}" aria-expanded="${on}"><span class="mini-art">${H.art(t, { color: H.COLORS[b.color] ? b.color : t.colors[0], padTone: b.wing_pads === "dark" ? 0.9 : 0.3 })}</span>
          <span class="grow"><b>${esc(t.name)}</b> <span class="small muted">× ${esc(b.count || 1)}</span><span class="small muted d">${esc(t.common)}${b.length_mm ? ` · ${(+b.length_mm).toFixed(0)} mm` : ""}${st ? " · " + st : ""}${b.confidence === "low" ? " · unsure" : ""}</span></span></button>
          <details ${on ? "" : ""}><summary class="small">Hatch and how fish react</summary><p class="small"><b>Hatch:</b> ${esc(t.hatchHow)} <i>${esc(hl.text)}</i></p><p class="small"><b>Fish:</b> ${esc(t.fishReact)}</p></details></li>`; }).join("")}</ol>
      <p class="small muted">Tap a bug to see its flies.</p></div>`;
  }
  /* ---------- Hatch Match Pro paywall ---------- */
  function paywall(reason) {
    if (S.sb && !S.user) { if (opts.requireUser) return opts.requireUser(); S.view = "account"; render(); return toast("Sign in first, then you can upgrade."); }
    S.paywall = reason || "manual"; render();
    B?.loadPrices().then(() => { if (S.paywall) render(); });
  }
  const REASON = {
    scans: () => `You've used your ${B?.CFG.freeScans ?? 3} free photo IDs this month.`,
    clarity: () => "Reading the water from a photo is part of Pro.",
    adjust: () => "See the flies tuned to today's water.",
    materials: () => "Check every fly against the materials on your bench.",
    log: () => "Keep a log of every sample.",
    manual: () => "", manage: () => "",
  };
  function payHtml() {
    if (!S.paywall) return "";
    const cfg = B?.CFG || { fallbackPrices: { monthly: "$2.99", annual: "$19.99" }, trialDays: 7, freeScans: 3 };
    const plat = B ? B.platform() : "web";
    if (S.pro) {
      const st = B?.state || {};
      const when = st.expiresAt ? new Date(st.expiresAt).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }) : "";
      return `<div class="hm-pay" role="dialog" aria-modal="true" aria-labelledby="hmPayT"><div class="hm-paycard"><button class="x" data-payclose aria-label="Close">×</button>
        <h2 id="hmPayT">You're on Hatch Match Pro</h2>
        <p>${st.periodType === "TRIAL" ? "Free trial" : "Subscription"}${when ? ` · ${st.willRenew === false ? "ends" : "renews"} ${esc(when)}` : ""}${st.store ? ` · ${esc({ APP_STORE: "App Store", PLAY_STORE: "Google Play", RC_BILLING: "card", STRIPE: "card" }[st.store] || st.store)}` : ""}</p>
        <button class="btn brass wide" id="hm-manage">Manage subscription</button>
        <div class="row center"><button class="btn ghost sm" id="hm-restore">Restore purchases</button></div></div></div>`;
    }
    const pr = B?.state.prices || {};
    const pm = pr.monthly || cfg.fallbackPrices.monthly, pa = pr.annual || cfg.fallbackPrices.annual;
    const num = (x) => parseFloat(String(x).replace(/[^0-9.]/g, ""));
    const save = num(pm) > 0 && num(pa) > 0 ? Math.round((1 - num(pa) / (num(pm) * 12)) * 100) : 0;
    const trial = cfg.trialDays && pr.trial !== false;
    const price = S.plan === "annual" ? `${pa} a year` : `${pm} a month`;
    const store = plat === "ios" ? "Apple ID" : plat === "android" ? "Google Play account" : "card";
    const where = plat === "ios" ? "your App Store account settings" : plat === "android" ? "Google Play → Subscriptions" : "Hatch Match → Subscription, or from the link in your receipt email";
    const canBuy = B ? B.canBuy() : false;
    const why = (REASON[S.paywall] || REASON.manual)();
    return `<div class="hm-pay" role="dialog" aria-modal="true" aria-labelledby="hmPayT"><div class="hm-paycard"><button class="x" data-payclose aria-label="Close">×</button>
      <div class="payart">${H.art(H.taxon("baetidae"), { padTone: 0.9 })}</div>
      ${why ? `<p class="why">${esc(why)}</p>` : ""}
      <h2 id="hmPayT">Hatch Match Pro</h2>
      <p class="small muted">Know what's hatching and tie the right fly, every trip.</p>
      <ul class="benefits">
        <li><b>Unlimited photo IDs</b> of every bug in the tray (free: ${cfg.freeScans} a month)</li>
        <li><b>Flies tuned to today</b>: size, color and patterns for the weather, light, clarity, flow and water temperature</li>
        <li><b>Read the water</b>: clarity and light from a photo</li>
        <li><b>Materials check</b> against your Fly Bench inventory, with buy links for what's missing</li>
        <li><b>Sample log</b> synced across your devices: your own hatch chart</li></ul>
      <div class="plans" role="radiogroup" aria-label="Plan">
        <button class="plan ${S.plan === "annual" ? "on" : ""}" data-plan="annual" role="radio" aria-checked="${S.plan === "annual"}"><b>Yearly</b><span>${esc(pa)} / year</span>${save > 0 ? `<em>Save ${save}%</em>` : ""}</button>
        <button class="plan ${S.plan === "monthly" ? "on" : ""}" data-plan="monthly" role="radio" aria-checked="${S.plan === "monthly"}"><b>Monthly</b><span>${esc(pm)} / month</span></button></div>
      <button class="btn brass wide" id="hm-buy" ${canBuy && !S.buying ? "" : "disabled"}>${!canBuy ? "Coming soon" : S.buying ? "Opening checkout…" : trial ? `Try ${cfg.trialDays} days free` : "Subscribe"}</button>
      <p class="fine">${trial ? `${cfg.trialDays}-day free trial, then ${esc(price)}. ` : `${esc(price)}. `}Charged to your ${store}${trial ? " when the trial ends" : " when you confirm"}. Renews automatically until you cancel; cancel at least 24 hours before the renewal date in ${where}.${!canBuy ? " Upgrades aren't open on this device yet." : ""}</p>
      <div class="row center"><button class="btn ghost sm" id="hm-restore">Restore purchases</button><a class="small" href="https://app.flytyingrecipes.org/terms.html" target="_blank" rel="noopener">Terms</a><span class="small muted">·</span><a class="small" href="https://app.flytyingrecipes.org/privacy.html" target="_blank" rel="noopener">Privacy</a></div>
      <p class="small muted center">Free forever: the bug guide, field key, gear links and ${cfg.freeScans} photo IDs a month.</p></div></div>`;
  }

  function viewGuide() {
    const q = S.guideQ.toLowerCase();
    const list = H.TAXA.filter((t) => (!S.guideGroup || t.group === S.guideGroup) && (!q || [t.name, t.common, t.sci, ...t.traits].join(" ").toLowerCase().includes(q)));
    return `<section class="card"><h2>Bug guide</h2><p class="small muted">${H.TAXA.length} groups of trout and panfish food, with the flies that match them.</p>
      <input type="search" id="hm-gq" placeholder="Search: tails, green, case, Baetis…" value="${esc(S.guideQ)}">
      <div class="chips">${[["", "All"], ...Object.entries(H.GROUPS).map(([k, g]) => [k, g.name])].map(([k, n]) => `<button class="chip ${S.guideGroup === k ? "on" : ""}" data-group="${k}">${esc(n)}</button>`).join("")}</div></section>
      ${list.map((t) => `<article class="card gitem"><div class="gart">${H.art(t)}</div><div class="grow"><h3>${esc(t.name)}</h3><p class="sub">${esc(t.common)} · ${t.size[0]}–${t.size[1]} mm</p>
        <p class="small">${esc(t.traits[0])}. ${esc(t.traits[1] || "")}.</p>
        <details><summary class="small">Hatch and how fish react</summary><p class="small"><b>Hatch:</b> ${esc(t.hatchHow)}</p><p class="small"><b>Fish:</b> ${esc(t.fishReact)}</p></details>
        <p class="small">${t.flies.slice(0, 3).map((f) => `<a href="${H.flyUrl(f)}" data-open="${f.id}" target="_blank" rel="noopener">${esc(f.name)}</a>`).join(" · ")}</p>
        <button class="btn alt sm" data-use="${t.id}">Use this ID</button></div></article>`).join("") || `<p class="muted">Nothing matches that search.</p>`}${gearCard()}`;
  }
  function viewLog() {
    const all = [...S.samples];
    const cloudOnly = S.cloud.filter((c) => !all.some((l) => Math.abs(new Date(l.at) - new Date(c.taken_at)) < 2000));
    cloudOnly.forEach((c) => all.push({ id: "c" + c.id, at: c.taken_at, taxon: c.taxon_id, stage: c.stage, color: c.color, mm: c.length_mm, hook: c.hook_size, water: c.water_type, region: c.region, note: c.notes, cloud: true }));
    all.sort((a, b) => b.at.localeCompare(a.at));
    const upsell = locked() ? `<section class="card locked"><p><b>Save every sample with Hatch Match Pro.</b> Your log keeps the bugs, sizes, conditions and flies from each trip, synced across your devices. Over a season it becomes your own hatch chart.</p><button class="btn brass sm" data-pay="log">See Pro</button></section>` : "";
    const signHint = S.embedded && !S.user ? `<p class="small muted">Sign in to keep samples in your account across devices.</p>` : "";
    if (!all.length) return upsell + `<section class="card empty">${signHint}<h2>Your sample log</h2><p class="muted">Each bug you save shows up here with the date, size and the flies it called for. Over a season it becomes your own hatch chart for the rivers you fish.</p><button class="btn brass" data-view="scan">Scan a bug</button></section>`;
    const counts = {}; all.forEach((s) => (counts[s.taxon] = (counts[s.taxon] || 0) + 1));
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return upsell + `<section class="card"><h2>Your sample log</h2><p class="small muted">${all.length} sample${all.length > 1 ? "s" : ""}. Most found: ${top.map(([id, n]) => `${esc(H.taxon(id)?.name || id)} (${n})`).join(", ")}.</p></section>` +
      all.map((s) => { const t = H.taxon(s.taxon); if (!t) return "";
        return `<article class="card logitem">${s.thumb ? `<img src="${s.thumb}" alt="">` : `<div class="gart">${H.art(t, { color: s.color })}</div>`}
        <div class="grow"><h3>${esc(t.name)}</h3><p class="small muted">${new Date(s.at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })} · ${s.mm ? (+s.mm).toFixed(1) + " mm · " : ""}${s.hook ? "#" + esc(s.hook) + " · " : ""}${esc((WATER.find((w) => w[0] === s.water) || [, ""])[1])}${s.cloud ? " · synced" : ""}</p>
        ${s.note ? `<p class="small">${esc(s.note)}</p>` : ""}</div>${s.cloud ? "" : `<button class="btn ghost sm" data-del="${esc(s.id)}" aria-label="Delete sample">Delete</button>`}</article>`; }).join("");
  }
  function viewAccount() {
    if (!S.sb) return `<section class="card"><h2>Account</h2><p class="muted">Sign-in, photo ID and cloud sync run in the live app at hatch.flytyingrecipes.org. This preview runs the field key, measuring and the guide on this device.</p></section>`;
    if (S.user) return `<section class="card"><h2>Signed in</h2><p>${esc(S.user.email)}</p><p class="small muted">Same account as Fly Bench, so your inventory and recipes come along.</p><button class="btn alt" id="hm-out">Sign out</button></section>`;
    return `<section class="card"><h2>Sign in</h2><p class="small muted">Use your Fly Bench account. New here? Create one; it works in every Tie &amp; Tide app.</p>
      <form id="hm-auth" class="stack"><label>Email<input type="email" name="email" required autocomplete="email"></label>
      <label>Password<input type="password" name="password" required minlength="6" autocomplete="current-password"></label>
      <div class="row wrap gap"><button class="btn brass" name="go" value="in">Sign in</button><button class="btn alt" name="go" value="up">Create account</button></div></form></section>`;
  }

  function render() {
    const v = S.view;
    const body = v === "guide" ? viewGuide() : v === "log" ? viewLog() : v === "account" ? viewAccount() : viewScan();
    const views = S.embedded ? [["scan", "Scan"], ["guide", "Bug guide"], ["log", "My samples"]] : [["scan", "Scan"], ["guide", "Bug guide"], ["log", "Log"], ["account", "Account"]];
    if (S.embedded) {
      el.innerHTML = `<div class="hm-head"><div class="grow"><h2>Hatch Match ${S.pro ? `<span class="pro">Pro</span>` : ""}</h2><p class="small muted">Photograph the bugs, tie what they're eating.</p></div>
          ${B ? `<button class="btn ${S.pro ? "alt" : "brass"} sm" data-pay="${S.pro ? "manage" : "manual"}">${S.pro ? "Subscription" : "Go Pro"}</button>` : ""}</div>
        <div class="seg hm-seg">${views.map(([k, n]) => `<button class="${v === k ? "on" : ""}" data-view="${k}">${n}</button>`).join("")}</div>
        ${body}${S.msg ? `<div class="toast" role="status">${esc(S.msg)}</div>` : ""}${payHtml()}`;
      bind(); if (v === "scan" && S.photo) requestAnimationFrame(drawCanvas); return;
    }
    el.innerHTML = `${S.embedded ? "" : `<header class="top"><div class="brand"><h1>Hatch Match</h1><div class="sub">Tie &amp; Tide · Fly Bench</div></div>
        <button id="hm-acct">${S.user ? "Account" : "Sign in"}</button></header>`}
      <main>${body}</main>
      ${S.msg ? `<div class="toast" role="status">${esc(S.msg)}</div>` : ""}${payHtml()}
      <nav class="tabs">${views.map(([k, n]) =>
        `<button class="${v === k ? "on" : ""}" data-view="${k}">${svg(k === "account" ? "user" : k)}<span>${n}</span></button>`).join("")}</nav>`;
    bind();
    if (v === "scan" && S.photo) requestAnimationFrame(drawCanvas);
  }

  function bind() {
    const $ = (s) => el.querySelector(s), on = (s, ev, f) => { const n = $(s); if (n) n.addEventListener(ev, f); };
    el.querySelectorAll("[data-view]").forEach((b) => b.addEventListener("click", () => { set({ view: b.dataset.view }); if (b.dataset.view === "log") loadCloud(); window.scrollTo(0, 0); }));
    on("#hm-acct", "click", () => set({ view: "account" }));
    on("#hm-cam", "change", (e) => loadPhoto(e.target.files[0]));
    on("#hm-pick", "change", (e) => loadPhoto(e.target.files[0]));
    on("#hm-region", "change", (e) => { S.region = e.target.value; store.set("region", S.region); render(); });
    on("#hm-month", "change", (e) => set({ month: +e.target.value }));
    on("#hm-water", "change", (e) => { S.water = e.target.value; store.set("water", S.water); render(); });
    on("#hm-gps", "click", () => navigator.geolocation.getCurrentPosition((p) => { S.region = H.regionFromLatLng(p.coords.latitude, p.coords.longitude); store.set("region", S.region); toast("Region set to " + regionName()); }, () => toast("Location is off. Pick your region from the list.")));
    on("#hm-skipphoto", "click", () => set({ keyOnly: true, keyOpen: true }));
    on("#hm-canvas", "pointerdown", onCanvasTap);
    on("#hm-grid", "change", (e) => { S.measure = { mode: "scale", pts: [], gridMm: +e.target.value, mm: null, zoom: S.measure.zoom }; render(); });
    on("#hm-zoom", "click", () => { S.measure.zoom = S.measure.zoom > 1 ? 1 : 2; render(); });
    on("#hm-remeasure", "click", () => { S.measure = { mode: "scale", pts: [], gridMm: S.measure.gridMm, mm: null, zoom: S.measure.zoom }; render(); });
    on("#hm-mm", "change", (e) => { const v = parseFloat(e.target.value); S.measure.mm = v > 0 ? v : null; if (v > 0) S.measure.mode = "done"; render(); });
    on("#hm-ai", "click", aiIdentify);
    on("#hm-keybtn", "click", () => { set({ keyOpen: true }); setTimeout(() => $("#hm-key")?.scrollIntoView({ behavior: "smooth" }), 40); });
    on("#hm-keyclose", "click", () => set({ keyOpen: false, keyOnly: false }));
    el.querySelectorAll("[data-ans]").forEach((b) => b.addEventListener("click", () => {
      const [label, to] = H.KEY[S.keyAt].a[+b.dataset.ans];
      S.keyTrail.push({ at: S.keyAt, label });
      if (H.KEY[to]) set({ keyAt: to }); else { S.keyAt = "start"; S.keyTrail = []; choose(to, "key"); }
    }));
    el.querySelectorAll("[data-crumb]").forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.crumb; S.keyAt = S.keyTrail[i].at; S.keyTrail = S.keyTrail.slice(0, i); render(); }));
    el.querySelectorAll("[data-alt]").forEach((b) => b.addEventListener("click", () => { const prev = S.id; choose(b.dataset.alt, "picked"); S.id.alts = [{ taxon_id: prev.taxon }]; render(); }));
    el.querySelectorAll("[data-found]").forEach((b) => b.addEventListener("click", () => selectFound(+b.dataset.found)));
    el.querySelectorAll("[data-stage]").forEach((b) => b.addEventListener("click", () => set({ stage: b.dataset.stage })));
    el.querySelectorAll("[data-color]").forEach((b) => b.addEventListener("click", () => set({ color: b.dataset.color })));
    el.querySelectorAll("[data-mats]").forEach((b) => b.addEventListener("click", () => checkMaterials(+b.dataset.mats, el.querySelector(`.matbox[data-fly="${b.dataset.mats}"]`))));
    if (opts.openFly) el.querySelectorAll("[data-open]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); opts.openFly(+a.dataset.open); }));
    on("#hm-gearlink", "click", (e) => { e.preventDefault(); const g = $("#hm-gear"); if (g) g.scrollIntoView({ behavior: "smooth" }); else { set({ view: "guide" }); setTimeout(() => $("#hm-gear")?.scrollIntoView(), 50); } });
    el.querySelectorAll("[data-pay]").forEach((b) => b.addEventListener("click", () => paywall(b.dataset.pay)));
    el.querySelectorAll("[data-payclose]").forEach((b) => b.addEventListener("click", () => set({ paywall: null })));
    on(".hm-pay", "click", (e) => { if (e.target.classList.contains("hm-pay")) set({ paywall: null }); });
    el.querySelectorAll("[data-plan]").forEach((b) => b.addEventListener("click", () => set({ plan: b.dataset.plan })));
    on("#hm-buy", "click", async () => { if (!B) return; S.buying = true; render(); const ok = await B.purchase(S.plan); S.buying = false; if (ok) S.paywall = null; render(); });
    on("#hm-restore", "click", async () => { await B?.restore(); render(); });
    on("#hm-manage", "click", () => B?.manage());
    on("#hm-wx", "click", fetchWeather);
    on("#hm-clarq", "click", () => { S.cond.clarQ = !S.cond.clarQ; render(); });
    el.querySelectorAll("[data-clarans]").forEach((b) => b.addEventListener("click", () => {
      Object.assign(S.cond, { clarity: b.dataset.clarans, userClarity: true, clarQ: false, clarNote: "Clarity set from how far you can see into the water." });
      store.set("clarity", S.cond.clarity); render();
    }));
    on("#hm-clarphoto", "change", (e) => clarityFromPhoto(e.target.files[0]));
    el.querySelectorAll("[data-cond]").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.cond; S.cond[k] = S.cond[k] === b.dataset.val && k === "sky" ? "" : b.dataset.val;
      if (b.dataset.user) S.cond.userClarity = true;
      if (b.dataset.ulight) S.cond.userLight = true;
      if (k === "clarity" || k === "flow") store.set(k, S.cond[k]); render();
    }));
    on("#hm-wt", "change", (e) => { const v = parseInt(e.target.value, 10); S.cond.waterF = Number.isFinite(v) ? v : null; render(); });
    on("#hm-save", "click", saveSample);
    on("#hm-new", "click", () => { S.photo = null; S.id = null; S.keyOpen = false; S.keyOnly = false; canvasImg = null; render(); window.scrollTo(0, 0); });
    on("#hm-gq", "input", (e) => { S.guideQ = e.target.value; const pos = e.target.selectionStart; render(); const n = $("#hm-gq"); n.focus(); n.setSelectionRange(pos, pos); });
    el.querySelectorAll("[data-group]").forEach((b) => b.addEventListener("click", () => set({ guideGroup: b.dataset.group })));
    el.querySelectorAll("[data-use]").forEach((b) => b.addEventListener("click", () => { S.view = "scan"; S.keyOnly = !S.photo; choose(b.dataset.use, "picked"); }));
    el.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => { S.samples = S.samples.filter((s) => s.id !== b.dataset.del); store.set("samples", S.samples); render(); }));
    on("#hm-out", "click", async () => { await S.sb.auth.signOut(); S.user = null; S.cloud = []; render(); });
    on("#hm-auth", "submit", async (e) => {
      e.preventDefault(); const f = new FormData(e.target); const up = e.submitter?.value === "up";
      const creds = { email: f.get("email"), password: f.get("password") };
      const { data, error } = up ? await S.sb.auth.signUp(creds) : await S.sb.auth.signInWithPassword(creds);
      if (error) return toast(error.message);
      if (up && !data.session) return toast("Check your email to confirm, then sign in.");
      S.user = data.user; S.view = "scan"; toast("Signed in."); loadCloud();
    });
  }

  addEventListener("keydown", (e) => { if (e.key === "Escape" && S.paywall && el.isConnected) set({ paywall: null }); });
  addEventListener("resize", () => S.photo && S.view === "scan" && el.isConnected && drawCanvas());
  render();
  return {
    attach(newEl) { el = newEl; el.classList.add("hm"); render(); },
    setUser(u) { S.user = u; if (u) loadCloud(); else S.cloud = []; render(); },
    show(view) { set({ view }); },
    paywall,
  };
}
