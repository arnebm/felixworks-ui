# Changelog

Newest first. Each entry names the spec entry or version it implements and whether it's breaking. Rules are in `AGENTS.md` under "Changing a component" and "Releases".

## 0.2.0 (2026-12-01)

| Date | PR | Change | Spec | Breaking |
| --- | --- | --- | --- | --- |
| 2026-12-01 | CLAUD-76 | Tokens generated from the spec's `tokens.json` (`yarn tokens`): Beige on `:root` and `[data-theme="beige"]`, Blue on `[data-theme="blue"]`, plus spacing, radius, size, type, opacity and shadow. Shipped in `style.css`; script values in `themes` and `tokens`. Coperama, the token page and the font follow in CLAUD-76. | tokens.json, version 1796134864-20f0 | No |
| 2026-12-01 | CLAUD-77 | New: FwIcon, with `PhosphorIconName` generated from `@phosphor-icons/web` (`yarn icons`). | FwIcon, version 1796134864-20f0 | No |
| 2026-12-01 | CLAUD-77 | New: FwCheckbox, every state of the spec except the FwCheckboxGroup context. | FwCheckbox, version 1796134864-20f0 | No |
| 2026-12-01 | CLAUD-77 | New: FwDropdownList, multi-select with search and select-all, and single mode. | FwDropdownList, version 1796134864-20f0 | No |

## 0.1.0 (2026-12-01)

| Date | PR | Change | Spec | Breaking |
| --- | --- | --- | --- | --- |
| 2026-12-01 | CLAUD-88 | Library scaffold: Vite library build, Storybook with Bootstrap and the Beige/Blue/Coperama toolbar, component generator, CI and rules. Replaces `src/design-system/` in Felixworks-Frontend (CLAUD-75). No tokens or components yet. | — | No |
