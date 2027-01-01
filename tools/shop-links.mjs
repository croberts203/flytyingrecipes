// Turns a recipe's material text ("Olive marabou, two plumes") into one clean shop search ("olive marabou fly tying").
// Returns null when the text names nothing we can confidently search for, so no page gets a junk link.
const COLORS = "fluorescent chartreuse|fl chartreuse|light olive|dark olive|olive|chartreuse|black|white|brown|tan|cream|red|orange|hot orange|pink|hot pink|shrimp pink|purple|yellow|gold|silver|copper|pearl|blue|royal blue|green|insect green|gray|grey|dun|blue dun|ginger|grizzly|rust|root beer|claret|peacock|natural|badger|furnace|lavender|peach|ivory|burgundy|amber|cinnamon|clear".split("|").sort((a, b) => b.length - a.length);
// [pattern, search words, keep the color?]  First match wins, so specific names come before general ones.
const M = [
  [/dumb-?bells?|barbell|lead eyes|hourglass/, "dumbbell eyes fly tying", 1],
  [/tungsten(?! wire)/, "tungsten beads fly tying", 1], [/cone ?head|\bcone\b/, "cone heads fly tying", 1],
  [/bead[- ]?chain/, "bead chain eyes fly tying", 1], [/mono(filament)? eyes|burnt mono/, "mono eyes fly tying", 0],
  [/jungle cock/, "jungle cock substitute fly tying", 0],
  [/(3d|stick[- ]?on|epoxy|holographic|adhesive|tab|doll|living) eyes?/, "3D adhesive fly tying eyes", 0],
  [/(lead|lead-free|weighting|non-lead) ?wire/, "lead free wire fly tying", 0],
  [/craft fur/, "craft fur fly tying", 1], [/rabbit|zonker/, "rabbit zonker strips fly tying", 1], [/pine squirrel|squirrel strip/, "pine squirrel zonker strips", 1],
  [/squirrel tail/, "squirrel tail fly tying", 1], [/marabou/, "marabou fly tying", 1], [/buck ?tail/, "bucktail fly tying", 1],
  [/ostrich/, "ostrich herl fly tying", 1], [/peacock (herl|sword)|^peacock$/, "peacock herl fly tying", 0], [/pheasant tail/, "pheasant tail feathers fly tying", 1],
  [/schlappen/, "schlappen fly tying", 1], [/cdc|cul de canard/, "CDC feathers fly tying", 1], [/biot/, "biots fly tying", 1],
  [/partridge/, "hungarian partridge feathers fly tying", 0], [/guinea/, "guinea fowl feathers fly tying", 1], [/mallard/, "mallard flank feathers fly tying", 1],
  [/wood ?duck/, "wood duck flank feathers fly tying", 0], [/teal/, "teal flank feathers fly tying", 0], [/turkey/, "turkey feathers fly tying", 1],
  [/goose/, "goose feathers fly tying", 1], [/elk/, "elk hair fly tying", 1], [/deer (body )?hair|deer belly/, "deer hair fly tying", 1], [/moose/, "moose hair fly tying", 0], [/calf ?tail|kip/, "calf tail fly tying", 1],
  [/arctic fox|\bfox\b/, "arctic fox fly tying", 1], [/ep (fib|brush)|ep fibre/, "EP fibers fly tying", 1], [/icelandic|sheep/, "icelandic sheep hair fly tying", 1],
  [/ice dub/, "ice dub", 1], [/superfine/, "superfine dubbing", 1], [/senyo|laser dub/, "laser dub", 1], [/seal/, "seal substitute dubbing", 1], [/hare'?s? (ear|mask)/, "hares ear dubbing", 0],
  [/krystal ?flash|crystal ?flash/, "krystal flash fly tying", 1], [/flashabou/, "flashabou", 1], [/midge flash/, "midge flash fly tying", 1],
  [/fritz|cactus chenille|estaz|crystal chenille/, "cactus chenille fly tying", 1], [/ultra chenille|vernille/, "ultra chenille fly tying", 1], [/chenille/, "chenille fly tying", 1],
  [/(rubber|silicone|silli|crazy|barred) ?legs|silicone leg|rubber leg/, "rubber legs fly tying", 1], [/foam/, "fly tying foam sheets", 1],
  [/antron/, "antron yarn fly tying", 1], [/z-?lon|zelon/, "z-lon fly tying", 1], [/macrame/, "polypropylene macrame yarn", 1], [/poly(propylene)? ?(yarn|wing)/, "poly yarn fly tying", 1],
  [/floss/, "fly tying floss", 1], [/dubbing|\bdubbed\b/, "dubbing fly tying", 1], [/mohair/, "mohair yarn fly tying", 1], [/golden pheasant crest/, "golden pheasant crest fly tying", 0], [/golden pheasant/, "golden pheasant tippet fly tying", 0], [/duck (quill|slips)|quill slips/, "duck quill feathers fly tying", 1], [/peacock quill|stripped quill/, "stripped peacock quill fly tying", 0], [/calf (hair|body)/, "calf body hair fly tying", 1], [/\bbear\b/, "bear hair substitute fly tying", 1], [/coq de leon/, "coq de leon fly tying", 0], [/egg ?yarn|eggstasy|glo[- ]?bug/, "egg yarn fly tying", 1], [/perdigon/, "perdigon body fly tying", 1], [/sili\b|sili legs/, "silicone legs fly tying", 1], [/permanent markers?/, "permanent markers fine point set", 0], [/(grey|gray|fox) squirrel/, "squirrel tail fly tying", 1],
  [/wool/, "wool yarn fly tying", 1],
  [/braid/, "braid fly tying", 1], [/tinsel|mylar/, "tinsel fly tying", 1], [/(vinyl|v|d)[- ]?rib|stretch (rib|tubing)|larva lace|tubing/, "vinyl rib fly tying", 1],
  [/swiss straw|raffi[an]/, "swiss straw fly tying", 1], [/thin ?skin|scud ?back/, "thin skin scud back fly tying", 1],
  [/\buv\b|resin/, "UV resin fly tying", 0], [/epoxy/, "5 minute epoxy", 0], [/head cement|varnish|lacquer/, "head cement fly tying", 0], [/super ?glue|zap/, "zap a gap", 0],
  [/saddle/, "saddle hackle fly tying", 1], [/\bhen\b/, "hen hackle fly tying", 1], [/hackle|rooster|\bcock\b/, "dry fly hackle fly tying", 1],
  [/(copper|gold|silver|ultra|fine|brassie|small|medium)\b.*wire|ultra wire/, "ultra wire fly tying", 1], [/\bbeads?\b/, "fly tying beads", 1],
  [/weed ?guard|fluoro|\bmono\b/, null, 0]
];
const HOOK = [[/jig/, "jig hooks fly tying barbless"], [/circle/, "circle hooks"], [/stainless|saltwater|tarpon|34007|sc15|800s/, "saltwater fly tying hooks"], [/scud|pupa|emerger|curved|2457|2487|c49s/, "curved scud hooks fly tying"],
  [/streamer|[34]xl|79580|5263/, "streamer hooks fly tying"], [/nymph|[12]xl|3906|3761/, "nymph hooks fly tying"], [/dry|light wire|fine wire|tmc 100|94840/, "dry fly hooks"], [/popper|kink/, "popper hooks kink shank"], [/stinger|bass|wide[- ]gap/, "stinger hooks fly tying"], [/salmon|steelhead/, "salmon steelhead fly hooks"]];
export function shopQuery(part, text) {
  const raw = String(text || "").toLowerCase().replace(/[’‘]/g, "'"), pt = String(part || "").toLowerCase();
  // the first thing named is the one the recipe calls for
  const first = raw.replace(/\([^)]*\)/g, " ");
  if (/hook/.test(pt) || /\bhook\b/.test(first)) { const h = HOOK.find(([re]) => re.test(raw)); return h ? h[1] : "fly tying hooks"; }
  if (/shank/.test(pt + first)) return "articulated fly shanks";
  // earliest color named wins; COLORS is longest-first, so "hot orange" beats "orange" at the same spot
  const color = s => { let i = Infinity, r = null; for (const c of COLORS) { const x = s.search(new RegExp(`\\b${c}\\b`)); if (x >= 0 && (x < i && !(r && r.includes(c)))) { i = x; r = c; } } return r; };
  if (/thread/.test(pt) && !/wool|floss/.test(first)) {
    const den = first.match(/\b(\d{2,3}) ?(?:d\b|den)/), ot = first.match(/\b(\d{1,2}\/0)\b/), c = color(first);
    return [c, den ? den[1] + " denier" : ot ? ot[1] : "", "fly tying thread"].filter(Boolean).join(" ");
  }
  let at = Infinity, hit = null;
  for (const m of M) { const x = first.match(m[0]); if (x && x.index < at - 5) { at = x.index; hit = m; } }
  if (!hit && /hackle|collar/.test(pt) && !/heron/.test(first)) { const c = color(first); return `${c ? c + " " : ""}dry fly hackle fly tying`; }
  if (!hit && /legs/.test(pt) && /rubber/.test(first)) return "rubber legs fly tying";
  if (!hit && /rib/.test(pt) && /wire/.test(first)) return "ultra wire fly tying";
  if (!hit || !hit[1]) return null;
  if (/rabbit/.test(first) && !/strip|zonker/.test(first) && /head|body|thorax|abdomen|collar/.test(pt)) { const c = color(first); return `${c ? c + " " : ""}rabbit dubbing fly tying`; }
  const end = at + first.match(hit[0])[0].length, head = first.slice(0, end).split(/,|;|\bthen\b|\bover\b|\bplus\b|\bwith\b/).pop();
  const c = hit[2] ? color(head) : null;
  return c && !hit[1].includes(c) ? `${c} ${hit[1]}` : hit[1];
}
export const TOOLS = [["Vise", "fly tying vise"], ["Bobbin", "fly tying bobbin ceramic"], ["Scissors", "fly tying scissors"], ["Whip finisher", "whip finish tool fly tying"], ["Starter kit", "fly tying kit with vise"]];

