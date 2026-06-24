# Contributing

Thanks for improving LinkedIn BS Filter.

## Workflow

1. Open an issue or describe the rule change in your pull request.
2. Add or update a fixture that captures the LinkedIn DOM variant.
3. Add a unit test for the rule, selector, or false-positive case.
4. Run `npm run verify`.

## Rule Guidelines

- Prefer attributes such as `data-view-name`, `data-test-id`, `data-view-tracking-scope`, URLs, and ARIA labels over generated CSS classes.
- Restrict ad-label checks to header, actor, control, and metadata regions.
- Do not scan full post body text for `promoted` unless the rule has strong structural evidence.
- Semantic noise rules should contribute score, not force-hide by themselves.
- Add false-positive fixtures for every broad keyword.

## Coding Style

- Use plain ES modules.
- Keep modules small and testable.
- Do not introduce external network calls.
- Keep UI copy short and recovery-oriented.
