// Builds the public, search-engine-friendly recipe pages from the shared recipes in Supabase.
//   node tools/build-pages.mjs            -> fetches live data (publishable key, public rows only)
//   node tools/build-pages.mjs data.json  -> uses a saved copy (for testing)
// Writes (run tools/build-hatch.mjs first for the /hatch/ pages): fly/index.html, fly/<slug>/index.html, fish/<slug>/index.html, howto/, sitemap.xml, robots.txt
import * as SHOP from "./shop-links.mjs";
import fs from "node:fs";
import path from "node:path";

const SITE = "https://app.flytyingrecipes.org";
const SUPABASE_URL = "https://rkxzfzzjzrnkiyopbdke.supabase.co";
const SUPABASE_KEY = "sb_publishable_ypQ91HrykMCwgI59OCRFYg_MFGOgzi9";
const FORECAST = "https://fishforecast.net";
const FC_SP = {1:"redfish",2:"trout",3:"flounder",4:"blackdrum",5:"sheepshead",6:"pompano",7:"whiting",8:"snook",9:"tarpon",10:"cobia",11:"jack",13:"spanish",14:"bluefish",15:"bass",16:"bream",17:"redear",18:"bream",19:"crappie",20:"catfish",21:"rainbow",22:"brown",23:"brook",25:"pike",26:"smallmouth",27:"carp",28:"shad",29:"striper",30:"bonefish",31:"permit"};
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
await import(new URL("../flycats.js", import.meta.url)); // sets globalThis.FlyCats
const FC = globalThis.FlyCats;

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const slug = s => String(s || "").replace(/ \(.+\)/, "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const clip = (s, n = 155) => { s = String(s).trim(); if (s.length <= n) return s; const c = s.slice(0, n - 1); return c.slice(0, c.lastIndexOf(" ")).replace(/[\s,;:.—-]+$/, "") + "…"; };
const GUIDES = JSON.parse(fs.readFileSync(new URL("./guides.json", import.meta.url), "utf8")); // hand-written extras for the most searched flies
const short = n => String(n || "").replace(/ \(.+\)/, "");

async function getData() {
  if (process.argv[2]) return JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const h = { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` };
  const q = async (p) => { const r = await fetch(`${SUPABASE_URL}/rest/v1/${p}`, { headers: h }); if (!r.ok) throw new Error(`${p}: ${r.status} ${await r.text()}`); return r.json(); };
  // The server returns at most 1,000 rows per request, so read the recipes in pages.
  const flies = [];
  for (let from = 0; ; from += 1000) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/flies?is_public=eq.true&select=id,name,fly_type,water_type,hook_sizes,difficulty,description,fishing_tips,imitates,hatch,youtube_url,photo_url,photo_credit,photo_source_url,photo_license_url,creator_name,creator_url,updated_at,cover_photo_path,is_starter,author_id,fly_materials(part,material_text,sort),fly_steps(step_no,instruction,youtube_url,photo_path,thread_pos,thread_from),fly_species(species_id)&order=id`, { headers: { ...h, Range: `${from}-${from + 999}`, "Range-Unit": "items" } });
    if (!r.ok) throw new Error(`flies: ${r.status} ${await r.text()}`);
    const page = await r.json(); flies.push(...page); if (page.length < 1000) break;
  }
  const species = await q("species?select=id,common_name,scientific_name,water_type,group_name,sort_order&order=sort_order");
  return { flies, species };
}

