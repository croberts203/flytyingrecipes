// Fly Bench categories and subcategories, worked out from each recipe's own text (type, name, description,
// what it imitates), so new recipes land in the right place without extra data entry.
// Used by the app (window.FlyCats) and by tools/build-pages.mjs (globalThis.FlyCats).
(function (g) {
  const CATS = [
    { k: "dry", label: "Dry flies", subs: [
      ["mayfly", "Mayfly duns & spinners", /mayfly|\bdun\b|spinner|baetis|bwo|blue.winged|pmd|pale morning|trico|hendrickson|cahill|march brown|sulphur|drake|olive|quill|comparadun|sparkle dun|parachute adams|\badams\b/],
      ["caddis", "Caddis & sedges", /caddis|sedge|elk.hair|goddard/],
      ["stonefly", "Stoneflies", /stonefly|stone fly|salmonfly|golden stone|sally|stimulator/],
      ["midge", "Midges & gnats", /midge|griffith|chironomid|gnat|\bmosquito\b/],
      ["terrestrial", "Hoppers, ants & beetles", /terrestrial|hopper|grasshopper|\bant\b|beetle|cricket|cicada|inchworm|daddy|crane ?fly|bee\b|moth/],
      ["attractor", "Attractors", /attractor|wulff|humpy|royal|trude|chernobyl|madam x|irresistible|renegade|stimulator/],
      ["stillwater", "Stillwater dries", /stillwater|hopper \(stillwater|bob fly|loch|damsel/],
    ] },
    { k: "emerger", label: "Emergers", subs: [
      ["mayfly", "Mayfly emergers", /mayfly|baetis|bwo|pmd|sulphur|\bdun\b|klinkh|ap emerger|rs2|parachute|olive/],
      ["caddis", "Caddis emergers", /caddis|sedge|sparkle pupa/],
      ["midge", "Midge emergers", /midge|chironomid|buzzer|shuck/],
    ] },
    { k: "nymph", label: "Nymphs", subs: [
      ["mayfly", "Mayfly nymphs", /mayfly|pheasant tail|hare'?s ear|baetis|pmd|copper john|prince|flashback|march brown|hendrickson|drake|olive nymph|\bpt\b|\bhex\b|hexagenia|wiggler/],
      ["stonefly", "Stonefly nymphs", /stonefly|stone fly|stone\b|kaufmann|bitch creek|tungstone|girdle bug|golden stone|\bsally\b/],
      ["caddis", "Caddis larvae & pupae", /caddis|cased|sedge|larva|pupa|green rock worm/],
      ["midge", "Midges, buzzers & bloodworms", /midge|zebra|chironomid|buzzer|bloodworm|brassie|serendipity|disco/],
      ["scud", "Scuds & sowbugs", /scud|sowbug|sow bug|cress|gammarus|shrimp/],
      ["damsel", "Damsels & dragonflies", /damsel|dragonfl/],
      ["euro", "Euro & jig nymphs", /euro|jig|perdigon|walt'?s worm|frenchie|duracell/],
      ["worm", "Worms & eggs", /worm|san juan|squirmy|annelid|\begg\b/],
      ["stillwater", "Stillwater nymphs", /stillwater|boatman|corixa|backswimmer|diawl bach|buzzer/],
    ] },
    { k: "wet", label: "Wet flies", subs: [
      ["softhackle", "Soft hackles & spiders", /soft.?hackle|spider|partridge|snipe|flymph/],
      ["winged", "Classic winged wets", /winged|bergman|classic|wing\b|quill wing|mallard|teal|coachman|professor|alexandra|butcher|ibis|governor/],
      ["loch", "Loch & stillwater wets", /loch|stillwater|bob fly|dabbler|bumble|muddler|kate mclaren|zulu|bibio|pennell/],
      ["palmered", "Palmered wets", /palmer|woolly worm|zulu/],
    ] },
    { k: "streamer", label: "Streamers", subs: [
      ["baitfish", "Baitfish & minnows", /baitfish|minnow|smelt|shiner|\bfry\b|deceiver|clouser|dace|chub|sardine|alewife|shad\b|zonker|game changer/],
      ["sculpin", "Sculpins", /sculpin|muddler|zoo cougar|\bsex dungeon/],
      ["leech", "Leeches", /leech|bugger|marabou|thin mint|balanced/],
      ["crayfish", "Crayfish", /crayfish|crawfish|craw\b/],
      ["articulated", "Articulated", /articulated|shank|double deceiver|dungeon/],
      ["bucktail", "Bucktails & featherwings", /bucktail|featherwing|feather wing|grey ghost|gray ghost|mickey finn|black ghost|streamer \(feather|matuka|hornberg/],
      ["woollybugger", "Woolly buggers", /woolly bugger|wooly bugger|bugger/],
      ["booby", "Boobies & lures", /booby|blob|fab\b|lure/],
    ] },
    { k: "salt", label: "Saltwater", subs: [
      ["shrimp", "Shrimp", /shrimp|prawn|gotcha|charlie/],
      ["crab", "Crabs", /crab|merkin|raghead/],
      ["baitfish", "Baitfish", /baitfish|minnow|mullet|anchov|silverside|sardine|pilchard|deceiver|clouser|herring|menhaden|bunker|glass minnow|sand eel|sand lance|seaducer/],
      ["topwater", "Poppers & topwater", /popper|topwater|gurgler|slider|crease|diver/],
      ["worm", "Worms & squid", /worm|squid|palolo|cuda|needle/],
      ["tarpon", "Tarpon flies", /tarpon|toad|cockroach|black death/],
      ["flats", "Bonefish & permit", /bonefish|permit|flats|bitters|crazy charlie|gotcha/],
      ["inshore", "Redfish, snook & trout", /redfish|red drum|snook|seatrout|sea trout|spotted|flounder|spoon/],
    ] },
    { k: "warm", label: "Bass, panfish & carp", subs: [
      ["topwater", "Poppers & divers", /popper|diver|slider|gurgler|frog|mouse|topwater|bug\b|hair bug|deer hair/],
      ["crayfish", "Crayfish", /crayfish|crawfish|craw\b/],
      ["panfish", "Panfish flies", /panfish|bluegill|sunfish|crappie|bream|spider|sponge/],
      ["carp", "Carp flies", /carp|mulberry|hybrid/],
      ["subsurface", "Streamers & jigs", /streamer|jig|minnow|baitfish|leech|bugger|clouser|game changer/],
    ] },
    { k: "pike", label: "Pike & musky", subs: [] },
    { k: "salmon", label: "Salmon & steelhead", subs: [
      ["classic", "Classic & hairwing salmon", /salmon|hairwing|featherwing|jock scott|green highlander|thunder|lightning|ally|sheep|stoat|collie/],
      ["spey", "Spey & dee flies", /spey|dee\b|akroyd|intruder/],
      ["steelhead", "Steelhead flies", /steelhead|skunk|intruder|egg.sucking/],
      ["shrimp", "Salmon shrimp", /shrimp|prawn|general practitioner|cascade/],
      ["tube", "Tube flies", /tube/],
    ] },
    { k: "egg", label: "Eggs & worms", subs: [] },
    { k: "other", label: "Other", subs: [] },
  ];

  const text = f => `${f.name || ""} ${f.fly_type || ""} ${f.description || ""} ${f.imitates || ""}`.toLowerCase();
  function catOf(f) {
    const t = (f.fly_type || "").toLowerCase(), n = (f.name || "").toLowerCase(), both = t + " " + n;
    if (/\begg\b|glo.?bug|\bblob\b/.test(t)) return "egg";
    if (/salmon|steelhead|spey|tube fly/.test(t)) return "salmon";
    if (/pike|musky|muskie/.test(both)) return "pike";
    if (f.water_type === "salt" || /saltwater|tarpon|bonefish|permit|\(salt/.test(t)) return "salt";
    if (/bass|panfish|popper|topwater|diver|slider|carp|gurgler|crayfish|crawfish/.test(t)) return "warm";
    if (/emerger|cripple/.test(t)) return "emerger";
    if (/\(wet\)/.test(t)) return "wet"; // e.g. "Hopper (wet)": a pulled, sunk stillwater hopper
    if (/mayfly.*(dun|spinner|spent)/.test(t)) return "dry";
    if (/dry|hopper|\bdun\b|spinner|terrestrial|stillwater dry/.test(t)) return "dry";
    if (/wet|spider|soft hackle|loch/.test(t)) return "wet";
    if (/streamer|lure|leech|baitfish|bugger|zonker|sculpin|clouser|booby|minnow|deceiver|\bfry\b|jig fly|rope fly|shad fly/.test(t)) return "streamer";
    if (/nymph|larva|pupa|midge|buzzer|scud|sowbug|worm|\bbug\b|damsel|shrimp/.test(t)) return /worm/.test(t) && !/nymph/.test(t) ? "egg" : "nymph";
    return "other";
  }
  function subsOf(f, cat) {
    const c = CATS.find(x => x.k === (cat || catOf(f))); if (!c) return [];
    const t = text(f); return c.subs.filter(s => s[2].test(t)).map(s => s[0]);
  }
  // Every recipe's category and subcategories, plus counts, in one pass.
  function index(flies) {
    const counts = {}; const by = new Map();
    flies.forEach(f => { const c = catOf(f), s = subsOf(f, c); by.set(f, { c, s }); const e = counts[c] ||= { n: 0, subs: {} }; e.n++; s.forEach(k => e.subs[k] = (e.subs[k] || 0) + 1); });
    return { counts, of: f => by.get(f) || { c: catOf(f), s: subsOf(f) } };
  }
  g.FlyCats = { CATS, catOf, subsOf, index, label: (c, s) => { const C = CATS.find(x => x.k === c); if (!C) return ""; if (!s) return C.label; const S = C.subs.find(x => x[0] === s); return S ? S[1] : C.label; } };
})(typeof window !== "undefined" ? window : globalThis);
