# Fly Bench feature videos (Tie & Tide YouTube channel)

Three kinds of video. Times below are worked out from the narration (about 150 words a minute) plus a short pause on each shot; editing to the footage will move them a little. All are in the house style from `hatch-match-videos.md`:
landscape 1920×1080 (Shorts 1080×1920), ElevenLabs Australian female voice (Clara), voice normalized to about −14 LUFS
(true peak −1.5 dB), Tie & Tide end card with QR codes.

1. **Everything in Fly Bench** — the full tour, about 12½ minutes with YouTube chapters. Pin it on the channel and link it from the app.
2. **Eight overview videos**, about 1–2 minutes each, one per area of the app.
3. **Twelve vertical Shorts**, 20–35 seconds each, cut from the same footage.

Voice text for every video is generated from the Voice column below into `tools/vo/features-2026-12.json`
(`node tools/vo-from-doc.mjs docs/fly-bench-videos.md > tools/vo/features-2026-12.json`), so edit the script here, not the JSON.

**End card (all videos):** Tie & Tide logo, "Fly Bench · free at app.flytyingrecipes.org", QR to `https://app.flytyingrecipes.org/`.
Store line: currently "Coming soon: Google Play · App Store · Microsoft Store". **Update it the day the store listings go live**
(and re-render any video still in the edit).

**Not in these videos:** Mad River Outfitters is shown only as an ordinary shop (Shop tab, gear links); never call any shop a partner.

---

## Recording plan (phone screen recordings)

Record on the live app, signed in to an account with a stocked materials bench, a few logged catches and a few favourites.
Phone: Do Not Disturb on, battery and clock tidy, light mode, text size default. Record each line below as its own clip;
3–5 seconds of stillness before and after every tap. Real-world shots (vise, river) on a tripod, landscape.

| # | Clip | Where in the app |
|---|---|---|
| S1 | Flies tab scroll: banner, fish picker, category chips, recipe cards | Flies |
| S2 | Tap "Brown Trout", then "Nymphs", then open Filters and pick Season = Spring, Sort = Fewest materials | Flies → fish chip, Filters |
| S3 | Search "olive" and scroll results | Flies search |
| S4 | Coming into season row, swipe it, tap a fly | Flies |
| S5 | Open Woolly Bugger: video, materials with green/amber/red dots, steps with drawings scrolling into view | Recipe |
| S6 | "Make my variant": change one material (turns green), save private | Recipe → Make my variant |
| S7 | Post a comment on a recipe | Recipe → Comments |
| S8 | Add recipe: name, photo, materials, two steps with a step photo, "Share with everyone" | Flies → + Add recipe |
| S9 | "🎬 Watch it come together" on the Clouser Minnow, full run | Recipe |
| S10 | Start tying: materials checklist, steps 1–4, tap right side to advance, ↻ Replay | Recipe → Start tying |
| S11 | Tying mode: turn on 🔊 (screen + audio), then 🎤 and say "next", "back", "repeat" | Tying mode |
| S12 | ▶ auto-play through three steps | Tying mode |
| S13 | "Nice tie!" screen → "Update my bench" review sheet | Tying mode, last page |
| S14 | How-to tab: open "Whip finish" (or any technique) and its drawing | How-to |
| S15 | Materials tab: list, low/out chip, "Copy shopping list" | Materials |
| S16 | 📷 Scan a hook package barcode with the phone camera; item added | Materials → Scan |
| S17 | Computer + phone: "📱 Scan with phone" QR on the computer, phone scans a spool, item pops up on the computer | Materials (desktop) |
| S18 | Read a receipt: photo of a fly-shop receipt, review list, add | Materials → Read a receipt |
| S19 | Edit a bench item: quantity, low-stock level, per-fly amount | Materials → item |
| S20 | Tonight at the bench card; tap "flies you can tie now", then "one material away" | Flies |
| S21 | A missing material → "📍 Local shops": shops within 25 miles, call / directions | Recipe → Materials |
| S22 | Recipe "Copy shopping list" | Recipe → Materials |
| S23 | Hatch Match: kick-net clip at the river, tray over the mm grid, photo, results, fly list | Flies → Freshwater → Hatch Match |
| S24 | Hatch Match gear list ("Where to buy a tray or dish") | Hatch Match |
| S25 | Fish log: add a catch with photo, species ID suggestion, fly used, GPS spot, save | Fish Log → + |
| S26 | Fish log list → Map → Stats | Fish Log |
| S27 | Regs tab: a species' size and bag limits; "Fishing rules where you are" | Regs |
| S28 | Caught on this fly card on a recipe (only once there is real data; otherwise skip the shot) | Recipe |
| S29 | Tie-along card → gallery → heart a tie → post your own photo | Flies → tie-along |
| S30 | Account → Choose features: switch a few off and on | Account |
| S31 | Install to home screen prompt / app icon on the home screen | Browser menu |
| S32 | Fish Tails chat: ask "What fly for redfish in murky water?" | Fish Tails bubble |
| S33 | Bite forecast link on a species, opening Fish Bite Forecast | Flies → fish chip |
| S34 | Shop tab: shop cards, "Search" a material | Shop |
| S35 | Account → weekly email toggle | Account |