const ytId = u => { try { const x = new URL(u); if (x.hostname.includes("youtu.be")) return x.pathname.slice(1); return x.searchParams.get("v") || (x.pathname.match(/\/(shorts|embed|live)\/([\w-]+)/) || [])[2] || null; } catch { return null; } };
const storage = p => `${SUPABASE_URL}/storage/v1/object/public/fly-photos/${p.split("/").map(encodeURIComponent).join("/")}`;
function photo(f) {
  if (f.cover_photo_path) return { url: storage(f.cover_photo_path), credit: "" };
  if (f.photo_url) {
    const url = f.photo_url.replace(/width=\d+/, "width=1200");
    if (/^Illustration/i.test(f.photo_credit || "")) return { url, credit: "Illustration by Fly Bench showing the general look of the pattern." };
    const who = esc((f.photo_credit || "").replace(/, (CC .*|public domain)$/i, "")), lic = esc(((f.photo_credit || "").match(/CC [^,]+$/) || ["public domain"])[0]);
    return { url, credit: `Photo: ${f.photo_source_url ? `<a href="${esc(f.photo_source_url)}" rel="noopener">${who}</a>` : who}, ${f.photo_license_url ? `<a href="${esc(f.photo_license_url)}" rel="noopener">${lic}</a>` : lic}, via Wikimedia Commons. Example of the pattern, not tied by Fly Bench.` };
  }
  const id = ytId(f.youtube_url) || ytId((f.fly_steps || []).find(s => s.youtube_url)?.youtube_url);
  if (id) return { url: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, credit: "Video thumbnail from YouTube." };
  return null;
}

const CSS = `:root{--navy:#182241;--slate:#536c7c;--sea:#7b949c;--cream:#fff5d9;--paper:#f7f3e8;--line:#e3ddcc;--muted:#5b6b78}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--navy);font:16.5px/1.6 "Nunito Sans",system-ui,sans-serif}
a{color:var(--slate)}h1,h2,h3{font-family:Manrope,system-ui,sans-serif;letter-spacing:-.015em;line-height:1.2}
header{background:var(--navy);color:#fff;padding:14px 20px}header .in{max-width:860px;margin:0 auto;display:flex;align-items:center;gap:12px}
header a.brand{color:#fff;text-decoration:none;display:flex;align-items:center;gap:10px;font:800 1.1rem Manrope,sans-serif}header a.brand img{width:34px;height:34px;border-radius:9px}
header .sp{flex:1}header a.open{background:var(--cream);color:var(--navy);text-decoration:none;font-weight:800;padding:8px 16px;border-radius:999px;font-size:.9rem}
main{max-width:860px;margin:0 auto;padding:18px 20px 60px}.crumbs{font-size:.85rem;color:var(--muted);margin-bottom:6px}.crumbs a{color:var(--muted)}
h1{font-size:2.1rem;margin:4px 0 6px}.meta{color:var(--muted);margin:0 0 14px}
.hero{width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;background:#111;border-radius:20px;display:block}.credit{font-size:.8rem;color:var(--muted);margin:6px 0 16px}
.tags{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 16px}.tag{background:var(--cream);color:var(--slate);border-radius:999px;padding:4px 12px;font-weight:700;font-size:.88rem;text-decoration:none}
.card{background:#fff;border:1px solid var(--line);border-radius:20px;padding:18px 20px;margin:16px 0}.card h2{font-size:1.25rem;margin:0 0 10px}
ul.mats{list-style:none;padding:0;margin:0}ul.mats li{padding:8px 0;border-bottom:1px solid var(--line)}ul.mats li:last-child{border:0}
${SHOP.CSS}
table{width:100%;border-collapse:collapse;font-size:.95rem}th,td{text-align:left;padding:7px 8px;border-bottom:1px solid var(--line);vertical-align:top}
ol.steps{padding-left:22px;margin:0}ol.steps li{margin:0 0 12px;padding-left:4px}ol.steps img{display:block;max-width:100%;border-radius:12px;margin-top:8px}
.cta{background:var(--navy);color:#fff;border-radius:22px;padding:22px;margin:22px 0;display:flex;gap:18px;align-items:center;flex-wrap:wrap}.cta h2{color:#fff;margin:0 0 4px;font-size:1.25rem}.cta p{margin:0;color:#dfe5ee}
.btn{display:inline-block;background:var(--cream);color:var(--navy);font-weight:800;text-decoration:none;padding:12px 20px;border-radius:999px}.btn.alt{background:transparent;color:#fff;border:2px solid rgba(255,255,255,.5)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px;margin:14px 0}.fly{background:#fff;border:1px solid var(--line);border-radius:18px;overflow:hidden;text-decoration:none;color:var(--navy)}
.fly .pic{aspect-ratio:16/9;background:#1b2440 center/cover no-repeat}.fly .b{padding:10px 14px 14px}.fly h3{margin:0 0 2px;font-size:1.05rem}.fly .m{font-size:.85rem;color:var(--muted)}
.fishphoto{width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:18px;margin:6px 0 10px;display:block}
.fc{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:18px;padding:12px 16px;text-decoration:none;color:var(--navy);margin:16px 0}.fc b{display:block}.fc span{color:var(--muted);font-size:.9rem}.fc i{margin-left:auto;font-style:normal;font-size:1.6rem;color:var(--sea)}
footer{text-align:center;color:var(--muted);font-size:.85rem;padding:20px}footer a{color:var(--muted)}`;

