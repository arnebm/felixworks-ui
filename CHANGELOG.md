# Changelog

Newest first. Each entry names the spec entry or version it implements and whether it's breaking. Rules are in `AGENTS.md` under "Changing a component" and "Releases".

## 0.5.0 (2026-12-02)

| Date | PR | Change | Spec | Breaking |
| --- | --- | --- | --- | --- |
| 2026-12-02 | CLAUD-89 | Tokens are W3C design tokens (DTCG) in `src/tokens/*.tokens.json` (primitive, one file per wall, component), built with Style Dictionary by `yarn tokens`. The generated CSS has the same properties and values. In the script export, `tokens.spacing` is now `tokens.space`. Felixworks-UI is now the source of truth, with `SYNC.md` and a two-way `ds-sync` workflow. CI fails when generated token files are out of date. | — | No |

## 0.4.0 (2026-12-02)

| Date | PR | Change | Spec | Breaking |
| --- | --- | --- | --- | --- |
| 2026-12-02 | CLAUD-76 | Ships Basier Circle (400, 500, 600) in `style.css`. The `@font-face` rules are generated from `type.fonts` in `tokens.json` (`yarn tokens`). Apps remove their own Basier Circle `@font-face`. | Sync PoC tokens.json, version 1796136560-3804 | No |

## 0.3.0 (2026-12-01)

| Date | PR | Change | Spec | Breaking |
| --- | --- | --- | --- | --- |
| 2026-12-01 | CLAUD-76 | The spec is now the [Felixworks Sync PoC](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D). Tokens regenerated from its `tokens.json`: walls `light` (Beige) and `dark` (Blue) on `data-theme`, three tiers (primitive, semantic, component), `dropdown-*` component tokens. All token names from 0.2.0 are gone. | Sync PoC tokens.json, version 1796136560-3804 | Yes |
| 2026-12-01 | CLAUD-77 | New: FwDropdown, a single-select dropdown with a menu of radio options. | Sync PoC FwDropdown, version 1796136560-3804 | No |
| 2026-12-01 | CLAUD-77 | Removed FwDropdownList and FwCheckbox (built from the earlier spec). FwIcon stays; its sizes fall back to 16px and 24px. | — | Yes |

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
