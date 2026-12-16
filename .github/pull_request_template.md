## What and why

<!-- What changes, and why. Link the Jira ticket. -->

## Design system sync

<!-- Fill in when this PR changes a token or a component, and add the `ds-sync` label. Delete otherwise. -->

- Direction: design → code / code → design
- Tokens changed:
- Components affected:
- Artifact version (design → code):

## Checklist

- [ ] `yarn tokens` run after changing a `*.tokens.json` file (CI fails on drift)
- [ ] Stories and tests updated, checked in every theme
- [ ] Changelog file in `changelog/` (not a row in `CHANGELOG.md`)
- [ ] Design → code: the changelog file names the artifact version
