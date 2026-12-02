# Fly Bench phone app (Expo)

The iPhone and Android app for Fly Bench. It shows app.flytyingrecipes.org and adds:

- the phone's own barcode scanner for materials
- the phone's GPS for the fish log and state fishing rules
- haptics, an offline screen, and opening outside links in the phone's browser

Changes to the website show up in the app right away, with no new app release.

Build in the cloud with EAS (no Mac needed). Profiles in `eas.json`:
- `preview`: Android APK to install directly, or an iPhone build for registered test devices
- `simulator`: iPhone simulator build
- `production`: App Store and Google Play builds

## Hatch Match Pro subscriptions
The app buys Hatch Match Pro through the App Store / Google Play using RevenueCat (`react-native-purchases`).
The web app calls `FBNative.offerings / purchase / restore / manage`; App.js answers through the same bridge.
Put the RevenueCat public keys in `app.json` → `expo.extra.revenuecat` (`iosKey` = appl_…, `androidKey` = goog_…).
After pulling, run `npx expo install react-native-purchases` once so the version matches the Expo SDK, then rebuild with EAS
(native code changed, so this needs a new store build; web-only changes still don't).
Full checklist: `../docs/hatch-match-pro-setup.md`.
