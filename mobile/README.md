# Mobile Testing (Maestro)

Mobile flows are written in [Maestro](https://maestro.mobile.dev) — chosen over Appium for this submission because it requires no driver server, runs identical YAML against iOS and Android, and produces clean output suitable for CI.

## Apps under test

- **Android:** `com.begenuin.begenuin` — [Play Store](https://play.google.com/store/apps/details?id=com.begenuin.begenuin)
- **iOS:** Genuin — [App Store](https://apps.apple.com/us/app/genuin/id1511177838)

## Prerequisites

```bash
# Install Maestro
curl -Ls "https://get.maestro.mobile.dev" | bash

# Verify
maestro --version
```

You also need either:

- **Android:** an emulator running (Android Studio → Device Manager) or a USB-connected device with USB debugging on, plus the Genuin APK installed
- **iOS:** an iOS Simulator running with the Genuin app installed (App Store on simulator, or sideloaded `.app`)

## Running the flows

```bash
# Run a single flow
maestro test mobile/flows/01-app-launch.yaml

# Run all flows sequentially
maestro test mobile/flows/

# Run with screen recording
maestro test --format junit --output test-results/maestro-junit.xml mobile/flows/

# Cloud run (no local device needed — paid tier)
maestro cloud --apiKey $MAESTRO_API_KEY <path-to-apk-or-app> mobile/flows/
```

## Flow inventory

| File | Purpose | Tags |
|---|---|---|
| `01-app-launch.yaml` | Cold-start, verify first screen renders | smoke, mobile |
| `02-browse-feed.yaml` | Scroll the feed, verify pagination | functional, mobile |
| `03-login-validation.yaml` | Locate login, validate bad-email rejection (no real submit) | functional, mobile, login |

## Conventions

- **No real credentials.** Login flows assert validation behavior only.
- **Screenshots** land in `artifacts/mobile/` for evidence.
- **Idempotency:** flows that mutate state use `clearState: true` on launch.
- **Skipping prompts:** permission/onboarding modals are dismissed via optional `runFlow` blocks so flows don't break when prompts disappear.
