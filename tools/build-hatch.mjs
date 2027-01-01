// Builds the public Hatch Match pages from hatchmatch/data.js (no database needed):
//   hatch/index.html          bug guide hub: how to sample, every bug group, hatch calendar, hook chart, gear
//   hatch/<taxon>/index.html  one page per bug group
//   hatch/grid/index.html     printable mm grid for phone scans
// Run: node tools/build-hatch.mjs   (build-pages.mjs adds these URLs to sitemap.xml)
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SITE = "https://app.flytyingrecipes.org";
await import(new URL("../hatchmatch/data.js", import.meta.url)); // sets globalThis.HM
const H = globalThis.HM;
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const CSS = `:root{--navy:#182241;--slate:#536c7c;--sea:#7b949c;--cream:#fff5d9;--paper:#f7f3e8;--line:#e3ddcc;--muted:#5b6b78;--brass:#c9a24a;--red:#b4452f;--green:#2f7a4a}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--paper);color:var(--navy);font:16.5px/1.6 "Nunito Sans",system-ui,sans-serif}
a{color:var(--slate)}h1,h2,h3{font-family:Manrope,system-ui,sans-serif;letter-spacing:-.015em;line-height:1.2}
header{background:var(--navy);color:#fff;padding:14px 20px}header .in{max-width:960px;margin:0 auto;display:flex;align-items:center;gap:12px}
header a.brand{color:#fff;text-decoration:none;display:flex;align-items:center;gap:10px;font:800 1.1rem Manrope,sans-serif}header a.brand img{width:34px;height:34px;border-radius:9px}
header .sp{flex:1}header a.open{background:var(--cream);color:var(--navy);text-decoration:none;font-weight:800;padding:8px 16px;border-radius:999px;font-size:.9rem}
main{max-width:960px;margin:0 auto;padding:18px 20px 60px}.crumbs{font-size:.85rem;color:var(--muted);margin-bottom:6px}.crumbs a{color:var(--muted)}
h1{font-size:clamp(1.8rem,4.5vw,2.6rem);margin:4px 0 8px}.meta{color:var(--muted);margin:0 0 14px}
.card{background:#fff;border:1px solid var(--line);border-radius:20px;padding:18px 20px;margin:16px 0}.card h2{font-size:1.25rem;margin:0 0 10px}
.cta{background:var(--navy);color:#fff;border-radius:22px;padding:22px;margin:22px 0;display:flex;gap:18px;align-items:center;flex-wrap:wrap}.cta h2{color:#fff;margin:0 0 4px;font-size:1.25rem}.cta p{margin:0;color:#dfe5ee}
.btn{display:inline-block;background:var(--cream);color:var(--navy);font-weight:800;text-decoration:none;padding:12px 20px;border-radius:999px}.btn.brass{background:var(--brass)}.btn.alt{background:transparent;color:#fff;border:2px solid rgba(255,255,255,.5)}
.hero{background:var(--navy);color:var(--cream);border-radius:26px;padding:clamp(20px,4vw,40px);display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:20px;align-items:center;overflow:hidden}
.hero h1{color:var(--cream)}.hero p{color:#e8e1cc;max-width:46ch}.hero .art svg{width:100%;height:auto;display:block;filter:drop-shadow(0 10px 14px rgba(0,0,0,.4))}
.hero .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
@media(max-width:700px){.hero{grid-template-columns:1fr}.hero .art{order:-1;max-width:420px}}
.steps4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;counter-reset:s;padding:0;list-style:none;margin:0}
.steps4 li{background:var(--paper);border-radius:16px;padding:14px}.steps4 li b{display:block;font-family:Manrope,sans-serif}
@media(max-width:760px){.steps4{grid-template-columns:1fr 1fr}}@media(max-width:420px){.steps4{grid-template-columns:1fr}}
.group h2{margin:28px 0 4px}.group>p{margin:0 0 6px;color:var(--muted)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin:10px 0}
.bug{background:#fff;border:1px solid var(--line);border-radius:18px;overflow:hidden;text-decoration:none;color:var(--navy);display:flex;flex-direction:column}
.bug .pic{background:radial-gradient(ellipse at 50% 60%,#fff 30%,#efe9da);padding:8px}.bug .pic svg{width:100%;height:auto;display:block}
.bug .b{padding:8px 14px 14px}.bug h3{margin:0 0 2px;font-size:1.02rem}.bug .m{font-size:.85rem;color:var(--muted)}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:.88rem}th,td{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left;white-space:nowrap}
td.m{padding:4px 2px;text-align:center}.cal span{display:block;height:16px;border-radius:4px;background:#eee8d8}.cal span.on{background:var(--slate)}.cal span.pk{background:var(--navy)}
th.mo{text-align:center;font-weight:700;color:var(--muted);font-size:.78rem}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}@media(max-width:700px){.two{grid-template-columns:1fr}}
ul.flies{list-style:none;padding:0;margin:0}ul.flies li{padding:9px 0;border-bottom:1px solid var(--line);display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}ul.flies li:last-child{border:0}
.pill{display:inline-block;background:var(--cream);color:var(--slate);border-radius:999px;padding:2px 10px;font-weight:700;font-size:.78rem}
.bigart{background:radial-gradient(ellipse at 50% 60%,#fff 35%,#efe9da);border-radius:22px;padding:14px}.bigart svg{width:100%;height:auto;display:block;max-height:320px}
.facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0}.facts div{background:#fff;border:1px solid var(--line);border-radius:14px;padding:10px 12px}
.facts span{display:block;font-size:.78rem;color:var(--muted);font-weight:700}.facts b{font:800 1.2rem Manrope,sans-serif}@media(max-width:560px){.facts{grid-template-columns:1fr}}
.gear li{margin:0 0 10px}
footer{text-align:center;color:var(--muted);font-size:.85rem;padding:20px}footer a{color:var(--muted)}`;

