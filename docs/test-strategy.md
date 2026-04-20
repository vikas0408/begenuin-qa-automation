# Test Strategy

## Scope

| Layer | What's covered | What's not |
|---|---|---|
| Manual web | UI/UX, brand-specific scenarios, navigation, content rendering, negative paths | Performance, security pen-testing, accessibility audit (WCAG full sweep) |
| Automated web | Smoke, brand-feature matrix, UI/UX baseline, login validation | Authenticated flows, payment, content moderation |
| API | Public GETs, status codes, response schema, basic latency | Authenticated endpoints, write operations, load |
| Mobile | App launch, feed scroll, login validation | In-app purchases, push notifications, deep links, real auth |

## Test pyramid (target shape)

```
        ┌──────────────────┐
        │  E2E (mobile)    │   ~10 flows
        ├──────────────────┤
        │  E2E (web)       │   ~40 cases
        ├──────────────────┤
        │  API             │   ~15 cases
        ├──────────────────┤
        │  Manual exploratory │ ongoing
        └──────────────────┘
```

Manual exploratory sits alongside, not below — it catches what scripts miss.

## Categorization

Every manual case is tagged with:

- **Category:** Smoke / Functional / UI-UX / Brand-Specific / Negative / API
- **Priority:** P0 (release-blocker) / P1 (must-fix) / P2 (should-fix) / P3 (nice)
- **Brand:** BeGenuin / TED Shorts / Carlist / All

## Risk-based prioritization

P0 cases are anything that breaks the user's first 60 seconds: page won't load, login won't open, primary CTA missing. P1 covers the four brand-specific scenarios. P2/P3 cover polish and edge cases.

## Defect classification

| Severity | Meaning | Example |
|---|---|---|
| Critical | Blocks core flow for all users | Home page returns 5xx |
| High | Blocks core flow for some users | Login modal won't open in Safari |
| Medium | Workaround exists | Logo misaligned on tablet |
| Low | Cosmetic only | Hover color slightly off |

## Brand parity matrix

The four brand-specific scenarios mapped against current brand configs:

| Feature | BeGenuin | TED Shorts | Carlist |
|---|:-:|:-:|:-:|
| Get App button | ✓ | ✓ | ✓ |
| Login | ✓ | ✓ | ✓ |
| Repost button | ✓ | – | – |
| Become a Creator badge | ✓ | – | – |

`–` means the framework will skip the test with a logged reason. The spreadsheet calls these out explicitly so a reviewer doesn't mistake "skipped" for "untested."

## Tooling rationale

| Choice | Why |
|---|---|
| Playwright over Cypress | Better cross-browser, native parallelism, ships request fixture for API |
| TypeScript over JS | Brand config typing catches drift between JSON and code |
| Maestro over Appium | YAML flows, no driver server, 1-day learning curve, identical iOS/Android |
| Postman alongside Playwright | Reviewer can run API checks without Node setup; Newman in CI keeps parity |
| GitHub Actions | Native to the submission GitHub repo; free for public/limited-private |

## Exit criteria for a "release-ready" verdict

- 100% of P0 cases pass
- ≥ 95% of P1 cases pass; remaining failures have triaged tickets
- 0 Critical defects open
- ≤ 2 High defects open with documented mitigation
- Automation suite green on `main` for the last 3 consecutive runs
