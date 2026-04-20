# begenuin-qa-automation
# BeGenuin Multi-Brand QA Automation

End-to-end QA framework covering **manual test cases**, **web automation (Playwright + TypeScript)**, **API tests (Playwright `request` + Postman/Newman)**, and **mobile automation (Maestro)** for three brands: **BeGenuin**, **TED Shorts**, and **Carlist**.

The defining design choice: **brands are config, not code.** Adding a fourth (or four-thousandth) brand means dropping a single JSON file into `brands/`. No new specs, no copy-pasted Page Objects.

---

## Table of Contents

1. [Why this architecture](#why-this-architecture)
2. [Repo layout](#repo-layout)
3. [Prerequisites](#prerequisites)
4. [Quick start](#quick-start)
5. [Running tests](#running-tests)
6. [Brand configuration](#brand-configuration)
7. [Adding a new brand](#adding-a-new-brand)
8. [Mobile testing](#mobile-testing)
9. [API testing](#api-testing)
10. [Reports & metrics](#reports--metrics)
11. [Responsible-load policy](#responsible-load-policy)
12. [CI](#ci)
13. [Known limitations](#known-limitations)

---

## Why this architecture

The brief says: _"Design tests to be scalable, acknowledging the existence of potentially thousands of other brands."_ That sentence drove every decision below.

Most candidates ship three test files, one per brand, with selectors hardcoded. That doesn't scale past ten brands without a rewrite. Instead:

- **One JSON file per brand** under `brands/` declares which features exist (`getAppButton`, `login`, `repostButton`, `becomeACreatorBadge`), where to find them, and what to assert.
- **One set of test specs** in `tests/web/` reads those configs and parametrizes itself across every brand.
- **Page Objects are brand-aware** via the `BasePage` class — they ask the brand config for selectors and skip features the brand has disabled.

Result: enabling/disabling a brand-specific feature on a new brand = one boolean flip in JSON.

---

## Repo layout

```
begenuin-qa-automation/
├── README.md
├── package.json
├── tsconfig.json
├── playwright.config.ts
├── .env.example
├── .gitignore
├── .github/workflows/tests.yml
│
├── brands/                          ← The scalability layer
│   ├── begenuin.json
│   ├── tedshorts.json
│   └── carlist.json
│
├── src/
│   ├── config/brand-loader.ts       ← Reads & types the brand JSONs
│   ├── fixtures/brand-fixture.ts    ← Playwright fixtures (consoleErrors, homePage)
│   ├── pages/
│   │   ├── base-page.ts             ← Brand-aware base class
│   │   └── home-page.ts
│   └── utils/export-results.js      ← JSON → CSV for the metrics tab
│
├── tests/
│   ├── web/
│   │   ├── smoke.spec.ts            ← Page loads, no console errors
│   │   ├── brand-features.spec.ts   ← The 4 brand-specific scenarios
│   │   ├── ui-ux.spec.ts            ← Responsive, alt text, h1, favicon
│   │   └── login.spec.ts            ← Form validation only (no real submit)
│   └── api/
│       └── api.spec.ts              ← Public-endpoint sanity checks
│
├── postman/
│   └── BeGenuin-QA-MultiBrand.postman_collection.json
│
├── mobile/
│   ├── README.md
│   └── flows/
│       ├── 01-app-launch.yaml
│       ├── 02-browse-feed.yaml
│       └── 03-login-validation.yaml
│
└── docs/
    ├── manual-test-cases.xlsx       ← The headline deliverable
    └── test-strategy.md
```

---

## Prerequisites

| Tool                   | Version | Required for                         |
| ---------------------- | ------- | ------------------------------------ |
| Node.js                | ≥ 18    | Web + API tests                      |
| npm                    | ≥ 9     | Dependency install                   |
| Playwright browsers    | latest  | Web tests (installed via npm script) |
| Maestro                | ≥ 1.36  | Mobile tests (optional)              |
| Newman                 | latest  | Postman from CLI (optional)          |
| Android Studio / Xcode | current | Mobile emulator/simulator (optional) |

---

## Quick start

```bash
# 1. Clone and install
git clone <https://github.com/vikas0408/begenuin-qa-automation.git> begenuin-qa
cd begenuin-qa
npm ci

# 2. Install browser binaries (Chromium only by default; ~120 MB)
npm run install:browsers

# 3. Run everything against all three brands
npm test

# 4. Open the HTML report
npm run report
```

That's it for web + API. Mobile setup is in [`mobile/README.md`](mobile/README.md).

---

## Running tests

| Command                        | What it does                               |
| ------------------------------ | ------------------------------------------ |
| `npm test`                     | Full suite, all brands, web + API          |
| `npm run test:web`             | Web tests only                             |
| `npm run test:api`             | API tests only                             |
| `npm run test:smoke`           | Smoke tag only — fastest sanity pass       |
| `npm run test:brand:begenuin`  | Full suite, BeGenuin only                  |
| `npm run test:brand:tedshorts` | Full suite, TED Shorts only                |
| `npm run test:brand:carlist`   | Full suite, Carlist only                   |
| `npm run test:headed`          | Run with visible browser windows           |
| `npm run test:debug`           | Step through with the Playwright Inspector |
| `npm run report`               | Open HTML report from last run             |
| `npm run report:export`        | Export CSV summary for the spreadsheet     |

You can also filter by tag manually:

```bash
npx playwright test --grep @brand-feature
npx playwright test --grep @smoke
npx playwright test --grep @api
```

---

## Brand configuration

Every brand is one JSON file. Schema (TypeScript types in `src/config/brand-loader.ts`):

```jsonc
{
  "id": "begenuin",                        // unique slug
  "name": "BeGenuin",                      // display name
  "baseUrl": "https://begenuin.com",       // homepage URL
  "features": {
    "getAppButton":         { "enabled": true,  "selector": "...", "expectedText": [...] },
    "login":                { "enabled": true,  "selector": "...", "loginButtonSelector": "...", "expectedModalSelector": "..." },
    "repostButton":         { "enabled": true,  "selector": "...", "requiresAuth": true },
    "becomeACreatorBadge":  { "enabled": true,  "selector": "...", "expectedLocation": "sidebar" }
  },
  "api": {
    "baseUrl": "https://api.begenuin.com",
    "publicEndpoints": [
      { "path": "/v1/feed/public", "method": "GET", "expectedStatus": 200 }
    ]
  },
  "metadata": { "category": "social-video", "expectedTitle": "Genuin" }
}
```

When a feature is `"enabled": false`, the corresponding test calls `test.skip()` with a reason logged from the config's `note` field — so the report shows _why_ it was skipped, not just that it was.

---

## Adding a new brand

```bash
cp brands/begenuin.json brands/newbrand.json
# Edit baseUrl, feature flags, selectors, API endpoints
npm run test:brand:newbrand
```

That's the entire workflow. No spec changes. No new Page Objects. The framework picks the new file up via `loadAllBrands()` automatically.

---

## Mobile testing

See [`mobile/README.md`](mobile/README.md) for full setup. Quick version:

```bash
# Install Maestro
curl -Ls "https://get.maestro.mobile.dev" | bash

# Boot an emulator/simulator with Genuin installed, then:
maestro test mobile/flows/
```

Three flows ship: cold-start launch, feed browsing, and login form validation. **No real credentials are submitted** — login flows assert validation behavior only, to honor the responsible-load policy.

---

## API testing

Two tools, one source of truth.

### Playwright (`tests/api/api.spec.ts`)

Uses the built-in `request` fixture. Runs in the same suite as web tests, same report.

```bash
npm run test:api
```

### Postman (`postman/BeGenuin-QA-MultiBrand.postman_collection.json`)

Same endpoints, executable from the Postman GUI or via Newman in CI:

```bash
npm install -g newman
newman run postman/BeGenuin-QA-MultiBrand.postman_collection.json
```

Both layers cover only **public, unauthenticated GETs**. No mutations, no batch fan-out.

---

## Reports & metrics

After `npm test`:

- **HTML report:** `playwright-report/index.html` — open with `npm run report`
- **JSON results:** `test-results/results.json` — machine-readable
- **JUnit XML:** `test-results/junit.xml` — CI integration
- **Screenshots/videos/traces:** `test-results/<test-name>/` — only on failure
- **CSV summary:** run `npm run report:export` → `test-results/summary.csv`

The CSV maps cleanly into the `Automation Results` tab of [`docs/manual-test-cases.xlsx`](docs/manual-test-cases.xlsx). Computed metrics in that spreadsheet:

- Total cases & pass rate (overall + per brand)
- Automation coverage (% of manual cases with automated equivalents)
- Defect counts by severity
- Average execution time
- Per-brand breakdown

---

## Responsible-load policy

The brief explicitly asks for minimal load on live sites. This framework enforces it:

| Concern                   | Mitigation                                                                        |
| ------------------------- | --------------------------------------------------------------------------------- |
| Parallel hammering        | `workers: 2` cap in `playwright.config.ts`                                        |
| Retry storms              | `retries: 1` in CI, `0` locally                                                   |
| Auth attempts on prod     | Login tests validate the form only; never submit credentials                      |
| API fan-out               | Public GETs only; no mutations; no load tests                                     |
| Mobile real accounts      | Maestro flows test validation, never log in                                       |
| User-Agent identification | Postman collection sends `BeGenuin-QA-Postman/1.0` so any traffic is identifiable |

If you want to verify, search the codebase for `workers`, `retries`, and `requiresAuth` — they're all in one place.

---

## CI

Push to `main` or open a PR → GitHub Actions runs the full matrix (3 brands × Playwright suite + Newman). Reports upload as artifacts and survive 14 days.

Manual run via Actions tab: select the workflow, click **Run workflow**, optionally pin to one brand.

---

Questions: open a GitHub issue or comment on the PR.

# Author

- Vikas Kumar ( Automation Test Enginner )
- zvikas.8294@gmail.com
