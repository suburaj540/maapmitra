# MaapMitra (मापमित्र) · v1.2.0

Your measurement companion. One Expo / React Native / TypeScript project for Android and iOS, built for everyday Indian use.

**First-time GitHub user?** Start with [GITHUB_QUICKSTART.md](GITHUB_QUICKSTART.md). It gives the browser-only, click-by-click MacBook-to-APK process. No programming terminal is needed for the Android test APK.

## What is included

- 161 provider-listed fiat currencies, including INR, USD, GBP, AUD, TRY (Turkish lira), AED and EUR. INR is the default; any supported pair is selectable. Cross-currency rates use INR-based reference rates.
- Ten offline categories: length, fuel economy, weight, temperature, area, volume, speed, Indian/international numbers (lakh/crore/million/billion), time and data storage. Fuel efficiency supports km/L, US MPG, Imperial MPG and L/100 km. Positive input is required for reciprocal fuel conversions.
- Instant primary and additional results, search, swap, clear, copy. Feet also display feet and inches; US/UK gallons and decimal/binary data units are distinct.
- System, Light and Dark modes, saved on device. Widgets follow the operating system's colour scheme.
- Three native home-screen widgets (Currency, Measurements, Fuel), each with a separate saved favourite consisting of the entered amount, unit/currency pair and category. Tap Save beside the favourite card to update the relevant widget. Tap the saved card or home-screen widget to edit the exact conversion. Add widgets from your phone's widget gallery. More than one copy of a type shares its saved favourite.
- No sign-in, database, ads or API key. Only currency rates require networking. Favourite selections, preference and latest successful rate snapshot are stored on device.

## Currency data

Uses Frankfurter v2 (https://frankfurter.dev/) via `https://api.frankfurter.dev/v2/rates?base=INR`. The API is free and does not require a key. The app refreshes on launch/foreground if rates are due, periodically while active, and via the Refresh button. The response rate dates are shown, and the last successfully fetched snapshot is used if the network fails. The actual rates supported at any moment depend on provider coverage: unavailable ones display a dash. These are reference rates rather than tick-by-tick quotes or the exact amounts a bank/card provider will settle. Weekends, market closures and source calendars can affect rate dates.

The currency widget displays the last successful reference rate, with its date, for the saved conversion. It updates when the app obtains new rates or the favourite changes; it does not independently poll in the background. The operating system controls widget refresh scheduling. It shows **Open app to fetch rates** until a usable rate exists. Measurements and fuel widgets use only offline calculations.

## Native build and installation

### Android testing: easiest path

Use the included GitHub workflow and [GITHUB_QUICKSTART.md](GITHUB_QUICKSTART.md). The workflow checks logic, types and lint, generates native Android files from the Expo config and compiles a standalone release-mode APK with test signing. It includes all three app widgets. The remote workflow is not yet run or verified. Review its real build log if there is a failure.

The test APK is not a Play Store release. Test signing is not production signing. Android may require uninstalling a test build before installing a differently signed release with the same package ID (which also clears its saved data).

### iOS and signed store builds (later)

An iPhone cannot install an Android APK. For native iOS distribution, use Expo Application Services (EAS); alternatively build using Xcode on a compatible MacBook. TestFlight / App Store distribution requires enrollment in the Apple Developer Program at https://developer.apple.com/programs/. EAS can run the macOS build in the cloud, and the Expo config generates the WidgetKit extension and app-group configuration. The signed iOS build, entitlements and actual widgets still need physical-device testing.

For developers, install Node.js 24, extract and open the project folder, then:
```sh
npm ci
npx eas-cli@latest login
npx eas-cli@latest build:configure
```
Review the generated EAS project configuration and preserve the included preview and production profiles. Before the first signed release, choose permanent unique package and bundle identifiers in app.json in place of provisional `com.maapmitra.converter`; review the associated widget-extension and app-group IDs. Confirm name availability before public store release.

```sh
# Signed Android APK for internal testing
npx eas-cli@latest build --platform android --profile preview
# Signed Android AAB for Google Play
npx eas-cli@latest build --platform android --profile production
# Signed iOS build for TestFlight/App Store Connect
npx eas-cli@latest build --platform ios --profile production
# After that build finishes, upload to App Store Connect
npx eas-cli@latest submit --platform ios --profile production --latest
```

Follow the account/credential prompts. For iOS, verify the extension signing and capabilities. Test with TestFlight before public submission. Store approval is not guaranteed.

### Optional local development
- Install Node.js 24 and `npm ci`. Run `npm run web` to preview the main app in the browser or `npm run build:web` to export it. Web cannot install the native home widgets.
- For the full app/widget experience, use a native development build, not Expo Go. `npm run android` (Android Studio, SDK, emulator/phone) or `npm run ios` (compatible Xcode on macOS) generates and launches the corresponding native project. Use Expo tooling for SDK 58.
- The android/ and ios/ folders are generated, not included in the ZIP. Native behaviour is configured in app.json and the expo-widgets config plugin.

## Project map

| File | Role |
|---|---|
| App.tsx | Main screen, UI, states, favourite persistence, deep links |
| src/conversions.ts | Offline units, numerical calculations and formatting |
| src/currencyCatalog.ts | Supported currency catalogue |
| src/rates.ts | Provider fetch, validation and cache |
| src/widgetModel.ts | Favourite validation, widget snapshot and deep links |
| src/widgets/FavouriteWidgets.android.tsx | Android widget layouts (Jetpack Glance/Expo UI) |
| src/widgets/FavouriteWidgets.ios.tsx | iOS widget layouts (SwiftUI/WidgetKit) |
| src/widgets/FavouriteWidgets.tsx | Web no-op |
| app.json | App name, package IDs, scheme, widget config |
| .github/workflows/android-apk.yml | GitHub Actions APK automation |
| eas.json | EAS build profiles |
| docs/TEST_REPORT.md | Test status and known limits |
| tests/ | Conversion, cache and widget model unit tests |

## Development checks
```sh
npm ci
npm test
npm run typecheck
npm run lint
npx expo export --platform all
```
Native build and on-device tests are separate from JavaScript checks. Verify the widget gallery, saved values, resizing, appearance, and tap-to-edit routing on Android and iOS before publishing.