const shell = ({ title, desc, canon, img, body, ld }) => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}"><link rel="canonical" href="${canon}">
<meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canon}">${img ? `<meta property="og:image" content="${esc(img)}"><meta name="twitter:card" content="summary_large_image">` : ""}
<meta name="theme-color" content="#182241"><link rel="icon" href="/icon-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Manrope:wght@700;800&family=Nunito+Sans:wght@400;700&display=swap" rel="stylesheet">
<style>${CSS}</style>${(ld || []).map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`).join("")}</head><body>
<header><div class="in"><a class="brand" href="/fly/"><img src="/icon-192.png" alt="">Fly Bench</a><span class="sp"></span><a class="open" href="/">Open the app</a></div></header>
<main>${body}</main>
<footer>Fly Bench by <a href="https://www.flytyingrecipes.org">Fly Tying Recipes</a> · <a href="/fly/">All recipes</a> · <a href="/howto/">How-to</a> · <a href="/tour/">Video tour</a> · <a href="/privacy.html">Privacy</a><p data-amazon-disclosure style="margin:14px auto 0;padding:0 16px;text-align:center;font-size:14px">As an Amazon Associate I earn from qualifying purchases.</p></footer></body></html>`;

const flyCard = (f) => { const p = photo(f); return `<a class="fly" href="/fly/${f.slug}/"><div class="pic" style="${p ? `background-image:url('${esc(p.url)}')` : ""}"></div><div class="b"><h3>${esc(f.name)}</h3><div class="m">${esc([f.fly_type, f.difficulty].filter(Boolean).join(" · "))}</div></div></a>`; };
const fcLink = sp => FC_SP[sp.id] ? `<a class="fc" href="${FORECAST}/#bite=${FC_SP[sp.id]}"><div><b>Are ${esc(short(sp.common_name).toLowerCase())} biting near you?</b><span>Tides, weather and the best times to fish on Fish Bite Forecast</span></div><i>›</i></a>` : "";
const cta = (f) => `<div class="cta"><div style="flex:1;min-width:220px"><h2>Tie it with Fly Bench</h2><p>Free app: check this recipe against the materials on your bench, follow it step by step at the vise, and log what you catch.</p></div><div><a class="btn" href="/#${f ? `fly=${f.id}` : ""}">${f ? "Open in Fly Bench" : "Open Fly Bench"}</a></div></div>`;

function write(rel, html) { const p = path.join(ROOT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, html); }

const { flies, species } = await getData();
const spById = new Map(species.map(s => [s.id, s]));
const used = new Set();
for (const f of flies) { let s = slug(f.name) || `fly-${f.id}`; if (used.has(s)) s += `-${f.id}`; used.add(s); f.slug = s; }
for (const s of species) s.slug = slug(s.common_name);

// clean old generated pages so deleted recipes disappear
for (const f of flies) { f.cat = FC.catOf(f); f.subs = FC.subsOf(f, f.cat); }
const catUrl = (c, sb) => `/flies/${c}/${sb ? sb + "/" : ""}`;
// "Similar flies": same name family first, then shared subcategory and fish
const COMMON = new Set("fly the and of a with black white red olive brown tan green blue purple orange pink yellow gold head bead nymph dry wet streamer midge parachute soft hackle foam crab shrimp minnow bug mini bonefish tarpon redfish bass carp crappie permit snook trout pike steelhead salmon deer hair saltwater swimming floating deep".split(" "));
const words = n => new Set(slug(n).split("-").filter(w => w.length > 2 && !COMMON.has(w)));
for (const f of flies) { f.w = words(f.name); f.spset = new Set((f.fly_species || []).map(x => x.species_id)); }
function similar(f) {
  const g = GUIDES[f.slug];
  if (g?.related) return g.related.map(x => flies.find(y => y.slug === x)).filter(Boolean);
  return flies.filter(x => x !== f).map(x => {
    let n = 0; for (const w of f.w) if (x.w.has(w)) n += 6;
    if (x.cat === f.cat) n += 2; for (const k of f.subs) if (x.subs.includes(k)) n += 2;
    let o = 0; for (const k of f.spset) if (x.spset.has(k)) o++; n += 3 * o / Math.max(1, f.spset.size, x.spset.size);
    if (x.youtube_url) n += .5; if (x.is_starter) n += .5; return [n, x];
  }).filter(x => x[0] >= 4).sort((a, b) => b[0] - a[0] || a[1].id - b[1].id).slice(0, 6).map(x => x[1]);
}
for (const d of ["fly", "fish", "flies"]) fs.rmSync(path.join(ROOT, d), { recursive: true, force: true });

const urls = [`${SITE}/fly/`], mod = new Map();
for (const f of flies) {
  const canon = `${SITE}/fly/${f.slug}/`;
  const sp = (f.fly_species || []).map(x => spById.get(x.species_id)).filter(Boolean);
  const mats = [...(f.fly_materials || [])].sort((a, b) => a.sort - b.sort);
  const steps = [...(f.fly_steps || [])].sort((a, b) => a.step_no - b.step_no);
  const p = photo(f);
  const spNames = sp.map(s => short(s.common_name));
  const desc = `${f.name} fly tying recipe: ${mats.length} materials and ${steps.length} steps.${spNames.length ? ` A ${String(f.fly_type || "fly").toLowerCase()} for ${spNames.slice(0, 4).join(", ")}.` : ""} ${f.description || ""}`.trim();
  const ld = [{
    "@context": "https://schema.org", "@type": "HowTo", name: `How to tie the ${f.name}`, description: f.description || desc, url: canon,
    ...(p ? { image: p.url } : {}), dateModified: f.updated_at,
    supply: mats.map(m => ({ "@type": "HowToSupply", name: `${m.part ? m.part + ": " : ""}${m.material_text}` })),
    tool: [{ "@type": "HowToTool", name: "Fly tying vise" }, { "@type": "HowToTool", name: "Bobbin" }, { "@type": "HowToTool", name: "Scissors" }],
    step: steps.map(s => ({ "@type": "HowToStep", position: s.step_no, text: s.instruction, url: `${canon}#step-${s.step_no}` })),
    ...(GUIDES[f.slug]?.by ? { author: { "@type": "Person", name: GUIDES[f.slug].by } } : f.creator_name ? { author: { "@type": "Person", name: f.creator_name, ...(f.creator_url ? { url: f.creator_url } : {}) } } : {}),
    publisher: { "@type": "Organization", name: "Fly Tying Recipes", url: "https://www.flytyingrecipes.org" }
  }, { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Fly recipes", item: `${SITE}/fly/` },
    { "@type": "ListItem", position: 2, name: f.name, item: canon }] }];
  const vid = ytId(f.youtube_url), G = GUIDES[f.slug] || {}, sim = similar(f);
  const yt = vid ? `<div class="card"><h2>Watch it tied</h2><div style="position:relative;padding-top:56.25%;border-radius:12px;overflow:hidden"><iframe src="https://www.youtube-nocookie.com/embed/${esc(vid)}" title="How to tie the ${esc(f.name)}" style="position:absolute;inset:0;width:100%;height:100%;border:0" loading="lazy" allowfullscreen></iframe></div><p style="margin:8px 0 0"><a href="${esc(f.youtube_url)}" rel="noopener">Open the video on YouTube</a></p></div>` : f.youtube_url ? `<p><a href="${esc(f.youtube_url)}" rel="noopener">▶ Watch it tied on YouTube</a></p>` : "";
  const body = `<div class="crumbs"><a href="/fly/">Fly recipes</a> › ${esc(f.name)}</div>
<h1>${esc(f.name)}</h1><p class="meta">${esc([f.fly_type, f.difficulty, f.hook_sizes && `Hooks ${f.hook_sizes}`, { salt: "Saltwater", fresh: "Freshwater", both: "Salt and fresh water" }[f.water_type]].filter(Boolean).join(" · "))}${G.by ? ` · Pattern by ${esc(G.by)}` : f.creator_name ? ` · Pattern by ${f.creator_url ? `<a href="${esc(f.creator_url)}" rel="noopener">${esc(f.creator_name)}</a>` : esc(f.creator_name)}` : ""}</p>
${p ? `<img class="hero" src="${esc(p.url)}" alt="${esc(f.name)} fly" width="1200" height="675"><p class="credit">${p.credit}</p>` : ""}
${sp.length || f.cat !== "other" ? `<div class="tags">${sp.map(s => `<a class="tag" href="/fish/${s.slug}/">${esc(short(s.common_name))}</a>`).join("")}${f.cat !== "other" ? [`<a class="tag" href="${catUrl(f.cat)}">${esc(FC.label(f.cat))}</a>`, ...f.subs.map(x => `<a class="tag" href="${catUrl(f.cat, x)}">${esc(FC.label(f.cat, x))}</a>`)].join("") : ""}</div>` : ""}
${f.description ? `<p>${esc(f.description)}</p>` : ""}${G.html || ""}
${f.imitates || f.hatch ? `<div class="card"><h2>Hatch &amp; entomology</h2>${f.imitates ? `<p style="margin:0 0 6px"><b>Imitates:</b> ${esc(f.imitates)}</p>` : ""}${f.hatch ? `<p style="margin:0"><b>When:</b> ${esc(f.hatch)}</p>` : ""}</div>` : ""}
${f.fishing_tips ? `<div class="card"><h2>How to fish it</h2><p style="margin:0">${esc(f.fishing_tips)}</p></div>` : ""}
<div class="card"><h2>Materials</h2>${SHOP.NOTE}<ul class="mats">${mats.map(m => `<li><span class="mt">${m.part ? `<b>${esc(m.part)}:</b> ` : ""}${esc(m.material_text)}</span>${SHOP.buyLinks(m.part, m.material_text)}</li>`).join("")}</ul></div>
<div class="card"><h2>Step by step</h2><ol class="steps">${steps.map(s => `<li id="step-${s.step_no}">${esc(s.instruction)}${s.photo_path ? `<img src="${esc(storage(s.photo_path))}" alt="Step ${s.step_no}" loading="lazy">` : ""}${s.youtube_url ? ` <a href="${esc(s.youtube_url)}" rel="noopener">▶ Watch this step</a>` : ""}</li>`).join("")}</ol></div>${SHOP.TOOLCARD}${yt}${G.after || ""}
${sim.length ? `<h2>${esc(G.relatedTitle || "Similar flies")}</h2><div class="grid">${sim.map(flyCard).join("")}</div>` : ""}
${cta(f)}${sp[0] ? fcLink(sp[0]) : ""}`;
  write(`fly/${f.slug}/index.html`, shell({ title: G.title || (f.name.length > 22 ? `${f.name}: Fly Tying Recipe and Steps` : `${f.name} Fly Tying Recipe: Materials and Steps`), desc: G.desc || clip(desc), canon, img: p?.url, body, ld }));
  urls.push(canon); mod.set(canon, String(f.updated_at || "").slice(0, 10));
}