Real-world B-roll: R1 hands at the vise tying a Woolly Bugger; R2 phone on a stand next to the vise; R3 river riffle, kicking a seine;
R4 bugs in a white tray; R5 landing a fish and photographing it; R6 a fly box being filled.

---

## 1. Everything in Fly Bench (full tour, about 12 min 30 s)
**Title:** Everything Fly Bench Can Do | Free Fly Tying Recipes, Bench, Hatch Match and Fish Log
**Description:** A complete tour of Fly Bench by Tie & Tide: over 1,300 free fly recipes sorted by the fish you're after,
step-by-step tying with animated drawings and hands-free voice control, a materials bench you fill by scanning barcodes,
"what can I tie tonight", Hatch Match bug ID, a fish log with regulations, and a monthly tie-along. Free at app.flytyingrecipes.org.
**Chapters (paste into the description):**
0:00 What Fly Bench is · 0:40 Find the right fly · 2:35 Recipe pages · 4:15 Tie it step by step · 6:07 Your materials bench · 7:47 What can I tie tonight · 8:31 Hatch Match · 9:51 Fish log and regulations · 10:53 Monthly tie-along · 11:23 Make it yours · 12:10 Get started

| Time | Picture | Voice |
|---|---|---|
| 0:00–0:19 | **[What Fly Bench is]** R1 hands at the vise; R5 fish landed | Every great day on the water starts at the vise. Fly Bench is a free app from Tie and Tide that takes you all the way from picking the right fly, to tying it, to logging the fish it caught. |
| 0:19–0:40 | S1 Flies tab scroll | It runs in your web browser on a computer, and on your phone, where you can add it to your home screen like any other app. Over the next few minutes, I'll walk you through everything it can do, one tab at a time. |
| 0:40–1:02 | **[Find the right fly]** S1 fish picker | Let's start with finding a fly. Fly Bench has more than thirteen hundred free recipes, and they're sorted by the fish you're after. Tap trout, bass, redfish, bluegill, snook or any of the others along the top, and you only see the flies that catch that fish. |
| 1:02–1:12 | S1 water chips | Switch between saltwater and freshwater with one tap, so a bass angler isn't wading through tarpon flies. |
| 1:12–1:28 | S2 category chips | Then pick a fly type: dry flies, nymphs, emergers, wet flies, streamers, poppers, salmon flies and more. The little number on each chip tells you how many recipes are in it. |
| 1:28–1:48 | S2 Filters sheet | Open Filters for more control. Pick the insect you're matching, like mayflies, caddis or midges. Pick the season, the difficulty, or a hook size range. You can also show only recipes with a video, or only recipes with a short materials list. |
| 1:48–2:04 | S2 sort | Sort the list by newest, easiest, hardest, fewest materials, smallest hooks or biggest hooks. If you track your materials, there's also a sort for the flies you're closest to being able to tie. |
| 2:04–2:17 | S3 search | Or just search. Type the name of a fly, a material like bucktail, or an insect like caddis, and the library filters as you type. |
| 2:17–2:35 | S4 Coming into season | On the freshwater side, the Coming into season row shows flies whose hatch starts this month or in the next two. Tie them now, and your box is ready before the fish start looking for them. |
| 2:35–2:50 | **[Recipe pages]** S5 recipe page top | Open any recipe, and you get the whole pattern. Many have a tying video from the designer or a fly shop, always with credit and a link to their channel. |
| 2:50–3:01 | S5 hatch and fishing cards | You'll see what the fly imitates and when it hatches, and a short section on how to fish it. |
| 3:01–3:15 | S5 materials dots | The materials list is checked against your own bench. A green dot means you have it, amber means you have something similar, and red means you need it. |
| 3:15–3:38 | S5 steps scrolling, drawings playing | Every step has a drawing of the fly at that stage, and as you scroll, each one plays. The new material appears, and the bobbin slides from where your thread starts to exactly where it should stop. Below the steps, there are links to any techniques the recipe uses. |
| 3:38–3:54 | S6 Make my variant | Like to tie it your own way? Make my variant copies the recipe so you can swap a material or two. Your changes are highlighted, and your version links back to the original. |
| 3:54–4:15 | S7 comments; S8 Add recipe | Share tips and substitutions in the comments. And you can add your own recipes, with a photo or a YouTube video, a materials list and step-by-step instructions, each with its own photo if you like. Keep them private, or share them with everyone. |
| 4:15–4:30 | **[Tie it step by step]** S10 materials checklist | When you're ready to tie, tap Start tying, step by step. First, there's a checklist of everything to get on your bench, so nothing's missing halfway through the fly. |
| 4:30–4:52 | S10 steps, tap right side | Then it's one big step per screen, in large text, and the screen stays awake. Tap the right side of the screen for the next step, and the left side to go back. You can swipe too. Either way, you never need to put your tools down. |
| 4:52–4:59 | S10 drawing, Replay | The drawing plays as each step opens. Missed it? Tap Replay. |
| 4:59–5:15 | S11 🔊 and 🎤 | Turn on read aloud, and Fly Bench reads each step to you. Turn on the microphone, and just say next, back, or repeat. Say pause or play to control the auto-play. |
| 5:15–5:25 | S12 auto-play | Auto-play moves through the steps on its own, at reading speed, or at the pace of the voice. |
| 5:25–5:38 | S9 Watch it come together | Want to see the whole fly before you start? On the recipe page, Watch it come together plays every step like a short video. |
| 5:38–5:47 | S13 Nice tie screen | When you finish, you can tie another, log a catch, or update your bench. |
| 5:47–6:07 | S14 How-to tab | And if a step uses a technique you haven't learned yet, the How-to tab explains it. There are more than twenty techniques, from starting your thread and thread control, to dubbing, palmering hackle, tying in dumbbell eyes and the whip finish. |
| 6:07–6:21 | **[Your materials bench]** S15 Materials tab | Now, the materials bench. This is your tying inventory: every hook, spool, patch, pack and bead, with how many you have and where you keep it. |
| 6:21–6:37 | S16 barcode scan | Adding things is fast. Scan the barcode on the package with your phone camera, and it's on your bench. If Fly Bench hasn't seen that code before, you fill in the name once. |
| 6:37–6:55 | S17 phone pairs with computer | Working on a computer? Tap Scan with phone, scan the code on the screen with your phone, and everything you scan on the phone appears on the computer. A USB or Bluetooth barcode scanner works too. |
| 6:55–7:10 | S18 receipt | Just back from the fly shop? Snap the receipt, or a photo of an order email, and Fly Bench pulls out the tying materials for you to check and add. |
| 7:10–7:31 | S19 item settings | For each material, you can set a low stock level, where it's stored, and how much one fly uses. A hook comes off one per fly, but a spool of thread lasts about fifty flies, so its count drops a little each time. |
| 7:31–7:47 | S13 Update my bench; S15 low chip | When you tap I tied this, the materials come off your bench automatically. Anything running low shows up in the low and out list, and one tap copies it as a shopping list. |
| 7:47–8:05 | **[What can I tie tonight]** S20 Tonight at the bench | All of that makes my favourite part possible. Tonight at the bench, at the top of the Flies tab, shows how many flies you can tie right now, and how many are just one material away. |
| 8:05–8:19 | S20 unlock list | It even lists the materials that would unlock the most new patterns, so your next shopping trip goes further. Tap either number to see the flies. |
| 8:19–8:31 | S21 Local shops; S22 | Missing something? Local shops lists fly shops near you, with a phone number and directions. Or copy a shopping list for the recipe. |
| 8:31–8:50 | **[Hatch Match]** R3, R4, S23 | For trout anglers, there's Hatch Match. Kick the bottom of a riffle upstream of a seine, rinse the bugs into a tray, move a few into a flat clear dish on our free printable grid, and take one photo. |
| 8:50–9:09 | S23 results | Hatch Match finds each nymph and larva in the photo, measures it against the grid for hook size, and reads the wing pads. Dark, swollen pads mean the hatch is hours or days away, so it switches you to emergers. |
| 9:09–9:29 | S23 conditions | It uses your location for the weather and the usual hatch times in your region, and asks about the light and the water clarity, to fine-tune the size and colour of the flies it suggests. Every fly links straight to its recipe. |
| 9:29–9:51 | S24 gear list | Free accounts get the full bug guide, a field key, and three photo IDs a month. Hatch Match Pro adds up to thirty a day and reads water clarity from a photo. And the gear list shows where to get a seine, a dish and vials. |
| 9:51–10:11 | **[Fish log and regulations]** R5, S25 | When you catch something, log it. Add a photo, and Fly Bench suggests the species. Add the length or weight, pick the fly you used from your recipes, and your spot is saved with GPS. Your catch locations stay private to you. |
| 10:11–10:25 | S26 list, map, stats | Look back at your catches as a list, on a map, or as stats, with your top species and best flies, so you learn what works where. |
| 10:25–10:43 | S27 Regs | The Regs tab shows size limits, bag limits and seasons for each fish, and Fishing rules where you are links to the official rules wherever you're standing. Always confirm with the official rules before keeping a fish. |
| 10:43–10:53 | S33 forecast link | And for when to go, each fish links to Fish Bite Forecast, our bite timing app. |
| 10:53–11:14 | **[Monthly tie-along]** S29 tie-along | Every month, there's a tie-along. Everyone ties the same fly, posts a photo of theirs with a note, and hearts their favourites. The most-loved ties rise to the top. It's a great way to learn a new pattern and see how other tyers handle it. |
| 11:14–11:23 | S29 report | Anyone can report a photo that doesn't belong, so the gallery stays about the flies. |
| 11:23–11:42 | **[Make it yours]** S30 Choose features | Fly Bench is yours to shape. In your account, Choose features lets you switch off anything you don't use, like the materials bench, barcode scanning, the fish log or fishing rules, and the app gets simpler straight away. |
| 11:42–11:58 | S31 install, S32 Fish Tails | Add it to your home screen, and it opens like an app, even offline at the river. Stuck on a pattern or a material? Ask Fish Tails, the chat helper, in plain words. |
| 11:58–12:10 | S35, S34 | Turn on the weekly email for new recipes and tips, and use the Shop tab to search independent fly shops for a material. |
| 12:10–12:26 | **[Get started]** R1, end card | Fly Bench is free at app dot flytyingrecipes dot org. Each part of the app has its own short video on the channel, linked below. Subscribe to Tie and Tide, and tight lines. |