const TAG = "cdrstudios-20", enc = encodeURIComponent, h = s => s.replace(/&/g, "&amp;");
export const amazon = q => h(`https://www.amazon.com/s?k=${enc(q).replace(/%20/g, "+")}&tag=${TAG}`);
// Mad River's search needs fewer words, so drop "fly tying" and the color
export const mro = q => { const t = COLORS.reduce((a, c) => a.replace(new RegExp(`^${c} `), ""), q.replace(/ ?fly tying ?/g, " ").trim()).trim(); return h(`https://www.madriveroutfitters.com/?s=${enc(t || "fly tying")}&post_type=product`); };
export const links = q => `<span class="buy"><a href="${mro(q)}" target="_blank" rel="noopener nofollow">Mad River ↗</a><a href="${amazon(q)}" target="_blank" rel="noopener sponsored nofollow">Amazon ↗</a></span>`;
export const buyLinks = (part, text) => { const q = shopQuery(part, text); return q ? links(q) : ""; };
export const NOTE = `<p class="buynote">Links open a shop search for that material. Amazon links are paid links: as an Amazon Associate I earn from qualifying purchases.</p>`;
// Amazon only credits apps it has approved, so inside a store app the links go out untagged (same rule as index.html)
export const UNTAG = `<script>(function(){var a=!!window.ReactNativeWebView;try{if(/^(android-app:\\/\\/(org\\.flytyingrecipes|com\\.grainandkerf)\\.|app-info:)/.test(document.referrer))sessionStorage.setItem("store_app","1");a=a||sessionStorage.getItem("store_app")==="1"}catch(e){}if(a)document.querySelectorAll('a[href*="amazon.com"]').forEach(function(x){x.href=x.href.replace(/&tag=[^&]*/,"")})})()</script>`;
export const TOOLCARD = `<div class="card"><h2>Tools you'll need</h2><ul class="mats">${TOOLS.map(([n, q]) => `<li><span class="mt"><b>${n}</b></span>${links(q)}</li>`).join("")}</ul></div>${UNTAG}`;
export const CSS = `ul.mats li{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:baseline}ul.mats .mt{flex:1 1 240px}.buy{display:inline-flex;gap:14px;white-space:nowrap}.buy a{display:inline-block;padding:6px 0;font-weight:700;font-size:.9rem}.buynote{font-size:.85rem;color:var(--muted);margin:0 0 6px}`;
