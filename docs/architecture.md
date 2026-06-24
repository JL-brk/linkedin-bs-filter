# Architecture

## Core Decision

The extension separates post discovery, feature extraction, classification, scoring, and rendering. This avoids the main failure mode of LinkedIn feed filters: one large content script where selector drift and scoring changes are hard to isolate.

## Runtime Flow

1. `content-loader.js` dynamically imports the content app.
2. `content/index.js` loads settings, starts observers, processes initial posts, and listens for popup messages.
3. `feed-root.js` finds likely post containers using layered evidence.
4. `extractor.js` gathers lead text, header text, body text, actors, links, media, metadata, and connection hints.
5. `engine.js` runs category rules and weighted semantic scoring.
6. `render.js` applies silent hides or compact placeholders.
7. `observer.js` batches new DOM nodes and avoids full rescans for text-only mutations.

## Trade-Offs

- Structural selectors are more robust than CSS classes, but LinkedIn can still rename `data-view-name` values. Fixtures and diagnostics are required.
- Semantic scoring catches more feed noise but increases false-positive risk. Scores therefore collapse rather than silently remove uncertain content.
- No remote config is used. This improves privacy and open-source simplicity, but rule updates require extension releases.

## Future Change Handling

- Add new DOM variants to `tests/fixtures`.
- Update `src/config/defaults.js` for stable labels/selectors.
- Add narrow rules in `src/rules`.
- Keep popup diagnostics enabled for selector drift triage.