const shell = ({ title, desc, canon, body, extraHead = "" }) => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}"><link rel="canonical" href="${canon}">
<meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canon}">
<meta name="theme-color" content="#182241"><link rel="icon" href="/icon-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Manrope:wght@700;800&family=Nunito+Sans:wght@400;700&display=swap" rel="stylesheet">
<style>${CSS}</style>${extraHead}</head>
<body>
<header><div class="in"><a class="brand" href="/hatch/"><img src="/icon-192.png" alt="">Hatch Match</a><span class="sp"></span><a class="open" href="/#hatch">Open the app</a></div></header>
<main>${body}</main>
<footer>Hatch Match is part of Fly Bench by <a href="https://www.flytyingrecipes.org">Fly Tying Recipes</a> · Tie &amp; Tide · <a href="/hatch/">Bug guide</a> · <a href="/fly/">All recipes</a> · <a href="/howto/">How-to</a> · <a href="/tour/">Video tour</a> · <a href="/privacy.html">Privacy</a><p data-amazon-disclosure style="margin:14px auto 0;padding:0 16px;text-align:center;font-size:14px">As an Amazon Associate I earn from qualifying purchases.</p></footer></body></html>`;

// Absolute links so the pages also work when previewed or shared outside the site.
const write = (rel, html) => { html = html.replace(/(href|src)="\/(?!\/)/g, `$1="${SITE}/`); const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); };
const months = (t) => t.emerge.length ? H.MONTHS.map((m, i) => `<td class="m"><span class="${t.emerge.includes(i + 1) ? "on" : ""}" title="${m}"></span></td>`).join("") : `<td class="m" colspan="12" style="color:var(--muted);font-size:.8rem">All year (no hatch)</td>`;
const flyLi = (f) => `<li><a href="/fly/${f.slug}/"><b>${esc(f.name)}</b></a>${f.role === "emerger" || f.role === "pupa" ? ` <span class="pill">${f.role === "pupa" ? "pupa" : "emerger"}</span>` : ""}${f.note ? ` <span class="meta" style="margin:0">${esc(f.note)}</span>` : ""}</li>`;
const urls = [];

