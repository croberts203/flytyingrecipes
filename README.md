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

## Hatch Match (freshwater)
- Photo of the bugs from a river → every nymph/larva identified (`bug-id` edge function, same `ANTHROPIC_API_KEY`), measured on a printed mm grid for hook size,
  with the hatch, how fish react, and Fly Bench flies to tie, adjusted for weather (Open-Meteo), light and water clarity (photo or one question).
- Module: `hatchmatch/` (`data.js` bug groups and fly links, `hatchmatch.js` UI, `hatchmatch.css`). Opened from Flies → Freshwater (or a freshwater species), or `/#hatch`.
- Samples save to `hatch_samples` (own-rows RLS); photo-ID count in `hatch_ai_usage` (30 a day per user). SQL in `supabase/migrations/`.
- Public pages: `node tools/build-hatch.mjs` writes `/hatch/` (bug guide), `/hatch/<group>/` and `/hatch/grid/` (printable mm grid), then run build-pages for the sitemap.
- **Hatch Match Pro** (subscription): `billing.js` (web via RevenueCat Web Billing + Stripe; phones via the FBNative bridge and
  react-native-purchases), `public.entitlements` kept current by the `revenuecat-webhook` function, free-tier limits enforced in `bug-id`.
  Setup steps for RevenueCat, Stripe, Google Play and the App Store: `docs/hatch-match-pro-setup.md`.