// species pages
const bySp = new Map();
for (const f of flies) for (const x of f.fly_species || []) { if (!bySp.has(x.species_id)) bySp.set(x.species_id, []); bySp.get(x.species_id).push(f); }
const FV = JSON.parse(fs.readFileSync(new URL("./fish-videos.json", import.meta.url), "utf8"));
for (const s of species) {
  const list = bySp.get(s.id); if (!list?.length) continue;
  const canon = `${SITE}/fish/${s.slug}/`, n = short(s.common_name);
  const hasPhoto = fs.existsSync(new URL(`../img/fish/${s.slug}.webp`, import.meta.url));
  const top = list.filter(f => f.is_starter).slice(0, 5);
  const body = `<div class="crumbs"><a href="/fly/">Fly recipes</a> › ${esc(n)}</div>${hasPhoto ? `<img class="fishphoto" src="/img/fish/${s.slug}.webp" width="960" height="540" alt="${esc(n)}">` : ""}<h1>Flies for ${esc(n)}</h1>
<p class="meta">${list.length} fly tying ${list.length === 1 ? "recipe" : "recipes"} for ${esc(s.common_name)}${s.scientific_name ? ` (<i>${esc(s.scientific_name)}</i>)` : ""}, each with a materials list and step-by-step instructions.</p>
${FV[s.slug] ? `<h2>Fish highlight</h2><div style="position:relative;padding-top:56.25%;border-radius:12px;overflow:hidden;margin:10px 0 6px"><iframe src="https://www.youtube-nocookie.com/embed/${esc(FV[s.slug])}" title="Fish Highlight - ${esc(n)}" style="position:absolute;inset:0;width:100%;height:100%;border:0" loading="lazy" allowfullscreen></iframe></div><p class="meta">How to spot one, where and how to fish for it, and the flies to tie. <a href="https://www.youtube.com/watch?v=${esc(FV[s.slug])}">Watch on YouTube</a> · Tie &amp; Tide</p>` : ""}${fcLink(s)}${top.length >= 3 ? `<h2>Start with these</h2><div class="tags">${top.map(f => `<a class="tag" href="/fly/${f.slug}/">${esc(f.name)}</a>`).join("")}</div><h2>Every fly for ${esc(n.toLowerCase())}</h2>` : ""}<div class="grid">${list.map(flyCard).join("")}</div>${cta(null)}`;
  write(`fish/${s.slug}/index.html`, shell({ title: `Best Flies for ${n}: ${list.length} Fly Tying Recipes | Fly Bench`, desc: `Fly tying recipes for ${n}: ${list.slice(0, 5).map(f => f.name).join(", ")}${list.length > 5 ? " and more" : ""}. Materials lists and step-by-step instructions.`, canon, img: hasPhoto ? `${SITE}/img/fish/${s.slug}.webp` : photo(list[0])?.url, body,
    ld: [{ "@context": "https://schema.org", "@type": "ItemList", name: `Flies for ${n}`, itemListElement: list.map((f, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/fly/${f.slug}/`, name: f.name })) }] }));
  urls.push(canon);
}

// category and subcategory pages (/flies/<category>/ and /flies/<category>/<subcategory>/)
const catLinks = [];
for (const C of FC.CATS) {
  if (C.k === "other") continue;
  const list = flies.filter(f => f.cat === C.k); if (!list.length) continue;
  const subs = C.subs.map(([k, label]) => [k, label, list.filter(f => f.subs.includes(k))]).filter(x => x[2].length);
  const pageFor = (title, crumbs, items, canonPath, intro, subNav) => {
    const canon = SITE + canonPath;
    write(canonPath.slice(1) + "index.html", shell({ title: `${title}: ${items.length} Fly Tying Recipes | Fly Bench`, desc: `${items.length} ${title.toLowerCase()} fly tying recipes: ${items.slice(0, 5).map(f => f.name).join(", ")}${items.length > 5 ? " and more" : ""}. Materials lists and step-by-step instructions.`, canon, img: photo(items.find(photo) || items[0])?.url,
      body: `<div class="crumbs">${crumbs}</div><h1>${esc(title)}</h1><p class="meta">${intro}</p>${subNav}<div class="grid">${items.map(flyCard).join("")}</div>${cta(null)}`,
      ld: [{ "@context": "https://schema.org", "@type": "ItemList", name: title, itemListElement: items.map((f, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/fly/${f.slug}/`, name: f.name })) }] }));
    urls.push(canon);
  };
  const nav = subs.length ? `<div class="tags">${subs.map(([k, label, l]) => `<a class="tag" href="${catUrl(C.k, k)}">${esc(label)} (${l.length})</a>`).join("")}</div>` : "";
  pageFor(C.label, `<a href="/fly/">Fly recipes</a> › ${esc(C.label)}`, list, catUrl(C.k), `${list.length} free ${C.label.toLowerCase()} recipes, each with a materials list and step-by-step instructions.`, nav);
  for (const [k, label, l] of subs) pageFor(label, `<a href="/fly/">Fly recipes</a> › <a href="${catUrl(C.k)}">${esc(C.label)}</a> › ${esc(label)}`, l, catUrl(C.k, k), `${l.length} ${label.toLowerCase()} in the ${C.label.toLowerCase()} section.`, nav);
  catLinks.push(`<a class="tag" href="${catUrl(C.k)}">${esc(C.label)} (${list.length})</a>`);
}