---

## 2. Find the right fly (overview, about 1 min 45 s)
**Title:** Find the Right Fly for Any Fish | 1,300+ Free Recipes in Fly Bench
**Description:** Recipes sorted by species, with filters for fly type, insect, season, difficulty and hook size, plus search, favourites, variants and comments.

| Time | Picture | Voice |
|---|---|---|
| 0:00–0:11 | R6 fly box | Which fly should you tie for the fish you're after? Fly Bench answers that in a couple of taps. |
| 0:11–0:25 | S1 fish picker | The library holds more than thirteen hundred free recipes, sorted by species. Pick your fish at the top, from trout and salmon to bass, bluegill, redfish and snook. |
| 0:25–0:42 | S2 categories, Filters | Choose a fly type, then use Filters for the insect, the season, the difficulty, the hook size, and whether there's a video. Sort by easiest or fewest materials when you want a quick tie. |
| 0:42–0:51 | S3 search | Search finds flies, materials and insects, so typing olive, or caddis, or bucktail works. |
| 0:51–0:59 | S4 Coming into season | Coming into season shows flies whose hatch starts this month or next. |
| 0:59–1:12 | S5 recipe page | Each recipe has the materials, the steps with drawings, tips on how to fish it, and often a video with credit to the tyer. |
| 1:12–1:19 | Heart icon; Favorites chip | Tap the heart to save a fly to your favourites. |
| 1:19–1:31 | S6 Make my variant | Tie it your own way? Make my variant copies the recipe so you can swap a material and keep your version. |
| 1:31–1:40 | S7 comments; S8 Add recipe | Share tips in the comments, or add your own recipes with photos or a video. |
| 1:40–1:47 | End card | Find your next fly free at app dot flytyingrecipes dot org. |

