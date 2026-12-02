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
- [ ] Stories and tests updated, checked on both walls
- [ ] `CHANGELOG.md` entry
- [ ] `SYNC.md` row added (design → code: before merge; code → design: after the designer has updated the artifact)
