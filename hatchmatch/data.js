/* Hatch Match: shared entomology data for the app and the website.
   Tie & Tide. Fly ids and names are Fly Bench recipes (app.flytyingrecipes.org).
   Sizes are body length in mm, head to end of abdomen, tails not counted.
   Emergence months are typical for mid-latitude US rivers; the app shifts them for region. */
(function (root) {
  const FLYBENCH = "https://app.flytyingrecipes.org";
  const slug = (n) => n.toLowerCase().replace(/['’.]/g, "").replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const F = (id, name, role, note) => ({ id, name, role, note: note || "", slug: slug(name) });

  /* role: nymph | larva | emerger | pupa | general */
  const GROUPS = {
    mayfly:   { name: "Mayflies",     sci: "Ephemeroptera", key: "3 tails (sometimes 2), gills along the sides of the abdomen, one claw on each foot" },
    stonefly: { name: "Stoneflies",   sci: "Plecoptera",    key: "2 tails, no gills on the abdomen, two claws on each foot, two sets of wing pads" },
    caddis:   { name: "Caddisflies",  sci: "Trichoptera",   key: "No tails, a pair of hooks at the rear, often living in a case of sand or sticks" },
    trueflies:{ name: "Midges & true flies", sci: "Diptera", key: "No jointed legs, worm-like and segmented; pupae curl with a swollen thorax" },
    odonata:  { name: "Damsels & dragons",  sci: "Odonata", key: "Hinged lower lip for grabbing prey; damsels have 3 paddle gills, dragons are wide with none" },
    crust:    { name: "Crustaceans",  sci: "Amphipoda, Isopoda, Decapoda", key: "More than 6 legs" },
    other:    { name: "Other food",   sci: "Worms, leeches, hellgrammites, water bugs", key: "" },
  };

  /* Body-shape parameters drive the drawn illustration (see art()). */
  const TAXA = [
    { id: "baetidae", hatchHow: 'Mature nymphs swim to the surface and the duns pop out in the film, often in big numbers on cool, cloudy, drizzly afternoons. Several generations a year mean spring and fall hatches, and winter hatches on tailwaters.', fishReact: 'Before the hatch, trout move up into riffles and runs and pick off drifting nymphs, flashing as they turn. Once duns appear, fish hold just under the surface and sip quietly, leaving small rings. Crippled duns stuck in their shucks get eaten first.', group: "mayfly", name: "Small swimming mayfly", common: "Blue-winged olive (Baetis)", sci: "Baetidae",
      form: "swimmer", size: [3, 9], colors: ["olive", "brown", "tan"],
      traits: ["Slim and streamlined, like a tiny minnow", "Darts with flicks of the abdomen", "Tails often fringed with hairs; middle tail can be short"],
      where: "Riffles and weedy runs; tailwaters all winter", emerge: [3, 4, 5, 9, 10, 11], time: "Overcast and drizzly afternoons",
      art: { shape: "slim", tails: 3, gills: true, pads: true },
      flies: [F(150, "Juju Baetis", "nymph"), F(109, "Flashback Pheasant Tail", "nymph"), F(147, "Perdigon", "nymph", "Fast, deep water"), F(515, "Craven's Baetis", "nymph"),
              F(117, "RS2", "emerger"), F(167, "Barr's Emerger", "emerger"), F(888, "CDC BWO Emerger", "emerger"), F(224, "Pheasant Tail Soft Hackle", "emerger", "Swing it")] },
    { id: "callibaetis", hatchHow: 'Nymphs swim up from the weed beds and hatch in the film on calm late mornings; spinners fall back onto the water about a day later.', fishReact: 'Trout cruise the weed edges in lazy loops, eating swimming nymphs a foot or two down, then sip emergers and spinners in the surface. Watch which way a cruiser is heading and lead it.', group: "mayfly", name: "Stillwater swimming mayfly", common: "Speckled dun (Callibaetis)", sci: "Baetidae: Callibaetis",
      form: "swimmer", size: [6, 12], colors: ["tan", "olive", "gray"], still: true,
      traits: ["Swimmer shape with large leaf gills on the abdomen", "Mottled tan to olive", "Lakes, ponds and slow weedy water"],
      where: "Weed beds in lakes and slow rivers", emerge: [5, 6, 7, 8, 9], time: "Late morning",
      art: { shape: "slim", tails: 3, gills: true, gillSize: 1.5, pads: true },
      flies: [F(369, "Callibaetis Nymph", "nymph"), F(973, "American Pheasant Tail", "nymph"), F(744, "Gold Ribbed Hare's Ear", "nymph"), F(592, "Callibaetis Emerger", "emerger")] },
    { id: "ephemerellidae", hatchHow: 'Nymphs drift loose and wriggle to the surface; many duns struggle to get out of the shuck in the film. Hendricksons come off at midday in spring, PMDs and Sulphurs in the late afternoon and evening into summer.', fishReact: 'Fish key on the drifting nymphs during the hour before the hatch, then turn to emergers just under the film with slow, confident head-and-tail rises. Spinner falls at dusk bring the biggest, most selective risers.', group: "mayfly", name: "Crawling mayfly", common: "PMD, Sulphur, Hendrickson", sci: "Ephemerellidae",
      form: "crawler", size: [6, 12], colors: ["brown", "olive", "tan", "amber"],
      traits: ["Stocky, rounded body that crawls rather than swims", "Gills sit on top of the abdomen (look from above)", "Often banded legs and tails"],
      where: "Gravel and cobble riffles, weedy flats", emerge: [4, 5, 6, 7, 8], time: "Midday (Hendricksons) to evening (Sulphurs)",
      art: { shape: "stocky", tails: 3, gills: true, gillTop: true, pads: true },
      flies: [F(973, "American Pheasant Tail", "nymph"), F(113, "Frenchie", "nymph", "Euro nymphing"), F(462, "Hare's Ear Jig", "nymph"), F(1158, "PMD Biot Nymph", "nymph"),
              F(521, "Barr Emerger PMD", "emerger"), F(762, "Sulphur Soft Hackle", "emerger"), F(522, "PMD Cripple", "emerger", "In the film")] },
    { id: "drunella", hatchHow: 'Big nymphs crawl and drift toward slower edges, then hatch on the surface in the early afternoon. Hatches are short but heavy.', fishReact: 'Large trout that ignore small flies move up for these. Fish take the clumsy, drifting nymphs hard, then splash at duns that sit on the water to dry their wings.', group: "mayfly", name: "Large crawling mayfly", common: "Green drake (Drunella)", sci: "Ephemerellidae: Drunella",
      form: "crawler", size: [12, 18], colors: ["olive", "brown"],
      traits: ["Big, spiny, heavily built crawler", "Thick front legs with teeth", "Dark olive to brown"],
      where: "Fast freestone water in the West", emerge: [6, 7], time: "Early afternoon",
      art: { shape: "stocky", tails: 3, gills: true, gillTop: true, pads: true, spiny: true },
      flies: [F(361, "Green Drake Nymph", "nymph"), F(744, "Gold Ribbed Hare's Ear", "nymph", "Size up, olive"), F(213, "Hare's Ear Soft Hackle", "emerger")] },
    { id: "heptageniidae", hatchHow: 'Many clingers hatch at or near the bottom or crawl to the edges; the duns rise to the surface already out of the shuck, so the emergence is spread over the afternoon and evening.', fishReact: 'Fish eat the nymphs as they let go of rocks and swim up, so a swung soft hackle or wet fly works well. Rises are scattered rather than steady because the bugs come off a few at a time.', group: "mayfly", name: "Flat clinging mayfly", common: "March brown, Light Cahill, Quill Gordon", sci: "Heptageniidae",
      form: "clinger", size: [7, 15], colors: ["brown", "tan", "amber"],
      traits: ["Flattened top to bottom; head wider than the body", "Legs splay out to the sides", "Plate gills on each side; clings to the tops and undersides of rocks"],
      where: "Fast riffles, under cobble", emerge: [4, 5, 6, 7, 8], time: "Afternoon to dusk",
      art: { shape: "flat", tails: 3, gills: true, pads: true },
      flies: [F(360, "March Brown Nymph", "nymph"), F(744, "Gold Ribbed Hare's Ear", "nymph"), F(1305, "Hare and Copper", "nymph"),
              F(213, "Hare's Ear Soft Hackle", "emerger"), F(1348, "March Brown Wet Fly", "emerger"), F(742, "Grey Fox Emerger", "emerger")] },
    { id: "isonychiidae", hatchHow: 'Most nymphs swim to shore and crawl out on rocks to hatch, leaving empty shucks on the stones; some hatch in open water at dusk.', fishReact: 'Trout chase the fast-swimming nymphs, so a swung or stripped nymph works better than a dead drift. Look for slashing rises along riffle edges in the evening.', group: "mayfly", name: "Large dark swimming mayfly", common: "Slate drake (Isonychia)", sci: "Isonychiidae",
      form: "swimmer", size: [10, 16], colors: ["brown", "black", "olive"],
      traits: ["Torpedo shaped, dark brown to almost black", "Pale stripe down the middle of the back", "Hairy front legs used to strain food"],
      where: "Fast riffles of eastern and midwestern rivers", emerge: [6, 7, 8, 9, 10], time: "Evening; nymphs crawl out on rocks",
      art: { shape: "slim", tails: 3, gills: true, pads: true, stripe: true },
      flies: [F(353, "Isonychia Nymph", "nymph"), F(227, "Zug Bug", "nymph"), F(112, "Prince Nymph", "nymph"), F(288, "Leadwing Coachman", "emerger", "Swing it")] },
    { id: "ephemeridae", hatchHow: 'Burrowers leave the silt after dark and swim to the surface in huge numbers. The Hex hatch on June and July nights is the main event on silt-bottom rivers and lakes.', fishReact: 'The biggest, most nocturnal browns come out to feed. Fish slurp the large swimming nymphs and emergers with loud gulps in the dark; fish a wiggle nymph slowly near the surface.', group: "mayfly", name: "Burrowing mayfly", common: "Hex, brown drake, yellow drake", sci: "Ephemeridae",
      form: "burrower", size: [15, 35], colors: ["tan", "cream", "amber"],
      traits: ["Long, pale body with feathery gills held over the back", "Tusks sticking out in front of the head", "Shovel-like front legs for digging in silt"],
      where: "Silt and mud bottoms in slow water and lakes", emerge: [5, 6, 7], time: "After dark (Hex), dusk (drakes)",
      art: { shape: "long", tails: 3, gills: true, gillFeather: true, pads: true, tusks: true },
      flies: [F(1072, "Michigan Wiggler", "nymph"), F(1209, "Rogue Hex Nymph", "nymph"), F(509, "Wiggle Nymph", "emerger")] },
    { id: "tricorythodes", hatchHow: 'Tiny duns hatch at dawn, molt into spinners within hours, mate in clouds and fall spent on the water by mid-morning, day after day through late summer.', fishReact: "Trout set up in slow, flat water and sip spent spinners with steady, tiny rises. They're very selective: small flies, fine tippet and a drag-free drift.", group: "mayfly", name: "Tiny dark crawling mayfly", common: "Trico, Caenis", sci: "Leptohyphidae / Caenidae",
      form: "crawler", size: [2, 5], colors: ["black", "brown", "gray"],
      traits: ["Very small and squat", "Square gill covers on top of the abdomen", "Dark brown to black"],
      where: "Slow, silty or weedy water", emerge: [7, 8, 9, 10], time: "Early morning, spinner fall by mid-morning",
      art: { shape: "stocky", tails: 3, gills: true, gillTop: true, pads: true },
      flies: [F(523, "Mercer's Micro Mayfly", "nymph"), F(960, "Small Mayfly Nymph", "nymph"), F(1157, "Pheasant Tail Midge", "nymph")] },

    { id: "pteronarcyidae", hatchHow: 'Nymphs take 2 to 3 years to grow. Before the hatch they migrate to the banks and crawl out on rocks and willows to hatch, mostly at night.', fishReact: 'Trout eat these year-round when high water knocks them loose. During the migration fish move tight to the banks; when adults are flying, big fish smash them on the surface.', group: "stonefly", name: "Giant stonefly", common: "Salmonfly, giant black stone", sci: "Pteronarcyidae",
      form: "stone", size: [30, 50], colors: ["black", "brown"],
      traits: ["Huge, dark and heavily armored", "Tufts of gills under the thorax and first abdominal segments", "Lives 2 to 3 years, so present all year"],
      where: "Big, fast freestone rivers with large rock", emerge: [5, 6, 7], time: "Nymphs migrate to the banks before emerging",
      art: { shape: "stone", tails: 2, pads: true },
      flies: [F(114, "Pat's Rubber Legs", "nymph", "Black/brown"), F(155, "Kaufmann's Stone", "nymph"), F(157, "Bitch Creek Nymph", "nymph"), F(956, "Rogue Stone Salmonfly", "nymph")] },
    { id: "perlidae", hatchHow: 'Nymphs crawl out onto rocks at night and early morning, leaving shucks on the stones; hatches go on for weeks in early summer.', fishReact: 'Fish take drifting nymphs aggressively near the bottom and along the edges. A heavy golden stone nymph makes a good point fly with a small nymph trailing behind it.', group: "stonefly", name: "Golden stonefly", common: "Golden stone, perlid stones", sci: "Perlidae",
      form: "stone", size: [15, 35], colors: ["amber", "tan", "brown"],
      traits: ["Golden to brown with a bold mottled pattern on the head and thorax", "Tufted gills at the base of the legs", "Fast, predatory crawler"],
      where: "Riffles and pocket water", emerge: [6, 7, 8], time: "Night and early morning crawl-out",
      art: { shape: "stone", tails: 2, pads: true, mottled: true },
      flies: [F(156, "Golden Stone Nymph", "nymph"), F(346, "Twenty Incher", "nymph"), F(882, "Barr's Tungstone", "nymph"), F(114, "Pat's Rubber Legs", "nymph", "Golden/brown")] },
    { id: "perlodidae", hatchHow: 'Nymphs crawl to shore to hatch. Skwalas come off in late winter and early spring; Yellow Sallies hatch through summer afternoons.', fishReact: 'Fish eat the crawling nymphs in shallow water near the banks. When adult sallies lay eggs in the evening, trout rise to them in riffles.', group: "stonefly", name: "Medium patterned stonefly", common: "Yellow sally, Skwala", sci: "Perlodidae / Chloroperlidae",
      form: "stone", size: [8, 20], colors: ["amber", "olive", "tan"],
      traits: ["Smaller and slimmer than goldens", "Yellowish or olive with fine stripes", "No gill tufts on the thorax"],
      where: "Riffles and runs", emerge: [3, 4, 5, 6, 7, 8], time: "Skwala late winter; sallies through summer",
      art: { shape: "stoneSlim", tails: 2, pads: true },
      flies: [F(524, "Iron Sally", "nymph"), F(833, "Two Bit Sally", "nymph"), F(744, "Gold Ribbed Hare's Ear", "nymph", "Yellow")] },
    { id: "smallstones", hatchHow: 'Small, dark stoneflies crawl out onto snow and rocks on sunny winter and early spring afternoons, when little else is hatching.', fishReact: 'In cold water trout feed slowly and close to the bottom. A small dark stonefly nymph bounced through slow, deep runs on a sunny afternoon is often the only food on the menu.', group: "stonefly", name: "Small dark stonefly", common: "Little black stone, winter stones", sci: "Capniidae / Nemouridae / Taeniopterygidae",
      form: "stone", size: [5, 12], colors: ["black", "brown"],
      traits: ["Small, slender and dark", "Often hatches on snow in winter", "Wing pads close together"],
      where: "Cold riffles, winter through early spring", emerge: [1, 2, 3, 4, 11, 12], time: "Sunny winter afternoons",
      art: { shape: "stoneSlim", tails: 2, pads: true },
      flies: [F(796, "Little Black Stonefly Nymph", "nymph"), F(813, "Early Black Stonefly Nymph", "nymph"), F(748, "Poxyback Microstone", "nymph"), F(112, "Prince Nymph", "nymph")] },

    { id: "hydropsychidae", hatchHow: 'Larvae seal themselves in a pupal case for a few weeks. Pupae then cut free and rise quickly to the surface in evening hatches through summer.', fishReact: 'Trout eat the larvae all year, especially when they drift at dawn and dusk. During the hatch, fish chase rising pupae with fast, splashy rises, often leaving a boil with no fly visible.', group: "caddis", name: "Net-spinning caddis larva", common: "Spotted sedge (Hydropsyche)", sci: "Hydropsychidae",
      form: "larva", size: [8, 20], colors: ["tan", "olive", "cream"],
      traits: ["No case; curled, grub-like", "Hard plates on top of all three thorax segments", "Fluffy gill tufts under the abdomen"],
      where: "Riffles, in silk nets between rocks", emerge: [5, 6, 7, 8, 9], time: "Evening",
      art: { shape: "grub", tails: 0, prolegs: true, gillTufts: true },
      flies: [F(618, "Hydropsyche Larva", "larva"), F(118, "Walt's Worm", "larva"), F(517, "Czech Nymph", "larva"), F(154, "Breadcrust", "larva")] },
    { id: "rhyacophilidae", hatchHow: 'Free-living larvae pupate under rocks, then the pupae swim to the surface and hatch in the afternoon and evening in spring and fall.', fishReact: 'Larvae drift often, so a green larva pattern is one of the most reliable nymphs in fast water. Fish slash at the rising pupae and at egg-laying adults.', group: "caddis", name: "Free-living caddis larva", common: "Green rock worm (Rhyacophila)", sci: "Rhyacophilidae",
      form: "larva", size: [10, 20], colors: ["green", "olive"],
      traits: ["No case and bright green to olive", "Hard plate only on the first thorax segment", "Deep grooves between segments"],
      where: "Fast, cold, clean riffles", emerge: [4, 5, 6, 9, 10], time: "Afternoon to evening",
      art: { shape: "grub", tails: 0, prolegs: true },
      flies: [F(160, "Green Rock Worm", "larva"), F(619, "Rhyacophila Larva", "larva"), F(733, "Euro Caddis Larva", "larva")] },
    { id: "casedcaddis", hatchHow: 'Larvae seal their case shut, pupate inside, then cut their way out and rise to the surface. Grannoms hatch in heavy spring afternoon hatches.', fishReact: 'Trout eat the larvae, case and all, by nosing along the bottom. During hatches they take the rising pupae with quick swirls just under the surface.', group: "caddis", name: "Cased caddis larva", common: "Grannom, cinnamon and October caddis", sci: "Brachycentridae / Limnephilidae and others",
      form: "cased", size: [6, 25], colors: ["tan", "brown", "cream"],
      traits: ["Lives in a case built from sand, pebbles or plant bits", "Only the head and legs stick out", "Case shape and material vary by family"],
      where: "Slow edges, rocks and wood", emerge: [4, 5, 6, 7, 8, 9, 10], time: "Varies; Grannoms on spring afternoons",
      art: { shape: "grub", tails: 0, caseBody: true },
      flies: [F(381, "Peeking Caddis", "larva"), F(382, "Tungsten Cased Caddis", "larva"), F(383, "Cased Caddis", "larva"), F(836, "Antron Stick Caddis", "larva")] },
    { id: "caddispupa", hatchHow: 'Pupae swim up from the bottom, trapping a shiny bubble of gas under the skin, and the adult pops out at the surface and flies off almost at once.', fishReact: 'Fish take the rising pupae with fast, slashing rises, often jumping clear of the water. A swung soft hackle or sparkle pupa lifted at the end of the drift copies the rise.', group: "caddis", name: "Caddis pupa", common: "Emerging caddis", sci: "Trichoptera (pupa)", stageFixed: "pupa",
      form: "pupa", size: [6, 18], colors: ["olive", "tan", "green", "amber"],
      traits: ["Legs and wings folded in a sheath along the body", "Long antennae swept back", "Swims to the surface in a shiny bubble of gas"],
      where: "Rising through the water before a hatch", emerge: [4, 5, 6, 7, 8, 9, 10], time: "Evening",
      art: { shape: "pupa", tails: 0, antennae: true, pads: true },
      flies: [F(161, "LaFontaine Sparkle Pupa", "pupa"), F(385, "Deep Sparkle Pupa", "pupa"), F(380, "Barr's Graphic Caddis", "pupa"), F(256, "Holy Grail Caddis", "pupa"), F(621, "Soft Hackle Caddis", "emerger", "Swing it")] },

    { id: "chironomid", hatchHow: 'Larvae live in the silt and weed all year. When ready they pupate in tubes in the mud, then the pupae rise to the surface. Some hatch on every day of the year.', fishReact: 'Trout and panfish eat the larvae near the bottom, especially in winter. On tailwaters and lakes midges are often most of what fish eat.', group: "trueflies", name: "Midge larva", common: "Chironomid, bloodworm", sci: "Chironomidae (larva)",
      form: "worm", size: [2, 15], colors: ["red", "olive", "tan", "cream"],
      traits: ["Thin, segmented and worm-like", "Small hard head capsule", "Tiny stubby prolegs at both ends; red ones carry hemoglobin"],
      where: "Everywhere; silt, weeds, tailwaters", emerge: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], time: "Any time; heaviest on calm mornings",
      art: { shape: "thin", tails: 0 },
      flies: [F(512, "Blood Midge", "larva"), F(163, "Brassie", "larva"), F(729, "Acetate Bloodworm", "larva"), F(230, "Black Beauty Midge", "larva"), F(1089, "Simple Midge Larva", "larva")] },
    { id: "midgepupa", hatchHow: 'Pupae rise slowly, then hang under the surface film before the adult splits out. Calm water helps them hatch, so hatches are best on still mornings and evenings.', fishReact: "Fish sip the hanging pupae with tiny nose rises or 'bulges' just under the surface. Lake trout cruise and pick off pupae at a set depth, so set your indicator depth carefully.", group: "trueflies", name: "Midge pupa", common: "Chironomid pupa, buzzer", sci: "Chironomidae (pupa)", stageFixed: "pupa",
      form: "pupa", size: [2, 15], colors: ["black", "red", "olive", "gray"],
      traits: ["Curved body with a swollen thorax", "White tufted gills on top of the head", "Hangs under the surface film before hatching"],
      where: "Just under the surface and rising", emerge: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], time: "Calm mornings and evenings",
      art: { shape: "midgepupa", tails: 0 },
      flies: [F(110, "Zebra Midge", "pupa"), F(165, "Top Secret Midge", "pupa"), F(164, "Mercury Midge", "pupa"), F(469, "Chironomid Pupa", "pupa", "Stillwater"), F(468, "Ice Cream Cone", "pupa", "Stillwater"), F(221, "CDC Midge Pupa", "emerger")] },
    { id: "simuliidae", hatchHow: 'Larvae attach to rocks and weed in fast water, pupate in small cones, and the adults rise to the surface in a bubble of air.', fishReact: 'Trout feeding in weedy riffles take larvae that let go and drift. In spring creeks this can be a major food that fish eat steadily.', group: "trueflies", name: "Black fly larva", common: "Black fly", sci: "Simuliidae",
      form: "worm", size: [3, 8], colors: ["black", "olive", "gray"],
      traits: ["Shaped like a bowling pin, fat at the rear", "Attached to rocks by its back end", "Fan-shaped mouthparts on the head"],
      where: "Fast current over rock and weed", emerge: [4, 5, 6, 7, 8, 9], time: "Daytime",
      art: { shape: "pin", tails: 0 },
      flies: [F(1343, "True Fly Larva", "larva"), F(163, "Brassie", "larva"), F(110, "Zebra Midge", "larva", "Black")] },
    { id: "tipulidae", hatchHow: 'Large larvae live in gravel, leaf packs and stream banks. They pupate in damp soil along the banks and hatch into crane flies in summer.', fishReact: 'Rising water washes these fat, high-calorie larvae out, and trout eat them eagerly. Fish a crane fly larva after rain and when the water rises.', group: "trueflies", name: "Crane fly larva", common: "Crane fly", sci: "Tipulidae",
      form: "grub", size: [15, 50], colors: ["cream", "tan", "olive", "gray"],
      traits: ["Big, soft, fat grub with no legs", "Head pulls back into the body", "Fleshy lobes around the rear breathing spot"],
      where: "Gravel, leaf packs and banks; washed out in high water", emerge: [5, 6, 7, 8, 9], time: "After rain and rising water",
      art: { shape: "grubFat", tails: 0 },
      flies: [F(806, "Crane Fly Larva", "larva"), F(807, "Swimming Crane Fly Larva", "larva"), F(159, "Mop Fly", "larva"), F(118, "Walt's Worm", "larva")] },

    { id: "zygoptera", hatchHow: 'Mature nymphs swim toward shore on warm, sunny mid-mornings and crawl up reeds and stems to hatch.', fishReact: 'Trout and bass cruise the weed edges and chase the wiggling nymphs near the surface. Retrieve a damsel nymph slowly toward shore with short pulls.', group: "odonata", name: "Damselfly nymph", common: "Damsel", sci: "Zygoptera",
      form: "damsel", size: [12, 30], colors: ["olive", "tan", "green", "brown"],
      traits: ["Long and slender", "Three paddle-shaped gills at the tail", "Swims with a side-to-side wiggle"],
      where: "Weedy lakes, ponds and slow edges", emerge: [5, 6, 7, 8], time: "Warm, sunny mid-mornings; nymphs swim to shore",
      art: { shape: "slim", tails: 3, paddles: true, pads: true },
      flies: [F(881, "Barr Damsel", "nymph"), F(60, "Marabou Damsel", "nymph"), F(849, "Gold Bead Damsel", "nymph"), F(738, "Mini Damsel", "nymph")] },
    { id: "anisoptera", hatchHow: 'Nymphs live one to four years, then crawl out on stems and rocks at night to hatch.', fishReact: 'Big trout and bass ambush them near weed beds and drop-offs. A slow, darting retrieve near the bottom copies how the nymphs move.', group: "odonata", name: "Dragonfly nymph", common: "Dragonfly", sci: "Anisoptera",
      form: "dragon", size: [15, 45], colors: ["olive", "brown", "tan"],
      traits: ["Wide, chunky abdomen with no tails or gills showing", "Large eyes", "Jets forward by squirting water"],
      where: "Lakes, ponds, slow rivers, warm water", emerge: [5, 6, 7, 8, 9], time: "Nymphs crawl out on stems at night",
      art: { shape: "wide", tails: 0, pads: true, eyes: true },
      flies: [F(473, "Dragonfly Nymph", "nymph"), F(478, "Carey Special", "nymph"), F(55, "Halfback", "nymph"), F(10, "Woolly Bugger", "nymph", "Olive")] },

    { id: "amphipoda", hatchHow: "Scuds don't hatch. They breed all year in weedy, alkaline water and are always available.", fishReact: 'Trout root through weed beds and eat them steadily; fish holding in weed channels often eat little else. Dead-drift close to the weed or the bottom.', group: "crust", name: "Scud", common: "Freshwater shrimp", sci: "Amphipoda",
      form: "scud", size: [5, 20], colors: ["olive", "gray", "tan", "amber"],
      traits: ["Flattened side to side and curled", "Many legs; swims on its side", "Turns orange or pink when dead"],
      where: "Spring creeks, tailwaters, weedy lakes", emerge: [], time: "All year",
      art: { shape: "scud" },
      flies: [F(152, "Scud", "general"), F(615, "Olive Scud", "general"), F(614, "Orange Scud", "general", "Dead scud color"), F(612, "Rainbow Scud", "general")] },
    { id: "isopoda", hatchHow: "Sowbugs don't hatch; they live and breed all year in weedy spring creeks and tailwaters.", fishReact: 'Trout pick them off the bottom and weed, especially when anglers wading upstream kick them loose. Dead-drift a sowbug low and slow.', group: "crust", name: "Sowbug", common: "Aquatic sowbug, cress bug", sci: "Isopoda",
      form: "sowbug", size: [5, 15], colors: ["gray", "tan", "brown"],
      traits: ["Flattened top to bottom, like a pill bug", "Gray and many-legged", "Crawls slowly on weed and leaves"],
      where: "Spring creeks and tailwaters", emerge: [], time: "All year",
      art: { shape: "sowbug" },
      flies: [F(153, "Sow Bug", "general"), F(257, "Ray Charles", "general"), F(281, "Killer Bug", "general")] },
    { id: "decapoda", hatchHow: "Crayfish don't hatch. They molt as they grow, and soft-shell crayfish after a molt are easy prey.", fishReact: 'Smallmouth, largemouth and big trout hunt them at dusk and at night around rocks. Hop a crayfish pattern along the bottom so it darts backward.', group: "crust", name: "Crayfish", common: "Crawdad", sci: "Decapoda: Astacoidea",
      form: "crayfish", size: [20, 120], colors: ["brown", "olive", "amber"],
      traits: ["Big claws and a hard shell", "Fan-shaped tail it uses to dart backward", "Hides under rocks"],
      where: "Rocky rivers and lakes; bass and big trout food", emerge: [], time: "Most active at dusk and night",
      art: { shape: "crayfish" },
      flies: [F(195, "Crayfish", "general"), F(678, "Smallmouth Crayfish", "general"), F(682, "Rabbit Zonker Crayfish", "general")] },

    { id: "annelida", hatchHow: "Aquatic worms don't hatch; high or rising water washes them out of the bottom.", fishReact: 'Fish key on worms after rain and on tailwaters during flow changes. A San Juan Worm dead-drifted near the bottom is the classic high-water fly.', group: "other", name: "Aquatic worm", common: "San Juan worm", sci: "Oligochaeta",
      form: "worm", size: [10, 60], colors: ["red", "tan", "cream"],
      traits: ["Smooth, soft worm with no head capsule and no legs", "Red, pink or tan", "Washed out by rising water"],
      where: "Silt and gravel; drifting after rain", emerge: [], time: "High or dirty water",
      art: { shape: "worm" },
      flies: [F(115, "San Juan Worm", "general"), F(158, "Squirmy Wormy", "general"), F(1166, "Simple Red Worm", "general")] },
    { id: "hirudinea", hatchHow: "Leeches don't hatch. They are most active swimming in low light and at night.", fishReact: 'Trout, bass and panfish eat them all year in lakes and slow water. A slow, steady retrieve with pauses makes the marabou undulate like a real leech.', group: "other", name: "Leech", common: "Leech", sci: "Hirudinea",
      form: "leech", size: [15, 80], colors: ["black", "olive", "brown", "red"],
      traits: ["Flattened and stretchy with a sucker at each end", "Swims in an up-and-down undulation", "No legs, no head capsule"],
      where: "Lakes, ponds and slow water", emerge: [], time: "All year; low light",
      art: { shape: "leech" },
      flies: [F(591, "Squirrel Leech", "general"), F(416, "Simi Seal Leech", "general"), F(10, "Woolly Bugger", "general")] },
    { id: "megaloptera", hatchHow: 'Larvae live 2 to 3 years under rocks in riffles, then crawl to the banks to pupate in early summer.', fishReact: 'Smallmouth bass and big trout prize them. Bounce a large dark nymph through riffles and pocket water, especially in summer.', group: "other", name: "Hellgrammite", common: "Dobsonfly larva", sci: "Corydalidae",
      form: "hellgrammite", size: [25, 90], colors: ["black", "brown"],
      traits: ["Big pincer jaws", "Fleshy filaments along both sides of the abdomen", "Two hooked prolegs at the rear"],
      where: "Rocky riffles; smallmouth and trout rivers", emerge: [6, 7], time: "Larvae all year",
      art: { shape: "grub", tails: 0, prolegs: true, filaments: true, jaws: true, legs: true },
      flies: [F(456, "Hellgrammite", "general"), F(10, "Woolly Bugger", "general", "Black"), F(114, "Pat's Rubber Legs", "general", "Black")] },
    { id: "hemiptera", hatchHow: 'Water boatmen and backswimmers are true bugs with no nymph-to-adult hatch. In fall they swarm and fly between ponds, landing in the shallows.', fishReact: 'Trout and panfish cruising the shallows grab them as they dart up for air and back down. Use a short, jerky retrieve near the surface.', group: "other", name: "Water boatman / backswimmer", common: "Corixa, backswimmer", sci: "Corixidae / Notonectidae",
      form: "boatman", size: [4, 15], colors: ["brown", "olive", "black"],
      traits: ["Oval, beetle-like body", "Long oar-shaped back legs", "Carries a silver air bubble"],
      where: "Ponds, lake shallows, warm slow water", emerge: [], time: "All year; fall in the shallows",
      art: { shape: "boatman" },
      flies: [F(56, "Hot Spot Corixa", "general"), F(475, "Backswimmer", "general")] },
  ];

  /* When no confident ID: attractors that cover a lot of food. */
  const ATTRACTORS = [F(112, "Prince Nymph", "general"), F(111, "Copper John", "general"), F(148, "Rainbow Warrior", "general"), F(118, "Walt's Worm", "general"), F(744, "Gold Ribbed Hare's Ear", "general")];

  /* Approximate hook-size chart. Match the hook shank to the bug's body (head to end of abdomen). */
  const HOOKS_2XL = [[24, 3.2], [22, 4], [20, 5], [18, 6], [16, 7.5], [14, 9], [12, 11], [10, 13], [8, 15]];
  const HOOKS_3XL = [[10, 17], [8, 20], [6, 24], [4, 28], [2, 33]];
  function hookFor(mm) {
    if (!mm || mm <= 0) return null;
    if (mm > 50) return { size: "1/0", style: "streamer 4XL", note: "Tie it on a streamer hook" };
    const long = mm > 15.5;
    const t = long ? HOOKS_3XL : HOOKS_2XL;
    let best = t[0];
    for (const r of t) if (Math.abs(r[1] - mm) < Math.abs(best[1] - mm)) best = r;
    return { size: String(best[0]), style: long ? "3XL nymph" : "1–2XL nymph", shank: best[1] };
  }


  /* Extra picks by today's conditions (water clarity, temperature, light, flow). */
  const COND = {
    muddy: [F(115, "San Juan Worm", "general"), F(158, "Squirmy Wormy", "general"), F(114, "Pat's Rubber Legs", "general", "Black"), F(10, "Woolly Bugger", "general", "Black"), F(159, "Mop Fly", "general")],
    stained: [F(148, "Rainbow Warrior", "general"), F(149, "Lightning Bug", "general"), F(525, "Hot Spot Pheasant Tail", "general"), F(111, "Copper John", "general", "Red or copper"), F(112, "Prince Nymph", "general")],
    clear: [F(110, "Zebra Midge", "general"), F(147, "Perdigon", "general"), F(117, "RS2", "general"), F(164, "Mercury Midge", "general")],
    cold: [F(110, "Zebra Midge", "general"), F(165, "Top Secret Midge", "general"), F(512, "Blood Midge", "general"), F(153, "Sow Bug", "general"), F(152, "Scud", "general")],
    overcast: [F(888, "CDC BWO Emerger", "emerger"), F(117, "RS2", "emerger"), F(224, "Pheasant Tail Soft Hackle", "emerger")],
    highflow: [F(806, "Crane Fly Larva", "general"), F(115, "San Juan Worm", "general"), F(114, "Pat's Rubber Legs", "general")],
  };

  /* Where to buy sampling gear. Mad River Outfitters is a Tie & Tide partner shop. */
  // Gear for sampling and photographing bugs. Partner shop (Mad River Outfitters) first in each group.
  // kind: "dish" = what goes under the phone for the photo, "net" = collecting, "cup" = carrying bugs home.
  const GEAR = [
    { kind: "dish", name: "Entomology Kit (Wind River)", shop: "Mad River Outfitters", partner: true, price: "$49.95",
      url: "https://www.madriveroutfitters.com/product/entomology-kit/",
      what: "Comes with a petri dish: add a little water and the bugs, set it on the printed mm grid and shoot straight down. Also a collapsible seine, three glass vials, magnifier, thermometer, forceps and a bug guide." },
    { kind: "dish", name: "Clear petri dishes, 90 × 15 mm (2 pack)", shop: "Home Science Tools", partner: false, price: "",
      url: "https://www.homesciencetools.com/product/petri-dishes-polystyrene-2-pack/",
      what: "Flat, clear and shallow: the best way to photograph bugs for Hatch Match. The grid shows through the bottom, so the size reads right. Use a few mm of water." },
    { kind: "dish", name: "Clear 4 oz specimen cups, screw lids (20 pack)", shop: "Walmart", partner: false, price: "about $13",
      url: "https://www.walmart.com/ip/949030976",
      what: "Flat-bottomed and wide. Add an inch of water and a few bugs, set the cup on the mm grid and shoot straight down through the open top." },
    { kind: "dish", name: "White tray and an ice-cube tray", shop: "Any dollar or hardware store", partner: false, price: "a few dollars",
      url: "",
      what: "A white dish pan to dump the net into, and a white ice-cube tray to sort bugs by type before you move them to the clear dish for the photo." },
    { name: "Insta-Seine", shop: "Mad River Outfitters", partner: true, price: "$24.95",
      url: "https://www.madriveroutfitters.com/product/insta-seine/",
      what: "10 × 16 in collapsible seine with a white bullseye for judging bug color. Fits a chest pack." },
    { name: "Landing Net Seine", shop: "Mad River Outfitters", partner: true, price: "$14.95",
      url: "https://www.madriveroutfitters.com/product/landing-net-seine/",
      what: "White mesh that clips over a trout-size landing net to turn it into a bug seine. The cheapest way to start." },
    { name: "Student Grade Kick Net (LaMotte)", shop: "Forestry Suppliers", partner: false, price: "",
      url: "https://www.forestry-suppliers.com/p/78012/36621/lamotte-student-grade-kick-net",
      what: "3 × 3 ft kick net for a full riffle sample. Add two 1¼ in wood dowels for poles." },
    { kind: "cup", name: "Insect Bottles, ½ oz glass", shop: "Mad River Outfitters", partner: true, price: "from $6.50",
      url: "https://www.madriveroutfitters.com/product/insect-bottles/",
      what: "Screw-cap glass bottles big enough for stoneflies and crane fly larvae. Tip the bug into a flat dish to photograph; the curved side of a bottle distorts size." },
    { kind: "cup", name: "Clear snap-cap collecting vials (12 pack)", shop: "Home Science Tools", partner: false, price: "",
      url: "https://www.homesciencetools.com/collecting-vials-styrene-3-dram-12-pack",
      what: "Light plastic vials for carrying small nymphs and midges back to the truck or the vise." },
  ];

  const HOOK_STEPS = ["24", "22", "20", "18", "16", "14", "12", "10", "8", "6", "4", "2"];
  /* steps > 0 = bigger hook (smaller number) */
  function shiftHook(size, steps) {
    const i = HOOK_STEPS.indexOf(String(size));
    if (i < 0 || !steps) return String(size);
    return HOOK_STEPS[Math.max(0, Math.min(HOOK_STEPS.length - 1, i + steps))];
  }
  /* WMO weather code + cloud cover to a sky word */
  function skyFrom(code, cloud) {
    if (code >= 95) return "storm";
    if (code >= 51) return "rain";
    if (code === 45 || code === 48) return "overcast";
    if (cloud >= 75) return "overcast";
    if (cloud >= 30) return "partly";
    return "sun";
  }

  const COLORS = {
    olive: "#6b7a3a", brown: "#6a4a2e", tan: "#b9935e", black: "#22211f", cream: "#e8dcb8", amber: "#c4862f",
    green: "#5f9a3c", red: "#a8322b", gray: "#7d8288",
  };

  /* US regions with an emergence shift in months: negative is earlier. */
  const REGIONS = [
    { id: "se", name: "Southeast / Gulf", shift: -1 }, { id: "app", name: "Southern Appalachians", shift: -1 },
    { id: "ma", name: "Mid-Atlantic", shift: 0 }, { id: "ne", name: "Northeast", shift: 1 },
    { id: "mw", name: "Midwest / Driftless", shift: 0 }, { id: "gl", name: "Great Lakes / Upper Midwest", shift: 1 },
    { id: "rm", name: "Rocky Mountains", shift: 1 }, { id: "sw", name: "Southwest", shift: -1 },
    { id: "ca", name: "California", shift: 0 }, { id: "pnw", name: "Pacific Northwest", shift: 0 },
  ];
  function regionFromLatLng(lat, lng) {
    if (lng < -116) return lat > 42 ? "pnw" : "ca";
    if (lng < -103) return lat < 36 ? "sw" : "rm";
    if (lng < -90) return lat > 44 ? "gl" : lat < 33 ? "se" : "mw";
    if (lat < 33) return "se";
    if (lat < 36.5) return lng < -81 ? "app" : "se";
    if (lat < 41) return "ma";
    return lat > 43 && lng < -84 ? "gl" : "ne";
  }
  function emergingNow(taxon, month, regionId) {
    if (!taxon.emerge.length) return null;
    const r = REGIONS.find((x) => x.id === regionId) || { shift: 0 };
    const set = new Set(taxon.emerge.map((m) => ((m - 1 + r.shift + 12) % 12) + 1));
    if (set.has(month)) return "now";
    if (set.has((month % 12) + 1)) return "soon";
    return "later";
  }
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  /* Field key: a series of questions; each answer goes to another question or a taxon id. */
  const KEY = {
    start: { q: "How many legs can you see?", help: "Look at the thorax, just behind the head.", a: [
      ["None: worm, grub or maggot shape", "nolegs"], ["Six jointed legs", "six"], ["More than six legs", "many"], ["Legs folded in a sheath (a pupa)", "pupa"]] },
    nolegs: { q: "Which fits best?", a: [
      ["Thin, segmented, small hard head", "chironomid"], ["Bowling-pin shape, fat at the rear", "simuliidae"],
      ["Big soft fat grub, lobes at the rear", "tipulidae"], ["Smooth worm, no head", "annelida"], ["Flat and stretchy, suckers at the ends", "hirudinea"]] },
    many: { q: "What shape is it?", a: [["Flat side to side, curls up, swims on its side", "amphipoda"], ["Flat top to bottom, gray, pill-bug like", "isopoda"], ["Big claws and a fan tail", "decapoda"]] },
    pupa: { q: "Which fits best?", a: [["Long antennae swept back, wing pads at the sides", "caddispupa"], ["Curved, swollen thorax, white tufts on the head", "midgepupa"]] },
    six: { q: "What's at the tail end?", a: [
      ["Three thin tails (or two) and gills along the abdomen", "mayfly"], ["Two tails, no gills on the abdomen", "stone"],
      ["Three flat paddles", "zygoptera"], ["No tails, wide abdomen", "anisoptera"],
      ["No tails, two hooks at the rear", "caddis"], ["Big jaws and filaments along the sides", "megaloptera"], ["Oval body with oar-like back legs", "hemiptera"]] },
    caddis: { q: "Is it in a case?", a: [["Yes, a case of sand, pebbles or sticks", "casedcaddis"], ["No case, bright green", "rhyacophilidae"], ["No case, tan or olive with gill tufts underneath", "hydropsychidae"]] },
    stone: { q: "How long is the body?", help: "Use the mm grid.", a: [["Over 30 mm, very dark", "pteronarcyidae"], ["15–35 mm, golden with a bold pattern", "perlidae"], ["8–20 mm, yellowish or olive, slim", "perlodidae"], ["Under 12 mm, dark and slim", "smallstones"]] },
    mayfly: { q: "What body shape?", help: "This decides the pattern more than anything else.", a: [
      ["Flat, head wider than body, legs splayed (clinger)", "heptageniidae"], ["Slim and streamlined, darts like a minnow (swimmer)", "swim"],
      ["Stocky, gills on top of the abdomen (crawler)", "crawl"], ["Long and pale, tusks, feathery gills over the back (burrower)", "ephemeridae"]] },
    swim: { q: "Which swimmer?", a: [["Small (under 9 mm), olive or brown, in a river", "baetidae"], ["Big and dark with a pale stripe down the back", "isonychiidae"], ["Mottled, in a lake or pond", "callibaetis"]] },
    crawl: { q: "How big?", a: [["Tiny (under 5 mm) and dark", "tricorythodes"], ["6–12 mm, brown, olive or amber", "ephemerellidae"], ["Large and spiny (12 mm or more)", "drunella"]] },
  };

  /* Draw a bug from its art parameters as an SVG string (top view, head to the right). */
  function art(taxon, opt) {
    opt = opt || {};
    const a = taxon.art || {};
    const col = COLORS[opt.color || taxon.colors[0]] || "#6b7a3a";
    const dark = "rgba(0,0,0,.55)", pad = opt.padTone == null ? 0.35 : opt.padTone;
    const W = 160, H = 80, cy = 40;
    let s = "", legs = "";
    const ell = (x, y, rx, ry, f, extra) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${extra || ""}/>`;
    const line = (x1, y1, x2, y2, w, c) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c || col}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
    const sixLegs = (xs, spread) => xs.map((x, i) => [-1, 1].map((d) => {
      const kx = x + (i - 1) * 6, ky = cy + d * spread, fx = kx + (i - 1) * 9 + 2, fy = ky + d * 6;
      return `<path d="M${x} ${cy + d * 4}L${kx} ${ky}L${fx} ${fy}" stroke="${col}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    }).join("")).join("");
    const shape = a.shape;
    const profiles = {
      slim: { segs: 10, w: [3, 3.5, 4, 4.5, 5, 5.5, 6, 6, 6.5, 6.5], th: 8, head: 6.5, len: 100 },
      stocky: { segs: 9, w: [4, 5, 6, 7, 7.5, 8, 8, 8, 8], th: 10, head: 7.5, len: 90 },
      flat: { segs: 9, w: [3, 4, 5, 6, 7, 8, 9, 9, 9], th: 12, head: 12, len: 92 },
      long: { segs: 10, w: [3, 4, 4.5, 5, 5.5, 6, 6, 6, 6, 6], th: 7, head: 6, len: 120 },
      stone: { segs: 10, w: [3, 4, 5, 6, 6.5, 7, 7.5, 7.5, 7.5, 7.5], th: 9.5, head: 8, len: 110 },
      stoneSlim: { segs: 10, w: [2.5, 3, 3.5, 4, 4.5, 5, 5, 5, 5, 5], th: 6.5, head: 5.5, len: 105 },
      grub: { segs: 9, w: [5, 6, 7, 7.5, 8, 8, 8, 7.5, 7], th: 6.5, head: 5.5, len: 95 },
      grubFat: { segs: 11, w: [7, 8.5, 9.5, 10, 10, 10, 10, 9.5, 9, 8, 7], th: 0, head: 4, len: 125 },
      thin: { segs: 12, w: Array(12).fill(3.2), th: 0, head: 3.2, len: 110 },
      pin: { segs: 8, w: [7, 7.5, 6.5, 5, 4, 3.5, 3.2, 3.2], th: 0, head: 4, len: 80 },
      wide: { segs: 8, w: [5, 9, 12, 13, 13, 12, 11, 10], th: 10, head: 10, len: 100 },
      pupa: { segs: 8, w: [3, 4, 5, 6, 6.5, 7, 7, 7], th: 9, head: 6, len: 90 },
      midgepupa: { segs: 9, w: [2.5, 2.8, 3, 3.2, 3.4, 3.6, 3.8, 4, 4], th: 8, head: 5, len: 100 },
    };
    const p0 = profiles[shape], K = shape === "thin" || shape === "worm" ? 1 : 1.3;
    const p = p0 && { ...p0, w: p0.w.map((v) => v * K), th: p0.th * K, head: p0.head * K };
    if (p) {
      const x0 = (W - p.len) / 2 + 2, segL = (p.len - 22) / (p.segs + (p.th ? 2 : 0));
      let x = x0;
      // tails
      if (a.tails) {
        const ang = a.tails === 2 ? [-0.32, 0.32] : [-0.38, 0, 0.38];
        s += ang.map((t) => a.paddles
          ? `<ellipse cx="${x - 9}" cy="${cy + t * 22}" rx="10" ry="2.6" transform="rotate(${t * 40} ${x - 9} ${cy + t * 22})" fill="${col}" opacity=".85"/>`
          : line(x + 2, cy, x - 26, cy + t * 34, 1.3)).join("");
      }
      if (a.prolegs) s += line(x + 2, cy - 3, x - 5, cy - 7, 2.2) + line(x + 2, cy + 3, x - 5, cy + 7, 2.2);
      // abdomen
      for (let i = 0; i < p.segs; i++) {
        const w = p.w[i];
        if (a.gills) {
          const gs = a.gillSize || 1;
          if (a.gillFeather) s += [-1, 1].map((d) => `<path d="M${x + segL / 2} ${cy + d * w * 0.4}q${-4} ${d * (w + 7)} ${-9} ${d * (w + 5)}" stroke="${col}" stroke-width="1.4" fill="none" opacity=".8"/>`).join("");
          else if (a.gillTop) s += ell(x + segL / 2, cy, segL * 0.45, w * 0.55, dark, 'opacity=".35"');
          else if (i > 2) s += [-1, 1].map((d) => ell(x + segL / 2, cy + d * (w + 2.5 * gs), 2.6 * gs, 1.9 * gs, col, 'opacity=".55"')).join("");
        }
        if (a.filaments) s += [-1, 1].map((d) => line(x + segL / 2, cy + d * w, x + segL / 2 - 3, cy + d * (w + 8), 1.4)).join("");
        if (a.gillTufts && i < 6) s += ell(x + segL / 2, cy + w * 0.2, 2.2, 1.6, "#fff", 'opacity=".35"');
        s += ell(x + segL / 2, cy, segL * 0.62, w, col, 'stroke="rgba(0,0,0,.25)" stroke-width=".8"');
        x += segL;
      }
      if (a.caseBody) s = `<rect x="${x0 - 6}" y="${cy - 11}" width="${x - x0 + 4}" height="22" rx="10" fill="#8b7355"/>` +
        Array.from({ length: 22 }, (_, i) => `<circle cx="${x0 - 2 + ((i * 37) % (x - x0 - 4))}" cy="${cy - 8 + ((i * 13) % 16)}" r="${1.6 + (i % 3) * 0.7}" fill="${["#a89070", "#6d5a43", "#c2ab84"][i % 3]}"/>`).join("");
      if (a.stripe) s += line(x0 + 8, cy, x, cy, 1.6, "rgba(255,255,255,.55)");
      // thorax
      const tx = x;
      if (p.th) {
        if (a.legs !== false && shape !== "grubFat" && shape !== "thin" && shape !== "pin" && shape !== "midgepupa") legs = sixLegs([tx + segL * 0.2, tx + segL * 1.1, tx + segL * 2], p.th + (shape === "flat" ? 7 : 2));
        if (shape === "pupa" || shape === "midgepupa") legs = "";
        s += ell(tx + segL, cy, segL * 1.5, p.th, col, 'stroke="rgba(0,0,0,.25)" stroke-width=".8"');
        if (a.pads) {
          const ps = shape.startsWith("stone") ? [tx + segL * 0.4, tx + segL * 1.4] : [tx + segL * 0.7];
          s += ps.map((px) => [-1, 1].map((d) => `<ellipse cx="${px}" cy="${cy + d * p.th * 0.42}" rx="${segL * 0.75}" ry="${p.th * 0.38}" transform="rotate(${d * -14} ${px} ${cy})" fill="#1b1a16" opacity="${pad}"/>`).join("")).join("");
        }
        if (a.mottled) s += [0, 1, 2, 3].map((i) => ell(tx + segL * (0.3 + i * 0.55), cy + (i % 2 ? 3 : -3), 2, 1.3, "#fff", 'opacity=".35"')).join("");
        x = tx + segL * 2.4;
      }
      // head
      if (shape === "midgepupa") s += [-1, 0, 1].map((d) => line(x + 2, cy + d * 2, x + 9, cy + d * 5, 1.5, "#f6f1e3")).join("");
      if (a.tusks) s += line(x + 3, cy - 3, x + 13, cy - 6, 1.8) + line(x + 3, cy + 3, x + 13, cy + 6, 1.8);
      if (a.jaws) s += `<path d="M${x + 3} ${cy - 3}q8 -4 10 2M${x + 3} ${cy + 3}q8 4 10 -2" stroke="${col}" stroke-width="2" fill="none"/>`;
      if (a.antennae) s += `<path d="M${x + 3} ${cy - 2}q8 -14 -40 -16M${x + 3} ${cy + 2}q8 14 -40 16" stroke="${col}" stroke-width="1" fill="none" opacity=".8"/>`;
      else if (p.th && shape !== "midgepupa" && shape !== "pupa") s += line(x + 3, cy - 2, x + 12, cy - 9, 1) + line(x + 3, cy + 2, x + 12, cy + 9, 1);
      s += ell(x + 1, cy, p.head * 0.8, p.head, col, 'stroke="rgba(0,0,0,.3)" stroke-width=".8"');
      if (a.eyes || shape === "wide") s += ell(x + 2, cy - p.head * 0.55, 3, 3.4, "#1b1a16") + ell(x + 2, cy + p.head * 0.55, 3, 3.4, "#1b1a16");
      else if (p.th) s += ell(x + 2.5, cy - p.head * 0.5, 1.4, 1.4, "#1b1a16") + ell(x + 2.5, cy + p.head * 0.5, 1.4, 1.4, "#1b1a16");
      s = legs + s;
    } else if (shape === "scud") {
      s = `<path d="M40 52 C35 22 75 8 112 20 C128 26 132 40 126 50" stroke="${col}" stroke-width="20" stroke-linecap="round" fill="none"/>` +
        Array.from({ length: 9 }, (_, i) => `<path d="M${50 + i * 9} ${58 - Math.sin(i / 3) * 6}l${-2} 12" stroke="${col}" stroke-width="1.6"/>`).join("") +
        Array.from({ length: 8 }, (_, i) => `<path d="M${48 + i * 10} ${42 - Math.sin(i / 2.5) * 14}l2 -10" stroke="rgba(0,0,0,.18)" stroke-width="1"/>`).join("") +
        `<path d="M128 44q14 -12 22 -26M126 40q12 -2 22 -6" stroke="${col}" stroke-width="1.2" fill="none"/><circle cx="122" cy="35" r="2" fill="#1b1a16"/>`;
    } else if (shape === "sowbug") {
      s = Array.from({ length: 7 }, (_, i) => [-1, 1].map((d) => line(50 + i * 11, 40, 46 + i * 11, 40 + d * 24, 1.8)).join("")).join("") +
        `<ellipse cx="82" cy="40" rx="44" ry="20" fill="${col}"/>` + Array.from({ length: 7 }, (_, i) => line(48 + i * 11, 24, 48 + i * 11, 56, 1, "rgba(0,0,0,.2)")).join("") +
        `<path d="M126 36q16 -8 24 -20M126 44q16 8 24 20" stroke="${col}" stroke-width="1.2" fill="none"/>` + line(38, 34, 26, 28, 2) + line(38, 46, 26, 52, 2);
    } else if (shape === "crayfish") {
      s = `<path d="M18 40l14 -12v24z" fill="${col}"/>` + Array.from({ length: 5 }, (_, i) => ell(38 + i * 9, 40, 6, 9 - i * 0.2, col, 'stroke="rgba(0,0,0,.25)"')).join("") +
        `<ellipse cx="98" cy="40" rx="22" ry="12" fill="${col}"/>` + [-1, 1].map((d) => `<path d="M112 ${40 + d * 8}q14 ${d * 10} 28 ${d * 8}" stroke="${col}" stroke-width="4" fill="none"/><ellipse cx="146" cy="${40 + d * 15}" rx="10" ry="5" fill="${col}"/>`).join("") +
        [0, 1, 2].map((i) => [-1, 1].map((d) => line(86 + i * 8, 40 + d * 10, 82 + i * 8, 40 + d * 22, 1.8)).join("")).join("");
    } else if (shape === "worm") {
      s = `<path d="M14 46 C34 20 50 64 74 40 S112 22 146 38" stroke="${col}" stroke-width="7" stroke-linecap="round" fill="none"/>`;
    } else if (shape === "leech") {
      s = `<path d="M16 40 C30 22 60 20 92 28 S140 34 148 40 C140 46 120 52 92 52 S30 58 16 40z" fill="${col}"/><circle cx="20" cy="40" r="6" fill="${col}" stroke="rgba(0,0,0,.3)"/>`;
    } else if (shape === "boatman") {
      s = [-1, 1].map((d) => `<path d="M80 ${40 + d * 8}q-14 ${d * 18} -36 ${d * 22}" stroke="${col}" stroke-width="3" fill="none"/><ellipse cx="44" cy="${40 + d * 30}" rx="8" ry="2.5" fill="${col}"/>`).join("") +
        [-1, 1].map((d) => line(100, 40 + d * 9, 112, 40 + d * 20, 1.8)).join("") +
        `<ellipse cx="86" cy="40" rx="30" ry="15" fill="${col}"/><ellipse cx="80" cy="44" rx="18" ry="7" fill="#e9eef2" opacity=".55"/><ellipse cx="117" cy="40" rx="7" ry="10" fill="${col}"/>` +
        line(60, 40, 110, 40, 1, "rgba(0,0,0,.3)");
    }
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${taxon.name}">${s}</svg>`;
  }

  root.HM = { GEAR, COND, shiftHook, skyFrom, FLYBENCH, GROUPS, TAXA, ATTRACTORS, KEY, COLORS, REGIONS, MONTHS, hookFor, regionFromLatLng, emergingNow, art, slug,
    flyUrl: (f) => `${FLYBENCH}/#fly=${f.id}`, flyPage: (f) => `${FLYBENCH}/fly/${f.slug}/`,
    taxon: (id) => TAXA.find((t) => t.id === id) };
})(typeof window !== "undefined" ? window : globalThis);