## 3. Tie it step by step, hands-free (overview, about 1 min 45 s)
**Title:** Tie Flies Hands-Free | Step-by-Step Drawings, Read Aloud and Voice Control
**Description:** Fly Bench's tying mode: one big step per screen, animated drawings that show where the thread goes, tap zones, auto-play, read aloud and voice commands.

| Time | Picture | Voice |
|---|---|---|
| 0:00–0:11 | R2 phone next to vise | Tying from a video means pausing, rewinding, and putting your bobbin down every few seconds. Fly Bench fixes that. |
| 0:11–0:21 | S10 materials checklist | Tap Start tying on any recipe. You get a checklist of materials first, so nothing's missing halfway through. |
| 0:21–0:30 | S10 steps | Then one big step per screen, in large text, and the screen stays awake. |
| 0:30–0:45 | S10 drawing playing, Replay | Every step has a drawing. The new material appears, and the bobbin slides from where your thread starts to where it should stop. Tap Replay to see it again. |
| 0:45–0:58 | S10 tap sides | Tap the right side of the screen for the next step, and the left side to go back. Your hands can stay on the fly. |
| 0:58–1:05 | S11 🔊 | Turn on read aloud, and each step is read to you. |
| 1:05–1:13 | S11 🎤 voice commands | Turn on the microphone and say next, back, repeat, pause or play. |
| 1:13–1:21 | S12 auto-play | The play button moves through the steps on its own, at reading speed. |
| 1:21–1:29 | S9 Watch it come together | And Watch it come together plays the whole fly from the recipe page. |
| 1:29–1:41 | S13; end card | Finish, and Fly Bench offers to take the materials off your bench. Try it free at app dot flytyingrecipes dot org. |