// index
const salt = flies.filter(f => f.water_type !== "fresh"), fresh = flies.filter(f => f.water_type !== "salt");
const spLinks = species.filter(s => bySp.get(s.id)?.length).map(s => `<a class="tag" href="/fish/${s.slug}/">${esc(short(s.common_name))}</a>`).join("");
write("fly/index.html", shell({ title: "Fly Tying Recipes by Species: Materials and Step-by-Step | Fly Bench", desc: `${flies.length} free fly tying recipes sorted by the fish they catch: redfish, seatrout, snook, tarpon, bass, bream and more. Each has a materials list and step-by-step instructions.`, canon: `${SITE}/fly/`, img: `${SITE}/img/flies/merkin-crab.jpg`,
  body: `<h1>Fly tying recipes</h1><p class="meta">${flies.length} free recipes with materials lists and step-by-step instructions, sorted by the fish they catch.</p>
<h2 style="font-size:1.1rem">Browse by type</h2><div class="tags">${catLinks.join("")}</div>
<h2 style="font-size:1.1rem">Browse by fish</h2><div class="tags">${spLinks}</div>
<h2>Start with these: full guides</h2><p class="meta">The flies people look up most, with color and size charts, a video and the mistakes to avoid.</p><div class="grid">${Object.keys(GUIDES).map(x => flies.find(f => f.slug === x)).filter(Boolean).map(flyCard).join("")}</div>
<h2>Saltwater flies</h2><div class="grid">${salt.map(flyCard).join("")}</div><h2>Freshwater flies</h2><div class="grid">${fresh.map(flyCard).join("")}</div>${cta(null)}`,
  ld: [{ "@context": "https://schema.org", "@type": "CollectionPage", name: "Fly tying recipes", url: `${SITE}/fly/` }] }));

