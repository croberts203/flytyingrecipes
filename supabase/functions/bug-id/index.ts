import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

// Hatch Match photo ID for Fly Bench (freshwater).
//   mode "identify" (default): every aquatic bug in a photo of a tray / dish / cup -> taxa from the Hatch Match list.
//   mode "clarity": a photo of the river -> water clarity and light.
// Same pattern as species-id: signed-in users only, ANTHROPIC_API_KEY secret, daily limit per user.

const DAILY_LIMIT = 30;        // Hatch Match Pro: photo IDs per day (fair-use cap)
const FREE_PER_MONTH = 3;      // free accounts: bug photo IDs per calendar month; water photos are Pro only
const MODEL = Deno.env.get("BUG_ID_MODEL") ?? Deno.env.get("SPECIES_ID_MODEL") ?? "claude-sonnet-5-5";
const COLORS = ["olive", "brown", "tan", "black", "cream", "amber", "green", "red", "gray"];

// Keep in step with /hatchmatch/data.js (TAXA).
const TAXA = `baetidae: Small swimming mayfly (Blue-winged olive (Baetis); Baetidae), 3-9 mm. Slim and streamlined, like a tiny minnow. Darts with flicks of the abdomen. Tails often fringed with hairs; middle tail can be short.
callibaetis: Stillwater swimming mayfly (Speckled dun (Callibaetis); Baetidae: Callibaetis), 6-12 mm. Swimmer shape with large leaf gills on the abdomen. Mottled tan to olive. Lakes, ponds and slow weedy water.
ephemerellidae: Crawling mayfly (PMD, Sulphur, Hendrickson; Ephemerellidae), 6-12 mm. Stocky, rounded body that crawls rather than swims. Gills sit on top of the abdomen (look from above). Often banded legs and tails.
drunella: Large crawling mayfly (Green drake (Drunella); Ephemerellidae: Drunella), 12-18 mm. Big, spiny, heavily built crawler. Thick front legs with teeth. Dark olive to brown.
heptageniidae: Flat clinging mayfly (March brown, Light Cahill, Quill Gordon; Heptageniidae), 7-15 mm. Flattened top to bottom; head wider than the body. Legs splay out to the sides. Plate gills on each side; clings to the tops and undersides of rocks.
isonychiidae: Large dark swimming mayfly (Slate drake (Isonychia); Isonychiidae), 10-16 mm. Torpedo shaped, dark brown to almost black. Pale stripe down the middle of the back. Hairy front legs used to strain food.
ephemeridae: Burrowing mayfly (Hex, brown drake, yellow drake; Ephemeridae), 15-35 mm. Long, pale body with feathery gills held over the back. Tusks sticking out in front of the head. Shovel-like front legs for digging in silt.
tricorythodes: Tiny dark crawling mayfly (Trico, Caenis; Leptohyphidae / Caenidae), 2-5 mm. Very small and squat. Square gill covers on top of the abdomen. Dark brown to black.
pteronarcyidae: Giant stonefly (Salmonfly, giant black stone; Pteronarcyidae), 30-50 mm. Huge, dark and heavily armored. Tufts of gills under the thorax and first abdominal segments. Lives 2 to 3 years, so present all year.
perlidae: Golden stonefly (Golden stone, perlid stones; Perlidae), 15-35 mm. Golden to brown with a bold mottled pattern on the head and thorax. Tufted gills at the base of the legs. Fast, predatory crawler.
perlodidae: Medium patterned stonefly (Yellow sally, Skwala; Perlodidae / Chloroperlidae), 8-20 mm. Smaller and slimmer than goldens. Yellowish or olive with fine stripes. No gill tufts on the thorax.
smallstones: Small dark stonefly (Little black stone, winter stones; Capniidae / Nemouridae / Taeniopterygidae), 5-12 mm. Small, slender and dark. Often hatches on snow in winter. Wing pads close together.
hydropsychidae: Net-spinning caddis larva (Spotted sedge (Hydropsyche); Hydropsychidae), 8-20 mm. No case; curled, grub-like. Hard plates on top of all three thorax segments. Fluffy gill tufts under the abdomen.
rhyacophilidae: Free-living caddis larva (Green rock worm (Rhyacophila); Rhyacophilidae), 10-20 mm. No case and bright green to olive. Hard plate only on the first thorax segment. Deep grooves between segments.
casedcaddis: Cased caddis larva (Grannom, cinnamon and October caddis; Brachycentridae / Limnephilidae and others), 6-25 mm. Lives in a case built from sand, pebbles or plant bits. Only the head and legs stick out. Case shape and material vary by family.
caddispupa: Caddis pupa (Emerging caddis; Trichoptera (pupa)), 6-18 mm. Legs and wings folded in a sheath along the body. Long antennae swept back. Swims to the surface in a shiny bubble of gas.
chironomid: Midge larva (Chironomid, bloodworm; Chironomidae (larva)), 2-15 mm. Thin, segmented and worm-like. Small hard head capsule. Tiny stubby prolegs at both ends; red ones carry hemoglobin.
midgepupa: Midge pupa (Chironomid pupa, buzzer; Chironomidae (pupa)), 2-15 mm. Curved body with a swollen thorax. White tufted gills on top of the head. Hangs under the surface film before hatching.
simuliidae: Black fly larva (Black fly; Simuliidae), 3-8 mm. Shaped like a bowling pin, fat at the rear. Attached to rocks by its back end. Fan-shaped mouthparts on the head.
tipulidae: Crane fly larva (Crane fly; Tipulidae), 15-50 mm. Big, soft, fat grub with no legs. Head pulls back into the body. Fleshy lobes around the rear breathing spot.
zygoptera: Damselfly nymph (Damsel; Zygoptera), 12-30 mm. Long and slender. Three paddle-shaped gills at the tail. Swims with a side-to-side wiggle.
anisoptera: Dragonfly nymph (Dragonfly; Anisoptera), 15-45 mm. Wide, chunky abdomen with no tails or gills showing. Large eyes. Jets forward by squirting water.
amphipoda: Scud (Freshwater shrimp; Amphipoda), 5-20 mm. Flattened side to side and curled. Many legs; swims on its side. Turns orange or pink when dead.
isopoda: Sowbug (Aquatic sowbug, cress bug; Isopoda), 5-15 mm. Flattened top to bottom, like a pill bug. Gray and many-legged. Crawls slowly on weed and leaves.
decapoda: Crayfish (Crawdad; Decapoda: Astacoidea), 20-120 mm. Big claws and a hard shell. Fan-shaped tail it uses to dart backward. Hides under rocks.
annelida: Aquatic worm (San Juan worm; Oligochaeta), 10-60 mm. Smooth, soft worm with no head capsule and no legs. Red, pink or tan. Washed out by rising water.
hirudinea: Leech (Leech; Hirudinea), 15-80 mm. Flattened and stretchy with a sucker at each end. Swims in an up-and-down undulation. No legs, no head capsule.
megaloptera: Hellgrammite (Dobsonfly larva; Corydalidae), 25-90 mm. Big pincer jaws. Fleshy filaments along both sides of the abdomen. Two hooked prolegs at the rear.
hemiptera: Water boatman / backswimmer (Corixa, backswimmer; Corixidae / Notonectidae), 4-15 mm. Oval, beetle-like body. Long oar-shaped back legs. Carries a silver air bubble.`;
const IDS = new Set(TAXA.split("\n").map((l) => l.split(":")[0].trim()));

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function identifyPrompt(b: Record<string, unknown>) {
  const ctx: string[] = [];
  if (b.month) ctx.push(`Month: ${MONTHS[Number(b.month) - 1] ?? ""}.`);
  if (b.region) ctx.push(`US region code: ${b.region}.`);
  if (b.water) ctx.push(`Water type sampled: ${b.water}.`);
  if (b.length_mm) ctx.push(`The angler measured one bug at ${b.length_mm} mm (head to end of abdomen, tails excluded).`);
  return `You are an aquatic entomologist helping a fly angler. The photo shows bugs collected from a freshwater river or lake, usually in a white tray, dish or cup, often over a millimetre grid.
${ctx.join(" ")}

Identify EVERY kind of aquatic invertebrate you can see. Use ONLY these taxon ids:
${TAXA}

Rules:
- Use tails, gills (position and shape), claws, wing pads, body shape (clinger/swimmer/crawler/burrower), cases and prolegs. Do not guess species.
- If a mm grid, ruler or coin is visible, estimate each bug's body length in mm (head to end of abdomen, no tails). Otherwise use null.
- wing_pads: "light" (same color as body), "darkening", "dark" (black and swollen: hatching soon), or "none".
- stage: "nymph", "larva", "pupa" or "adult".
- color: the main body color, one of ${COLORS.join(", ")}.
- count: how many of that kind you can see.
- Order bugs by how many there are (most first). Put the most common one in taxon_id.
- confidence per bug: "high", "medium" or "low". Be honest; blurry or tiny bugs are "low".
- If no aquatic bug is visible, set not_an_insect true and say why in quality_tip.

Reply with ONLY this JSON, no other text:
{"not_an_insect": boolean, "taxon_id": string|null, "confidence": "high"|"medium"|"low", "stage": string, "wing_pads": string, "length_mm": number|null, "color": string,
 "features": [string], "bugs": [{"taxon_id": string, "count": number, "stage": string, "wing_pads": string, "length_mm": number|null, "color": string, "confidence": string, "features": [string]}],
 "alternatives": [{"taxon_id": string, "why": string}], "quality_tip": string}
"features" are short phrases naming what you saw (for example "three tails", "gills along the abdomen"). quality_tip is one short sentence on how to get a better photo, or "" if it was good.`;
}