/* ---------- one page per bug group ---------- */
for (const t of H.TAXA) {
  const g = H.GROUPS[t.group];
  const canon = `${SITE}/hatch/${t.id}/`; urls.push(canon);
  const h1 = H.hookFor(t.size[0]), h2 = H.hookFor(t.size[1]);
  const hooks = h1 && h2 ? (h1.size === h2.size ? `#${h1.size}` : `#${h2.size}–${h1.size}`) : "";
  const body = `<p class="crumbs"><a href="/hatch/">Bug guide</a> › ${esc(g.name)}</p>
  <h1>${esc(t.name)}</h1><p class="meta">${esc(t.common)} · <i>${esc(t.sci)}</i></p>
  <div class="bigart">${H.art(t, { padTone: 0.55 })}</div>
  <div class="facts"><div><span>Body length</span><b>${t.size[0]}–${t.size[1]} mm</b></div><div><span>Hook to match</span><b>${hooks}</b></div><div><span>Lives in</span>${esc(t.where)}</div></div>
  <div class="card"><h2>How to tell it apart</h2><ul>${t.traits.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p class="meta" style="margin:8px 0 0">${esc(g.name)} (${esc(g.sci)}): ${esc(g.key)}</p></div>
  <div class="two"><div class="card"><h2>The hatch</h2><p>${esc(t.hatchHow)}</p><p class="meta">${esc(t.time)}</p>
    <div class="scroll"><table class="cal"><tr>${H.MONTHS.map((m) => `<th class="mo">${m[0]}</th>`).join("")}</tr><tr>${months(t)}</tr></table></div>
    <p class="meta" style="font-size:.8rem;margin-top:6px">Typical mid-latitude US timing. The South runs about a month earlier; the North and high Rockies about a month later.</p></div>
  <div class="card"><h2>How fish react</h2><p>${esc(t.fishReact)}</p></div></div>
  <div class="card"><h2>Flies to tie</h2><ul class="flies">${t.flies.map(flyLi).join("")}</ul></div>
  <div class="cta"><div style="flex:1;min-width:220px"><h2>Found one in your river?</h2><p>Photograph it in Hatch Match. It names the bug, measures it for hook size and adjusts the flies for today's weather, light and water.</p></div><div><a class="btn" href="/#hatch">Scan a bug</a></div></div>`;
  write(`hatch/${t.id}/index.html`, shell({ title: `${t.name} (${t.common}): ID, Hatch and Flies to Tie | Hatch Match`, desc: `${t.traits[0]}. ${t.size[0]}–${t.size[1]} mm. How the ${t.common} hatch works, how trout react, and the flies to tie.`, canon, body }));
}