// ---------- How-to: fly tying techniques (from howto.js, shared with the app's How-to tab) ----------
await import(new URL("../howto.js", import.meta.url)); // sets globalThis.FB_HOWTO
const HT = globalThis.FB_HOWTO || [], HTC = globalThis.FB_HOWTO_CATS || [];
const li = xs => xs.map(x => `<li>${esc(x)}</li>`).join("");
for (const h of HT) {
  const canon = `${SITE}/howto/${h.slug}/`;
  const practice = h.rx ? flies.filter(f => (f.fly_steps || []).some(st => new RegExp(h.rx, "i").test(st.instruction || ""))).slice(0, 12) : [];
  const vid = h.mro ? `<div style="position:relative;padding-top:56.25%;border-radius:12px;overflow:hidden;margin:14px 0 6px"><iframe src="https://www.youtube-nocookie.com/embed/${esc(h.mro)}" title="${esc(h.mro_title || h.title)}" style="position:absolute;inset:0;width:100%;height:100%;border:0" loading="lazy" allowfullscreen></iframe></div><p class="meta">Video: <a href="https://www.youtube.com/watch?v=${esc(h.mro)}">${esc(h.mro_title || "Mad River Outfitters")}</a> · Mad River Outfitters, shared with permission</p>` : "";
  const body = `<p class="meta"><a href="/howto/">How-to</a> › ${esc(h.cat)}</p><h1>${esc(h.title)}</h1><p class="meta">${esc(h.level)}</p><p>${esc(h.summary)}</p>${vid}
<h2>What you need</h2><ul>${li(h.need)}</ul><h2>Step by step</h2><ol class="steps">${li(h.steps)}</ol><h2>Tips</h2><ul>${li(h.tips)}</ul><h2>Common mistakes</h2><ul>${li(h.mistakes)}</ul>
${practice.length ? `<h2>Practice it on these flies</h2><div class="grid">${practice.map(flyCard).join("")}</div>` : ""}
<div class="cta"><div style="flex:1;min-width:220px"><h2>Fly Bench</h2><p>Free fly tying app: ${flies.length} recipes with step drawings, a materials bench and a fish log.</p></div><div><a class="btn" href="/#howto=${h.slug}">Open in the app</a></div></div>`;
  write(`howto/${h.slug}/index.html`, shell({ title: `${h.title}: Fly Tying Technique, Step by Step | Fly Bench`, desc: h.summary, canon, body,
    ld: [{ "@context": "https://schema.org", "@type": "HowTo", name: h.title, description: h.summary, tool: h.need.map(n => ({ "@type": "HowToTool", name: n })), step: h.steps.map((t, i) => ({ "@type": "HowToStep", position: i + 1, text: t })), ...(h.mro ? { video: { "@type": "VideoObject", name: h.mro_title || h.title, embedUrl: `https://www.youtube.com/embed/${h.mro}`, thumbnailUrl: `https://i.ytimg.com/vi/${h.mro}/hqdefault.jpg`, uploadDate: "2025-01-01" } } : {}) }] }));
  urls.push(canon);
}
if (HT.length) {
  write("howto/index.html", shell({ title: "Fly Tying Techniques: Whip Finish, Dumbbell Eyes, Dubbing and More | Fly Bench", desc: `${HT.length} fly tying techniques explained step by step: starting thread, whip finishing by tool and by hand, dumbbell eyes, head cement, dubbing, hackle and more.`, canon: `${SITE}/howto/`,
    body: `<h1>Fly tying how-to</h1><p class="meta">${HT.length} techniques, step by step, with videos.</p>${HTC.map(c => { const xs = HT.filter(h => h.cat === c); return xs.length ? `<h2>${esc(c)}</h2><ul>${xs.map(h => `<li><a href="/howto/${h.slug}/"><b>${esc(h.title)}</b></a> — ${esc(h.summary)}</li>`).join("")}</ul>` : ""; }).join("")}`,
    ld: [{ "@context": "https://schema.org", "@type": "CollectionPage", name: "Fly tying techniques", url: `${SITE}/howto/` }] }));
  urls.push(`${SITE}/howto/`);
  urls.push(`${SITE}/tour/`); // the 8-minute tour video page (tour/index.html, hand-written)
}

// Hatch Match pages come from tools/build-hatch.mjs; run it first so its URLs land in the sitemap.
try { urls.push(...JSON.parse(fs.readFileSync(path.join(ROOT, "hatch", "urls.json"), "utf8"))); } catch {}

fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[`${SITE}/`, ...urls].map(u => `<url><loc>${u}</loc>${mod.get(u) ? `<lastmod>${mod.get(u)}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /mobile/\nDisallow: /tools/\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Built ${flies.length} recipe pages, ${urls.length - flies.length - 1} species pages.`);
