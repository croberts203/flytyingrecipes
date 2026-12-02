# Hatch Match Pro: subscription setup

Hatch Match Pro is a monthly or yearly subscription with a free trial. One purchase unlocks Pro on the web,
Windows, Android and iPhone because RevenueCat ties it to the Fly Bench (Supabase) account.

| Where people buy | Paid through | Code |
|---|---|---|
| app.flytyingrecipes.org and the Windows (Microsoft Store) app | RevenueCat Web Billing, with Stripe as the card processor | `billing.js` (`CFG.webKey`) |
| Android app | Google Play Billing | `mobile/App.js` (`extra.revenuecat.androidKey` in `mobile/app.json`) |
| iPhone app | App Store in-app purchase | `mobile/App.js` (`extra.revenuecat.iosKey`) |

RevenueCat sends every purchase, renewal, cancellation and expiry to the `revenuecat-webhook` Supabase function,
which updates `public.entitlements`. The app and the `bug-id` function read that table, so Supabase is the source of truth.

**Free:** bug guide (website), field key, gear links, 3 photo IDs a month.
**Pro:** unlimited photo IDs (30 a day fair use), water clarity and light from a photo, flies adjusted for conditions,
materials check against your inventory, sample log.

Suggested prices (change them in each store; the app shows the store's real price): **$2.99 a month, $19.99 a year, 7-day free trial.**
If you change the trial length, also change `CFG.trialDays` in `billing.js` (it's used in the paywall wording).

---

## 1. RevenueCat (do this first)
RevenueCat is free until you track $2,500 a month in revenue, then 1% of tracked revenue.

1. Sign up at app.revenuecat.com with chris@flytyingrecipes.org. Create a project called **Tie & Tide**.
2. **Entitlements → New:** identifier `hatch_pro`, description "Hatch Match Pro".
3. Add three apps to the project (steps 2–4 below give you what each needs): **Web Billing**, **Play Store** (`org.flytyingrecipes.flybench`), **App Store** (`org.flytyingrecipes.flybench`).
4. **Products:** add the monthly and yearly product from each store (and the two Web Billing products) and attach all of them to `hatch_pro`.
5. **Offerings → New:** identifier `hatch_pro`, make it **Current**. Add two packages: `$rc_monthly` (Monthly) and `$rc_annual` (Annual), each holding the matching product from every store.
6. **Integrations → Webhooks → Add:**
   - URL: `https://rkxzfzzjzrnkiyopbdke.supabase.co/functions/v1/revenuecat-webhook`
   - Authorization header: make up a long random value (a password generator is fine) and keep it for step 5.
   - Environment: both production and sandbox while testing.
7. **API keys:** copy the public keys (`rcb_…` for Web Billing, `goog_…` for Play, `appl_…` for App Store) and create one **secret key** (`sk_…`, v1).

## 2. Web (Stripe through RevenueCat Web Billing)
1. Create a Stripe account for Fly Tying Recipes (business details, bank account for payouts).
2. In RevenueCat, open the Web Billing app → **Connect Stripe**.
3. Create two Web Billing products: `hatch_pro_monthly` ($2.99, 1 month, 7-day trial) and `hatch_pro_annual` ($19.99, 1 year, 7-day trial). Attach them to `hatch_pro` and the offering packages.
4. Put the `rcb_…` key in `billing.js` → `CFG.webKey`. Until then the paywall shows "Coming soon" on the web.
5. **Microsoft Store:** apps that aren't games may use their own payment system. In Partner Center, tick the box that says the app uses a third-party purchase API when you submit the Windows app.

## 3. Google Play
1. Play Console → **Setup → Payments profile**: link a merchant account (bank and tax details).
2. Play won't let you create subscriptions until a build with the billing permission is uploaded to a testing track. This repo already adds it: run `cd mobile && npx expo install react-native-purchases` (pins the right version), then `eas build -p android --profile production` and upload it to the closed testing track (Testers Community).
3. **Monetize → Subscriptions → Create:** product id `hatch_pro`, then two base plans: `monthly` (auto-renewing, 1 month, $2.99) and `annual` (auto-renewing, 1 year, $19.99). Add a **free trial offer** (7 days, new customers) to each. Activate them. In RevenueCat these show up as `hatch_pro:monthly` and `hatch_pro:annual`.
4. Google Cloud: create a service account with Play access and upload its JSON key to RevenueCat (Play Store app → Service credentials). Follow RevenueCat's "Creating Play Service Credentials" guide; it can take up to 36 hours to start working.
5. In RevenueCat, turn on **Google real-time developer notifications** for the Play app (it gives you a Pub/Sub topic to paste into Play Console → Monetization setup).
6. Put the `goog_…` key in `mobile/app.json` → `expo.extra.revenuecat.androidKey`, rebuild and upload.

## 4. App Store (iPhone)
1. Apple Developer Program ($99 a year), then App Store Connect → **Business**: sign the **Paid Apps Agreement** and add banking and tax.
2. Create the app record for `org.flytyingrecipes.flybench`.
3. **Monetization → Subscriptions:** a subscription group "Hatch Match Pro" with `hatch_pro_monthly` ($2.99, 1 month) and `hatch_pro_annual` ($19.99, 1 year). Add a 7-day free **introductory offer** to each, plus a review screenshot of the paywall.
4. **Users and Access → Integrations → In-App Purchase:** generate a key, upload the `.p8` and the Issuer ID to RevenueCat (required). Adding an App Store Connect API key too lets RevenueCat import prices.
5. In RevenueCat, set up **App Store Server Notifications** (it gives you a URL to paste into App Store Connect).
6. Put the `appl_…` key in `mobile/app.json` → `expo.extra.revenuecat.iosKey`, then `eas build -p ios --profile production`. Submit the subscriptions together with the app version for review.

## 5. Supabase
Edge function secrets (Dashboard → Edge Functions → Secrets):
- `REVENUECAT_WEBHOOK_AUTH`: the Authorization value from step 1.6
- `REVENUECAT_SECRET_KEY`: the `sk_…` key (lets the webhook re-read the customer from RevenueCat on every event)

The `revenuecat-webhook` function is deployed with JWT verification **off** (RevenueCat can't send a Supabase token; the shared secret protects it).
In RevenueCat → Webhooks, press **Send test event**; it should show 200.

## 6. Test before launch
- Web: use Stripe test mode with RevenueCat's sandbox Web Billing key (`rcb_sb_…`) and card 4242 4242 4242 4242.
- Android: a license tester account in Play Console, on the closed testing build.
- iPhone: a sandbox tester in App Store Connect, on a TestFlight build.
- After each test purchase, check that a row appears in `public.entitlements` for that user and that "Go Pro" turns into "Subscription".
- Cancel in the store and wait for the period to end (sandbox periods are minutes); the row should go inactive.

## Store rules this build already follows
- iPhone and Android buy only through their own store (no web checkout inside the phone apps).
- The paywall shows the price, period, trial terms and auto-renewal, with Restore purchases, Terms (`/terms.html`) and Privacy links.
- Cancel instructions are in the paywall and in `/terms.html`; "Manage subscription" opens the right store page.
- Account deletion warns that it doesn't cancel the subscription.