const CLARITY_PROMPT = `You are a fly fishing guide. The photo shows a river, stream or lake. Judge the water clarity and the light.
clarity: "clear" (bottom visible 3 ft or more), "slight" (1 to 3 ft), "stained" (6 to 12 in), "muddy" (under 6 in).
light: "bright" (strong sun or glare), "flat" (overcast or soft light), "low" (dawn, dusk or deep shade), "dark" (night).
tint: one or two words such as "green", "tea-colored", "brown", "milky" or "none".
visibility: a short estimate such as "2 ft".
If the photo does not show water, set clarity null.
Reply with ONLY JSON: {"clarity": string|null, "light": string, "tint": string, "visibility": string, "reason": string (one short sentence)}`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) return json({ error: "not_configured", message: "Photo ID is not set up yet. Use the field key." }, 503);

  const service = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
  const { data: { user }, error: uerr } = await service.auth.getUser(token);
  if (uerr || !user) return json({ error: "unauthorized", message: "Sign in to use photo ID." }, 401);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400); }

  const today = new Date().toISOString().slice(0, 10);
  const monthStart = today.slice(0, 8) + "01";
  const [{ data: ent }, { data: days }] = await Promise.all([
    service.from("entitlements").select("active,expires_at").eq("user_id", user.id).eq("entitlement", "hatch_pro").maybeSingle(),
    service.from("hatch_ai_usage").select("day,count").eq("user_id", user.id).gte("day", monthStart),
  ]);
  const pro = !!ent?.active && (!ent.expires_at || new Date(ent.expires_at) > new Date());
  const used = (days ?? []).find((d) => d.day === today)?.count ?? 0;
  const usedMonth = (days ?? []).reduce((a, d) => a + (d.count ?? 0), 0);
  if (body.mode === "status") return json({ pro, free_left: pro ? null : Math.max(0, FREE_PER_MONTH - usedMonth) });
  if (!pro && body.mode === "clarity") return json({ error: "upgrade", feature: "clarity", message: "Reading the water from a photo is part of Hatch Match Pro." }, 402);
  if (!pro && usedMonth >= FREE_PER_MONTH) return json({ error: "upgrade", feature: "scans", message: `You've used your ${FREE_PER_MONTH} free photo IDs this month. Upgrade to Hatch Match Pro for unlimited scans, or use the field key.` }, 402);
  if (used >= DAILY_LIMIT) return json({ error: "limit", message: `Daily photo limit (${DAILY_LIMIT}) reached. Use the field key.` }, 429);
  const image = String(body.image ?? "").replace(/^data:[^;]+;base64,/, "");
  const mediaType = String(body.media_type ?? "image/jpeg");
  if (!image || image.length > 7_000_000) return json({ error: "bad_image", message: "Send a JPEG under about 5 MB." }, 400);
  const mode = body.mode === "clarity" ? "clarity" : "identify";

  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: mode === "clarity" ? 300 : 1200,
      messages: [{ role: "user", content: [
        { type: "image", source: { type: "base64", media_type: mediaType, data: image } },
        { type: "text", text: mode === "clarity" ? CLARITY_PROMPT : identifyPrompt(body) },
      ] }],
    }),
  });
  if (!r.ok) {
    console.error("anthropic error", r.status, await r.text());
    return json({ error: "upstream", message: "Photo ID is unavailable right now. Use the field key." }, 502);
  }
  const out = await r.json();
  const text: string = (out.content ?? []).filter((c: { type: string }) => c.type === "text").map((c: { text: string }) => c.text).join("");
  let result: Record<string, unknown>;
  try { result = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)); }
  catch { result = mode === "clarity" ? { clarity: null, reason: "Couldn't read that photo." } : { not_an_insect: true, quality_tip: "Couldn't read that photo. Try again in better light." }; }

  if (mode === "identify") {
    // Drop anything outside the known list so the app never shows an unknown id.
    const ok = (id: unknown) => typeof id === "string" && IDS.has(id);
    result.bugs = Array.isArray(result.bugs) ? (result.bugs as Record<string, unknown>[]).filter((b) => ok(b.taxon_id)).slice(0, 8) : [];
    if (!ok(result.taxon_id)) result.taxon_id = (result.bugs as Record<string, unknown>[])[0]?.taxon_id ?? null;
    result.alternatives = Array.isArray(result.alternatives) ? (result.alternatives as Record<string, unknown>[]).filter((a) => ok(a.taxon_id)).slice(0, 3) : [];
  }

  // A photo with no bugs in it doesn't use up a scan.
  const counted = mode === "clarity" ? result.clarity != null : !!result.taxon_id;
  if (counted) await service.from("hatch_ai_usage").upsert({ user_id: user.id, day: today, count: used + 1 });
  const n = counted ? 1 : 0;
  return json({ ...result, pro, remaining_today: DAILY_LIMIT - used - n, free_left: pro ? null : Math.max(0, FREE_PER_MONTH - usedMonth - n) });
});
