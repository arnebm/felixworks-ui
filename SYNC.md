# Design system sync log

Felixworks-UI (`main`) is the source of truth for tokens and components. The [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) in Claude is the design workspace and follows it. The workflow is in [AGENTS.md](AGENTS.md) under "Changing tokens or components".

Each sync adds a row, newest first.

- **Design → code:** the row is added in the `ds-sync` PR. The commit is the last `main` commit the designer's change was based on.
- **Code → design:** the row is added once the designer has applied the change to the artifact. The commit is the merged `main` commit that the artifact now matches.

To find what the artifact still needs, diff `main` against the commit of the newest row:

```sh
git diff <commit> main -- src/tokens/*.tokens.json src/components
```

| Date | Direction | Commit | Artifact version | PR | Notes |
| --- | --- | --- | --- | --- | --- |
| 2026-12-02 | Code → design | b4c8a5b | 1796204971-cce1 | ds-sync | `red.500` is `#cf4039`: applied to the artifact with the new contrast notes on `color-border-error` and in the FwTextInput guidelines. Exporting the artifact onto `main` gives no diff. |
| 2026-12-02 | Design → code | 2446235 | 1796203523-226b | ds-sync | New FwTextInput and its tokens (error and success colours, `type-label-sm`, `input.height`). FwDropdown named by label plus value, usage notes updated. Not breaking. |
| 2026-12-02 | Design → code | 26679c5 | 1796202123-bd4b | ds-sync | FwDropdown on Bootstrap's Dropdown plugin with its own option buttons; same look. Rule in AGENTS.md changed to allow Bootstrap's JavaScript. |
| 2026-12-02 | Design → code | abe8e89 | 1796200142-f694 | ds-sync round 1 | Token export from the artifact: FwSelect-style dropdown tokens, rem spacing and type, ratio line heights, `space.2-5`. Breaking. FwDropdown rebuilt from the spec at the same version (new API, see `CHANGELOG.md`). |
| 2026-12-02 | Baseline | 143785e | 1796136560-3804 | — | Artifact tokens seeded from Felixworks-Frontend `dev@d2ad02e2` on 2026-12-01. Tokens converted to the W3C format in 0.5.0 with the same values. |
