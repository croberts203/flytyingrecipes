# Fly Bench — app.flytyingrecipes.org

Fly tying recipes sorted by fish species, a materials inventory with phone barcode scanning,
and a fish log with GPS, photo species ID and Florida (FWC) regulations.

- Static site for GitHub Pages; single `index.html`, no build step.
- **Scan with phone:** on a computer, Inventory → 📱 Scan with phone shows a QR code. A phone signed in to the same account
  sends each barcode it scans to the computer over a private Supabase Realtime channel (`fbscan:<user id>`, limited to that
  user's devices by policies on `realtime.messages`). The computer looks each code up, adds known items (or holds them in a
  review list), shows a form for new ones, and answers the phone with what it found. USB/Bluetooth barcode scanners work in the same panel.
- Backend: Supabase (database, sign-in, photo storage, and the `species-id` / `receipt-read` edge functions).
- Photo species ID and receipt reading need an `ANTHROPIC_API_KEY` secret in Supabase Edge Functions.
- Regulations summary checked 2026-11-19 against MyFWC.com; always confirm there before keeping a fish.

- **Recipe page extras:** `tools/guides.json` holds hand-written guides for the most searched flies (title, description, sections, related flies). `tools/build-pages.mjs` adds the video, similar flies and these guides to the pages.

## Hatch Match (freshwater)
- Photo of the bugs from a river → every nymph/larva identified (`bug-id` edge function, same `ANTHROPIC_API_KEY`), measured on a printed mm grid for hook size,
  with the hatch, how fish react, and Fly Bench flies to tie, adjusted for weather (Open-Meteo), light and water clarity (photo or one question).
- Module: `hatchmatch/` (`data.js` bug groups and fly links, `hatchmatch.js` UI, `hatchmatch.css`). Opened from Flies → Freshwater (or a freshwater species), or `/#hatch`.
- Samples save to `hatch_samples` (own-rows RLS); photo-ID count in `hatch_ai_usage` (30 a day per user). SQL in `supabase/migrations/`.
- Public pages: `node tools/build-hatch.mjs` writes `/hatch/` (bug guide), `/hatch/<group>/` and `/hatch/grid/` (printable mm grid), then run build-pages for the sitemap.
- **Hatch Match Pro** (subscription): `billing.js` (web via RevenueCat Web Billing + Stripe; phones via the FBNative bridge and
  react-native-purchases), `public.entitlements` kept current by the `revenuecat-webhook` function, free-tier limits enforced in `bug-id`.
  Setup steps for RevenueCat, Stripe, Google Play and the App Store: `docs/hatch-match-pro-setup.md`.

## Bench features (Dec 2026)
- **Step playback:** step drawings animate (new material fades in, the bobbin slides from `fly_steps.thread_from` to `thread_pos`).
  They play as they scroll into view on a recipe, on every step of "Start tying", and as a slideshow from "🎬 Watch it come together".
  CSS hooks: `.fd-play` on a parent, with `.fd-new`, `.fd-bob`, `.fd-run`, `.fd-lab` inside the SVG from `flydiagram.js`.
- **Tying mode, hands-free:** tap the left/right side of the screen, ▶ auto-plays the steps, 🔊 reads each step aloud,
  🎤 listens for "next", "back", "repeat", "pause", "play" (Web Speech API; buttons hide where unsupported).
- **Tonight at the bench** (Flies tab, signed in with materials): flies you can tie now, flies one material away, and the
  materials that unlock the most. Materials marked "optional" or "same as…" no longer block "Can tie".
- **Caught on this fly** (recipe page): totals from everyone's fish logs via `fly_catch_stats()`; shown only once a fly has
  3+ catches from 2+ anglers. SQL: `supabase/migrations/20261203000000_caught_on_fly.sql`.
- **Tie-along of the month:** one fly per month (picked automatically on first open; override with
  `update tiealong_rounds set fly_id = … where month = date_trunc('month', now())::date`), photo entries in `fly-photos`,
  hearts, report/delete, admin hide. SQL: `supabase/migrations/20261203010000_tie_along.sql`.
- **Coming into season** (Flies tab): freshwater flies whose "When" window (≤5 months, from `flies.hatch`) starts this month
  or in the next two. Northern-hemisphere seasons.
