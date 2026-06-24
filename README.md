# LinkedIn BS Filter

Clean up your LinkedIn feed.

LinkedIn BS Filter is a Manifest V3 Chrome extension that discreetly filters high-confidence feed noise while keeping recovery paths for uncertain decisions.

It is designed for long-term maintenance: detection, rules, scoring, rendering, storage, popup UI, and observer logic are separate modules.

## What It Filters

- Promoted posts, ads, and sponsored content
- Suggested and recommended feed insertions
- Posts surfaced only because someone liked, commented, reposted, followed, or reacted
- Engagement bait and lead-generation posts
- Generic motivational, quote, hustle, and AI-slop posts
- Hidden self-promotion and obvious sales posts

## Design Principles

- Prefer structural metadata over CSS classes.
- Treat header/lead text differently from body text to reduce false positives.
- Hide high-confidence ads silently.
- Collapse uncertain semantic noise with a compact recovery placeholder.
- Keep all detection local. No tracking, telemetry, or external calls.
- Make every rule testable and documented.

## Installation

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. Click **Load unpacked**.
4. Select this repository folder.
5. Open `https://www.linkedin.com/feed/`.

## Development

```bash
npm install
npm run verify
```

The extension is intentionally build-free. Source files are ES modules loaded by `src/content-loader.js`.

## Architecture

```text
src/
  config/       Default settings, labels, thresholds, selectors
  content/      Runtime orchestration, DOM extraction, observer, rendering
  rules/        Category rules for ads, activity noise, semantic noise, protection
  shared/       Storage, logging, schema normalization
  popup/        User settings and diagnostics UI
tests/          Node/jsdom regression tests
docs/           Maintenance notes and design records
```

See [docs/architecture.md](docs/architecture.md) and [docs/rule-maintenance.md](docs/rule-maintenance.md).

## Privacy

All filtering happens locally in the browser. The extension requests only `storage` and LinkedIn host access. It does not send content, settings, or diagnostics anywhere.

## Status

Initial production-quality baseline. The code is structured for public maintenance, but LinkedIn DOM changes should be tracked through fixtures and rule updates.