/* ---------- hub ---------- */
{
  const canon = `${SITE}/hatch/`; urls.unshift(canon);
  const groups = Object.entries(H.GROUPS).map(([k, g]) => {
    const list = H.TAXA.filter((t) => t.group === k);
    return `<section class="group"><h2>${esc(g.name)}</h2>${g.key ? `<p>${esc(g.key)}</p>` : ""}<div class="grid">${list.map((t) => `<a class="bug" href="/hatch/${t.id}/"><div class="pic">${H.art(t, { padTone: 0.45 })}</div><div class="b"><h3>${esc(t.name)}</h3><div class="m">${esc(t.common)} · ${t.size[0]}–${t.size[1]} mm</div></div></a>`).join("")}</div></section>`;
  }).join("");
  const cal = H.TAXA.filter((t) => t.emerge.length && t.emerge.length < 12).map((t) => `<tr><td><a href="/hatch/${t.id}/">${esc(t.common.split(",")[0])}</a></td>${months(t)}</tr>`).join("");
  const hookRows = [[3.2, "24"], [4, "22"], [5, "20"], [6, "18"], [7.5, "16"], [9, "14"], [11, "12"], [13, "10"], [15, "8"], [17, "10 (3XL)"], [20, "8 (3XL)"], [24, "6 (3XL)"], [28, "4 (3XL)"], [33, "2 (3XL)"]];
  const body = `<section class="hero"><div><h1>Match the hatch from a photo</h1>
    <p>Kick a riffle, drop the bugs in a tray and take a picture. Hatch Match names every bug in it, measures them for hook size, and tells you which flies to tie for today's weather, light and water clarity, straight from the Fly Bench recipe library.</p>
    <div class="row"><a class="btn brass" href="/#hatch">Open Hatch Match</a><a class="btn alt" href="/hatch/grid/">Print the mm grid</a></div></div>
    <div class="art">${H.art(H.taxon("heptageniidae"), { padTone: 0.6 })}</div></section>
  <div class="card"><h2>How to sample a river in five minutes</h2><ol class="steps4">
    <li><b>Kick</b>Hold a seine or net on the bottom and shuffle the gravel just upstream for 20 seconds. Or pick up a few rocks and look underneath.</li>
    <li><b>Sort</b>Rinse everything into a white tray with an inch of water. Move a few of each kind into a flat clear cup or dish.</li>
    <li><b>Snap</b>Set the dish on the printed mm grid and shoot straight down, in shade. A curved vial distorts the size, so shoot through a flat bottom or top.</li>
    <li><b>Tie</b>Hatch Match lists every bug with its hatch, how fish react, and the flies and hook size to tie. Put the bugs back where you found them.</li></ol></div>
  ${groups}
  <div class="card"><h2>When they hatch</h2><p class="meta">Emergence months on mid-latitude US rivers. The South runs about a month earlier, the North and high Rockies about a month later. Nymphs live in the river all year, so the nymph patterns work in every month.</p>
    <div class="scroll"><table class="cal"><tr><th>Bug</th>${H.MONTHS.map((m) => `<th class="mo">${m}</th>`).join("")}</tr>${cal}</table></div></div>
  <div class="two"><div class="card"><h2>Bug size to hook size</h2><p class="meta">Match the hook shank to the bug's body, head to the end of the abdomen. Leave the tails out.</p>
    <table><tr><th>Body length</th><th>Hook</th></tr>${hookRows.map(([mm, h]) => `<tr><td>${mm} mm</td><td>#${h}</td></tr>`).join("")}</table></div>
  <div class="card"><h2>Adjust for the conditions</h2><ul>
    <li><b>Clear, low water:</b> go a size smaller, natural colors, finer tippet.</li>
    <li><b>Stained water:</b> a size bigger, add a hot spot or flash.</li>
    <li><b>Muddy or high water:</b> two sizes bigger, dark or bright silhouettes, worms and rubber legs along the soft edges.</li>
    <li><b>Overcast and drizzle:</b> the best mayfly hatches. Have emergers ready.</li>
    <li><b>Bright midday sun:</b> fish deep, in shade and broken water.</li>
    <li><b>Dawn and dusk:</b> fish move shallow and feed boldly; dark silhouettes show best.</li>
    <li><b>Cold water (under 45°F):</b> small, slow and deep: midges and scuds.</li>
    <li><b>Warm water (68°F and up):</b> trout struggle after a fight. Fish early, or fish for bass and panfish.</li></ul></div></div>
  <div class="card"><h2>Gear for sampling</h2><ul class="gear">${H.GEAR.map((g) => `<li><b>${g.url ? `<a href="${g.url}" rel="noopener">${esc(g.name)}</a>` : esc(g.name)}</b> · ${esc(g.shop)}${g.price ? ` · ${esc(g.price)}` : ""}<br><span class="meta">${esc(g.what)}</span></li>`).join("")}</ul></div>
  <div class="two"><div class="card"><h2>Free</h2><ul><li>This bug guide and the hatch calendar</li><li>The field key in the app</li><li>3 photo IDs a month</li><li>Gear and specimen cup links</li></ul></div>
  <div class="card" style="border:2px solid var(--brass)"><h2>Hatch Match Pro</h2><ul><li>Unlimited photo IDs of every bug in the tray</li><li>Flies tuned to the weather, light, clarity, flow and water temperature</li><li>Water clarity and light from a photo</li><li>Materials check against your Fly Bench bench</li><li>Sample log synced across devices</li></ul><p class="meta">Monthly or yearly, with a free trial. One subscription works on the web, Android, iPhone and Windows.</p></div></div>
  <div class="cta"><div style="flex:1;min-width:220px"><h2>Hatch Match is in Fly Bench</h2><p>Free on the web now. Coming soon to Google Play, the App Store and the Microsoft Store. In the app: Flies → Freshwater → Hatch Match.</p></div><div><a class="btn" href="/#hatch">Open the app</a></div></div>`;
  write("hatch/index.html", shell({ title: "Hatch Match: Aquatic Insect ID and Flies to Tie | Fly Bench", desc: "Identify the nymphs and larvae in your river from a photo, learn how each hatch works and how trout react, and get the flies and hook sizes to tie.", canon, body }));
}

/* ---------- printable grid ---------- */
{
  const canon = `${SITE}/hatch/grid/`; urls.push(canon);
  const grid = `<div class="sheet"><div class="g"></div><div class="lab"><b>Hatch Match mm grid</b> · big squares 10 mm, small squares 1 mm · app.flytyingrecipes.org/hatch</div>
    <div class="bar"><span></span>This bar should measure exactly 50 mm. If it doesn't, print again at 100% / Actual size.</div></div>`;
  const extraHead = `<style>
  .sheet{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10mm;width:min(100%,190mm);margin:16px auto}
  .g{width:170mm;max-width:100%;aspect-ratio:170/200;background-image:linear-gradient(#5b6b78 .35mm,transparent .35mm),linear-gradient(90deg,#5b6b78 .35mm,transparent .35mm),linear-gradient(#b9c3cb .12mm,transparent .12mm),linear-gradient(90deg,#b9c3cb .12mm,transparent .12mm);
     background-size:10mm 10mm,10mm 10mm,1mm 1mm,1mm 1mm;border:.35mm solid #5b6b78}
  .lab{font-size:9pt;color:#5b6b78;margin-top:4mm}.bar{font-size:9pt;color:#5b6b78;margin-top:3mm;display:flex;gap:4mm;align-items:center}.bar span{display:block;width:50mm;flex:none;height:3mm;background:#182241}
  @media print{@page{size:letter;margin:12mm}header,footer,.noprint{display:none}main{padding:0}.sheet{border:0;padding:0;margin:0}body{background:#fff}.g{width:170mm;max-width:none}}
  </style>`;
  const body = `<div class="noprint"><p class="crumbs"><a href="/hatch/">Bug guide</a> › Printable grid</p><h1>Printable mm grid</h1>
    <p>Print this at <b>100% / Actual size</b> (not "fit to page"), then check the 50 mm bar with a ruler. Set a flat, clear dish or cup on it, add an inch of water and your bugs, and shoot straight down. In Hatch Match, tap two big grid lines 10 mm apart, then the bug's head and tail end.</p>
    <p><a class="btn brass" href="javascript:print()">Print the grid</a></p></div>${grid}`;
  write("hatch/grid/index.html", shell({ title: "Printable mm Grid for Photographing Nymphs | Hatch Match", desc: "A free printable millimetre grid for measuring aquatic insects with your phone and picking the right hook size.", canon, body, extraHead }));
}

fs.writeFileSync(path.join(ROOT, "hatch", "urls.json"), JSON.stringify(urls, null, 1));
console.log(`hatch pages: ${urls.length}`);
