# Unreleased changes

One file per pull request, so pull requests don't conflict in `CHANGELOG.md`. `yarn release` moves the rows into `CHANGELOG.md` under the new version and deletes the files.

Name the file after the branch topic: `ds-sync/fw-card` → `changelog/fw-card.md`. It holds only table rows, usually one, without a header:

```md
| 2026-12-16 | #76 | New component **FwCard** (Layout): what it does. | Felixworks design system `components/FwCard`, version 1796906588-a34c | No |
```

The columns are Date (`YYYY-MM-DD`), PR (the number, or `ds-sync`), Change, Spec (the spec entry or version it implements, or `—`) and Breaking (`No`, or `Yes`, if useful with what breaks: `Yes: cyan-50 removed`). Write a `|` inside a cell as `\|`. The unit tests check every file.
