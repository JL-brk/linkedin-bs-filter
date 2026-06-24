# Rule Maintenance

## Evidence Levels

- `high`: structural metadata, tracking scope, sponsored attributes, or header-only promoted labels.
- `medium`: feed lead/header activity such as suggested, recommended, liked, commented, reposted, or followed.
- `low`: body text patterns for semantic noise such as lead magnets, sales copy, quotes, motivational posts, or AI-slop.

## Required For New Rules

- One positive fixture.
- One false-positive fixture if the rule uses text matching.
- A reason code.
- A documented confidence level.

## Known Limitations

- LinkedIn can localize labels in ways not yet represented in `AD_LABELS`.
- Body text scoring cannot understand user intent perfectly.
- Some posts from unknown people require connection-level text that may not be present in all locales.
