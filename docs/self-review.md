# Self-Review Checklist

- Ad labels are limited to header/metadata/control context in `src/rules/ads.js`.
- Broad semantic rules only contribute score in `src/rules/noise.js`.
- Non-ad hidden posts get compact placeholders with a `Show` recovery action.
- Observer mutations are queued and debounced in `src/content/observer.js`.
- Disabling the extension clears managed posts through `clearAllManagedPosts`.
- Selector drift diagnostics are stored with stats and shown in the popup.
- Settings are normalized before use in `src/shared/schema.js`.

## Review Fixes Applied

- Added `activeTab` permission because the popup sends a force-scan message to the active tab.
- Replaced broad `src/**/*.js` web-accessible glob with explicit module folders.
- Removed recommendation labels from ad labels so recommendation modules cannot be misclassified as ads.
- Added SPA route-change detection to restart observation after LinkedIn client-side navigation.