## 4. Your materials bench (overview, about 1 min 45 s)
**Title:** Track Your Fly Tying Materials | Barcode Scanning, Receipts and Low-Stock Alerts
**Description:** Build your materials inventory by scanning barcodes or receipts, keep counts right automatically, and get a shopping list.

| Time | Picture | Voice |
|---|---|---|
| 0:00–0:08 | R6 messy materials drawer | How many times have you bought a pack of hooks you already had? |
| 0:08–0:20 | S15 Materials tab | The Materials tab is your tying inventory: every hook, spool, patch and pack, with how many you have and where it's stored. |
| 0:20–0:32 | S16 barcode | Scan the barcode with your phone camera and it's added. If Fly Bench doesn't know a code yet, fill in the name once. |
| 0:32–0:46 | S17 phone and computer | On a computer, scan the code on screen with your phone. Everything you scan on the phone shows up on the computer. Bluetooth and USB scanners work too. |
| 0:46–0:58 | S18 receipt | Got a receipt or an order email? Snap it, and Fly Bench reads out the tying materials for you to check and add. |
| 0:58–1:12 | S19 item settings | Set a low-stock level on anything, and how much one fly uses. A thread spool lasts about fifty flies, so its count drops a little each time. |
| 1:12–1:20 | S13 Update my bench | When you tap I tied this, the materials come off your bench. |
| 1:20–1:28 | S15 low/out, Copy shopping list | The low and out list turns into a shopping list with one tap. |
| 1:28–1:41 | S20; end card | And your bench powers Tonight at the bench. More on that in the next video. Start your bench free at app dot flytyingrecipes dot org. |

## 5. What can I tie tonight? (overview, about 1 min 15 s)
**Title:** What Can I Tie Tonight? | Fly Bench Matches Recipes to Your Materials
**Description:** See every fly you can tie with what's on your bench, what's one material away, and where to buy it.

