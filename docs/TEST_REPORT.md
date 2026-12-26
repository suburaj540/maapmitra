# MaapMitra v1.2.0 verification
Checked 26 December 2026 (India local date).

| Check | Result |
|---|---|
| Calculation, rate adapter and favourite/widget model tests | All 15 groups passed |
| TypeScript and ESLint | Passed |
| App bundle export: Android, iOS, web | Passed |
| Android native project generation | Passed; all 3 widget providers and deep-link intent generated |
| Android and iOS widget layout registries | Passed; all 3 layouts and safe initial values generated for each platform |
| Android and iOS widget runtime JS bundles | Passed; all 3 layouts executed for light and dark colour schemes, with correct initial output and tap URL (12 cases) |
| Main app runtime, phone-size web viewport | Passed: mock currency response, independent currency/fuel favourites, edit favourite, persistence across reload and simulated rate fetch failure, saved dark theme, no page errors |
| Actual UI screenshots | Inspected light and dark web previews |
| Currency data | Prior v1.1 live request successfully returned the catalogue's 161 usable provider-listed currencies including INR; v1.2 uses the same validated API adapter. Provider availability can vary over time. |
| Full native Android compilation and physical widget/device rendering, installation and tap-to-edit | Pending first GitHub build and device test |
| Signed iOS build and physical WidgetKit rendering/interaction | Pending Apple signing, native build and device test |
| GitHub Actions remote run | Not yet run; follow GITHUB_QUICKSTART.md |

The screenshots are **web previews** at a phone-sized viewport. Currency screenshots use deliberately mocked test rates and only four quotes plus INR, not live exchange rates. Fuel screenshot is based on the conversion formula. The native widget rendering tests validate JS output trees, not native launcher/home-screen rendering.

No APK or IPA is included. The GitHub workflow builds a standalone test-signed APK. Public release requires permanent identifiers, proper signing and store accounts.