| Time | Picture | Voice |
|---|---|---|
| 0:00–0:09 | R1 empty vise | You sit down at the vise. What can you actually tie with what you've got? |
| 0:09–0:21 | S20 Tonight at the bench | Tonight at the bench answers that. It checks every recipe against your materials and shows how many flies you can tie right now. |
| 0:21–0:32 | S20 one material away | It also shows how many are just one material away, and which materials would unlock the most new flies. |
| 0:32–0:42 | S20 tap, Can tie now list | Tap a number to see the list. Every card you can tie is marked You can tie this. |
| 0:42–0:54 | S5 dots | On any recipe, the coloured dots show what you have, what's close, and what you need. Optional materials never count against you. |
| 0:54–1:04 | S21 Local shops | Need one thing? Local shops lists fly shops near you, with directions and a phone number. |
| 1:04–1:10 | S22 | Or copy a shopping list for the recipe. |
| 1:10–1:19 | End card | Find out what you can tie tonight, free at app dot flytyingrecipes dot org. |

## 6. Hatch Match overview (about 1 min 30 s)
**Title:** Hatch Match | Identify What's Hatching From One Photo
**Description:** Sample the river, photograph the bugs over our printable grid, and get the hatch stage, hook size and flies to tie for today's conditions. Free: bug guide, field key and 3 photo IDs a month. Hatch Match Pro: up to 30 a day and the water-clarity photo.
Link the four detailed Hatch Match videos in the description.

| Time | Picture | Voice |
|---|---|---|
| 0:00–0:07 | R3 riffle | What are the trout eating today? The answer's under the rocks. |
| 0:07–0:21 | R3 seine, R4 tray | Kick the bottom upstream of a seine, rinse the bugs into a white tray, and move a few into a flat clear dish on our printable grid. |
| 0:21–0:32 | S23 photo, results | Take one photo. Hatch Match finds every nymph and larva in it, from mayflies and caddis to stoneflies and midges. |
| 0:32–0:46 | S23 result card | It measures each bug against the grid for hook size, and reads the wing pads. Dark, swollen pads mean a hatch is hours or days away. |
| 0:46–0:58 | S23 fly list | Then it lists the flies to tie, switching to emergers when the hatch is close, with links straight to the recipes. |
| 0:58–1:12 | S23 conditions | It uses your location for the weather and the usual hatch times, and asks about the light and water clarity, to fine-tune the size and colour. |
| 1:12–1:22 | S24 gear | The gear list shows where to get a seine, a dish and vials, and the grid prints free. |
| 1:22–1:30 | End card | Hatch Match is in Fly Bench, free at app dot flytyingrecipes dot org. |

## 7. Fish log and fishing rules (overview, about 1 min 30 s)
**Title:** Log Every Catch | Photos, Species ID, Maps and Fishing Rules in Fly Bench
**Description:** Log catches with a photo, species suggestion, the fly you used and a private GPS spot; see them on a map and in stats; check size and bag limits.

| Time | Picture | Voice |
|---|---|---|
| 0:00–0:07 | R5 fish landed | You caught one. Which fly was it, and where exactly? |
| 0:07–0:22 | S25 add catch | Tap plus in the Fish log. Add a photo, and Fly Bench suggests the species. Confirm it, add the length or weight, and pick the fly from your recipes. |
| 0:22–0:30 | S25 GPS | Your spot is saved with GPS, and it stays private to you. |
| 0:30–0:44 | S26 list, map, stats | Look back at your catches as a list, a map, or stats by species and fly, and you'll see patterns: which flies work where, and when. |
| 0:44–1:01 | S27 Regs | Before you keep a fish, open Regs for its size limit, bag limit and season, or use Fishing rules where you are for the official rules wherever you're fishing. Always confirm with the official rules. |
| 1:01–1:11 | S28 (if real data) or S5 | As more anglers log catches, recipes show what's been caught on each fly, as anonymous totals. |
| 1:11–1:21 | S33 forecast link | And for when to go, there's a link to Fish Bite Forecast for the fish you're tying for. |
| 1:21–1:28 | End card | Start your fish log free at app dot flytyingrecipes dot org. |

## 8. Monthly tie-along and the community (overview, about 1 min)
**Title:** Join the Monthly Tie-Along | Tie the Same Fly as Everyone, Share Your Photo
**Description:** One fly each month: tie it step by step, post your photo, heart your favourites. Plus comments, shared recipes and variants.

| Time | Picture | Voice |
|---|---|---|
| 0:00–0:09 | R1 | The best way to get better at tying is to tie alongside other people. |
| 0:09–0:20 | S29 tie-along card | Every month, Fly Bench picks one fly for the tie-along. You'll find it at the top of the Flies tab. |
| 0:20–0:33 | S10 | Tie it with the step-by-step mode, then post a photo of yours with a note, like your hook size or a material you swapped. |
| 0:33–0:42 | S29 gallery, heart | See everyone else's ties and heart your favourites. The most-loved ties rise to the top. |
| 0:42–0:51 | S29 report | Anyone can report a photo that doesn't belong, so the gallery stays about flies. |
| 0:51–1:00 | S7, S8, S6 | Between tie-alongs, comment on recipes, share your own patterns, and make variants of the classics. |
| 1:00–1:07 | End card | This month's fly is waiting at app dot flytyingrecipes dot org. |

## 9. Make Fly Bench yours (overview, about 1 min 15 s)
**Title:** Make Fly Bench Yours | Choose Features, Install as an App, Ask Fish Tails
**Description:** Hide what you don't use, install Fly Bench on your home screen, ask the Fish Tails chat helper, get the weekly email, and find fly shops.

| Time | Picture | Voice |
|---|---|---|
| 0:00–0:10 | S1 | Fly Bench does a lot. Here's how to make it fit the way you tie and fish. |
| 0:10–0:26 | S30 Choose features | In your account, Choose features lets you switch off anything you don't use, like the materials bench, barcode scanning, the fish log or fishing rules. The app gets simpler straight away. |
| 0:26–0:37 | S31 install | Add Fly Bench to your home screen, and it opens like an app, even when you're offline at the river. |
| 0:37–0:47 | S32 Fish Tails | Stuck on a pattern or a material? Ask Fish Tails, the chat helper, in plain words. |
| 0:47–0:54 | S35 weekly email | Turn on the weekly email for new recipes and tips. |
| 0:54–1:04 | S34 Shop | The Shop tab links to independent fly shops, so you can search a material in one tap. |
| 1:04–1:14 | End card | Fly Bench is free at app dot flytyingrecipes dot org. Subscribe to Tie and Tide for more. |

---

## Vertical Shorts (1080×1920, 20–35 s)
Crop the phone recording full-frame; big captions (two to five words) burned in; hook in the first two seconds.
Title format: the hook line. Description: one line + `app.flytyingrecipes.org`. Pin a comment linking the full tour.

| # | Hook / title | Clips | Voice |
|---|---|---|---|
| V1 | Watch a fly tie itself | S9 | Watch a fly come together, one step at a time. Every recipe in Fly Bench has drawings that show exactly where your thread goes. Free at app dot flytyingrecipes dot org. |
| V2 | Tie flies without touching your phone | S11 | Your hands are full of thread and head cement. So just say next. Fly Bench reads each step aloud and listens for next, back and repeat. |
| V3 | What can I tie tonight? | S20 | What can you tie tonight? Fly Bench checks every recipe against your materials and tells you, plus what's one material away. |
| V4 | Scan your fly tying materials | S16 | Stop buying hooks you already own. Scan the barcode, and it's on your bench in Fly Bench. |
| V5 | Snap a receipt, fill your bench | S18 | Back from the fly shop? Snap the receipt, and Fly Bench adds the tying materials for you. |
| V6 | What's hatching? One photo | R3, S23 | Kick a riffle, take one photo of the bugs, and Hatch Match tells you what's hatching and what to tie. |
| V7 | Dark wing pads mean this | S23 result | See these dark wing pads? That nymph hatches in hours or days. Hatch Match reads them for you, so you tie emergers before the hatch starts. |
| V8 | 1,300 free fly recipes, sorted by fish | S1, S2 | More than thirteen hundred free fly recipes, sorted by the fish you're after. Pick your fish, pick your fly. |
| V9 | Tie these before the hatch | S4 | These flies come into season next month. Fly Bench shows you what to tie before the fish start looking for it. |
| V10 | This month's tie-along fly | S29 | This month, everyone's tying the same fly. Tie yours, post a photo, and heart your favourites in the Fly Bench tie-along. |
| V11 | Log the fish and the fly | R5, S25 | Caught one? Snap it, Fly Bench suggests the species, and saves the fly and the spot, privately. |
| V12 | Size limit? Check in two taps | S27 | Is it a keeper? Check the size and bag limits in Fly Bench, and always confirm with the official rules. |

**Monthly:** at the start of each month, record a V10-style Short naming that month's fly (the tie-along picks it on the 1st;
change it first if you want a different one — see the README).
