# Changelog

Newest first. Each entry names the spec entry or version it implements and whether it's breaking. Rules are in `AGENTS.md` under "Changing a component" and "Releases".

## Unreleased

| Date | PR | Change | Spec | Breaking |
| --- | --- | --- | --- | --- |
| 2026-12-04 | — | Tooling, nothing in the package changes: `yarn ds:tokens` reads a component group with a hyphen in its name (`back-link-color` → `back-link.color`) back correctly, from the token files or from the `Fw*` component folders for a new group. Before, design-to-code wrote such a token to `back.link-color`. | — | No |
| 2026-12-04 | ds-sync | **FwCheckbox**, **FwCheckboxGroup**, **FwToggle** and **FwBackLink** get a `skeleton` prop: FwSkeleton shapes in the real sizes, `aria-busy`, nothing to click. A skeleton group turns its options (from `options` or FwCheckbox children, else 3) into skeletons. Label lines are as wide as the label. | Felixworks design system, the Skeleton sections of those components, 1796379920-396d | No |
| 2026-12-04 | ds-sync | New component **FwTabToggle** (Navigation): text tabs with a sliding underline in `color-border-accent-selected`, layouts `fill` and `start` (scrolls when too narrow), real tabs with arrow keys or a nav of route links with `to`. `skeleton` shows the track with a bar per tab. The route-link logic of FwButton `to` moves to a shared `useRouterLink` helper. | Felixworks design system `components/FwTabToggle` 1796379306-bef2 | No |
| 2026-12-04 | ds-sync | New component **FwBackLink** (Navigation): the "Terug naar …" link, FwButton `clear` with a bold arrow, an underlined orange label and tight padding so the arrow lines up with the content. New component token `back-link-color`. **FwButton** gets a `to` prop: with vue-router in the app it navigates through the router (no dependency on vue-router). | Felixworks design system `components/FwBackLink` 1796378812-356b | No |
| 2026-12-04 | ds-sync | New component **FwSkeleton** (Status & data): a loading placeholder, `text` sized by a type style with `lines`, `rect` and `circle`, with the shimmer sweep (static with reduced motion). New theme tokens `color-bg-skeleton` and `color-bg-skeleton-shine`, component token `skeleton-shimmer-duration`. **FwAvatar** gets a `skeleton` prop. | Felixworks design system `components/FwSkeleton` 1796378122-9da4 | No |

## 0.9.0 (2026-12-04)

| Date | PR | Change | Spec | Breaking |
| --- | --- | --- | --- | --- |
| 2026-12-04 | ds-sync | New component **FwAvatar** (Status & data): a square photo with the initials from `name` on the accent fill when there is no photo or it fails to load, sizes `sm` 32, `md` 48, `lg` 64 and `xl` 96px, decorative unless it gets a `label`. New component tokens `avatar-size-lg` and `avatar-size-xl`. | Felixworks design system `components/FwAvatar` 1796376440-339c | No |
| 2026-12-04 | — | Process, nothing in the package changes: `AGENTS.md` says to rebase a branch on `main` instead of merging `main` into it, so the history has no merge commits. | — | No |
| 2026-12-04 | ds-sync | New component **FwToggle** (Choice controls): Bootstrap `.form-check.form-switch` with a native `role="switch"` checkbox, boolean `v-model`, layouts `inline`, `between` and `stacked`, `description`, `loading`, `error` with `errorText`, `disabled`. New colour token `color-icon-default-on-inverse`. | Felixworks design system `components/FwToggle` 1796374499-6fe0 | No |

## 0.8.0 (2026-12-04)

| Date | PR | Change | Spec | Breaking |
| --- | --- | --- | --- | --- |
| 2026-12-04 | ds-sync | FwCheckbox: the "select all" preview of a box that would be cleared gets a faint wash of the checked colour (navy on beige and Coperama, orange on blue), so it no longer looks already cleared. | Change on top of old design system `FwCheckbox` 1796371826-542a | No |
| 2026-12-04 | ds-sync | New components **FwCheckbox** and **FwCheckboxGroup** (Choice controls). FwCheckbox: Bootstrap `.form-check`, boolean or array `v-model`, `indeterminate`, `description`, `locked`, `loading`, `error`, `disabled`, a `card` variant with an `aside` slot, and a `preview` state. FwCheckboxGroup: fieldset and legend, `options` or FwCheckbox children, select all with a hover preview, required and optional marks, helper and error text, vertical, horizontal and card layouts, `disabled` and `loading`. New colour tokens: `color-bg-accent-selected`, `color-bg-muted-strong`, `color-border-field-strong` and `-hover`, `color-border-accent-selected`, `color-icon-default-selected`. | Old design system `FwCheckbox`, `FwCheckboxGroup` 1796371826-542a | No |
| 2026-12-04 | ds-sync | Tooling, nothing in the package changes: `yarn ds:bundle` puts the Phosphor icon font (regular, bold, fill, inlined as woff2) in the design system's `bundle.css`. Designs and previews can't load it from a CDN, so icons in FwIcon and FwButton rendered empty. | — | No |
| 2026-12-03 | ds-sync | Tooling, nothing in the package changes: `yarn ds:bundle` builds the design system artifact's component files from `dist/`. The components stay Vue 3 on Bootstrap (`<namespace>.vue.<Name>`); `<namespace>.<Name>` is a small React wrapper that mounts them, so Claude designs (which mount React) can use them. `bundle.css` now carries Bootstrap's CSS, which designs and previews don't load on their own. | — | No |
| 2026-12-03 | ds-sync | New component **FwButton** (Actions): ten variants (`primary`, `secondary`, `tertiary`, `dark`, `accent`, `danger`, `success`, `clear`, `text`, `outline`), sizes `sm` and `md`, icons, icon-only, link mode, loading, toggle (`pressed`) and block. New colour tokens for it: `color-bg-action-{tertiary,dark,accent}` and their `-hover`, `color-bg-action-{danger,success}-hover`, `color-text-action-{tertiary,dark,accent,danger,success}`, and the primitives `red-400`, `green-400` and `teal-400` (dark-text buttons get lighter on hover). Promoted from provisional: `color-bg-action-danger`, `color-bg-action-success`, `color-bg-default-hover` and `color-text-accent`. | Old Felixworks design system `components/FwButton` (1796294604-fef3); tokens from the Felixworks design system | No |
| 2026-12-03 | ds-sync | Surfaces in Storybook: the canvas is the wall of the selected theme (docs blocks too, so the blue wall no longer shows on white), a **Surface** toolbar puts any story on a card, and the new `Foundations/Surfaces` story shows text, fields and dividers on every wall and card. `Themes` stories (FwIcon and the component generator) use the shared Storybook-only `SurfaceGrid`: every theme, each on the page and on a card. Storybook only; the package doesn't change. | Felixworks design system, version 1796309296-590e | No |
| 2026-12-03 | ds-sync | Foundation tokens, step 2, from the audit of Felixworks-Frontend: `shadow-card` and `shadow-tooltip` (a value per theme, for now the same on every wall as in the old design system), `focus-ring-width` and `focus-ring-offset` (2px each: a solid ring in `color-border-default-focus` replaces the app's orange glow), `opacity-disabled` (0.5), `motion-duration-fast/md/slow` (150, 300, 500ms) and `motion-easing-standard/enter/exit`. New Sass mixins in `felixworks-ui/tokens`: `focus-ring` and `motion` (reduced-motion aware). The component generator uses both. `docs/foundations-mapping.md` gains shadows, focus, opacity and motion. | Felixworks design system, version 1796308936-81e9 | No |

## 0.7.0 (2026-12-03)

| Date | PR | Change | Spec | Breaking |
| --- | --- | --- | --- | --- |
| 2026-12-03 | ds-sync | Foundation tokens from the audit of Felixworks-Frontend: type styles `type-heading-lg/md/sm`, `type-body-md/sm`, `type-label-md/sm`, `type-caption` (rem, also written as `-size`, `-line-height` and `-weight` parts for Bootstrap's variables), `font-weight-regular/medium/semibold`, spacing `space-0-5` to `space-20` (rem), `radius-sm` to `radius-2xl`, `radius-pill`, `radius-circle`, `border-width-1/2` and `size-control-sm/md/lg`, `size-icon-sm/md` (px). `docs/foundations-mapping.md` maps every old value to its token. Tooling: `yarn ds:tokens` leaves the design system's provisional tokens out of code. | Felixworks design system, version 1796307368-ccee | No |
| 2026-12-03 | ds-sync | Tooling: `yarn ds:tokens to-artifact` keeps the design system's token order, which is the order its page shows. A new token goes next to the neighbour whose name it shares most of (`blue-700` before `blue-900`). Before, every sync re-sorted the tokens in repo order. | — | No |

## 0.6.0 (2026-12-03)

| Date | PR | Change | Spec | Breaking |
| --- | --- | --- | --- | --- |
| 2026-12-03 | — | Tooling: `yarn release <major\|minor\|patch\|X.Y.Z>` cuts a release from `main`: it checks the version against the breaking rows in Unreleased, builds, sets `version`, dates the CHANGELOG section, commits and tags. AGENTS.md "Releases" now says when to release (after every merge that changes the package) and which version; breaking changes are a minor version while `0.x`. No change to the package. | — | No |
| 2026-12-03 | ds-sync | Colour tokens from the colour audit of Felixworks-Frontend: 43 primitives (`blue-900`, `orange-500`, …) and 37 core semantic tokens in three themes, `beige` (default), `blue` and `coperama`. New naming: `color-{property}-{role}-{emphasis}-{state}-{context}`. [docs/colour-mapping.md](docs/colour-mapping.md) maps every app variable and hard-coded colour to its new token. Known contrast gaps are noted on `color-border-field`, `color-text-success` and `color-text-danger`. | Felixworks design system, version 1796302345-a6ad | No |
| 2026-12-03 | ds-sync | Basier Circle ships as separate woff2 files instead of inlined in `style.css`, so `style.css` is about 63 KB smaller. Apps add `import 'felixworks-ui/fonts.css'` after `style.css`; their bundler emits the font files, the browser fetches only the weights in use and caches them on their own. The files are exported as `felixworks-ui/fonts/*`. `yarn tokens` writes the `@font-face` rules to `src/fonts/fonts.css` instead of `src/tokens/_font-faces.scss`. | — (code → design) | Yes |
| 2026-12-03 | ds-sync | Tooling: the `/ds-sync` skill (`.claude/skills/ds-sync/`) runs the sync in both directions (`status`, `design-to-code`, `code-to-design`, `mark-synced`). `yarn ds:tokens` converts tokens between `src/tokens/*.tokens.json` and the artifact's `tokens.json` and compares them; with `--base <meta.ref>` it says which side changed each token and applies only that side's changes. The JSON it writes has its keys sorted, as ESLint's `jsonc/sort-keys` wants; `.ds-sync/`, the skill's work folder, is ignored by ESLint and git. README ("Syncing with the design system") and AGENTS.md updated. No change to the package. | — | No |
| 2026-12-03 | ds-sync | Reset to foundations, to rebuild the design system from the Felixworks codebase one token family and one component at a time. Removed: FwDropdown and FwTextInput (with `FwDropdownOption` and the props types), every token except `font.sans`, and the theme files (no walls until the colour tokens come back). The token build, the Storybook theme toolbar and the generated `Themes` story now follow whatever themes `src/tokens` has, none included. FwIcon stays. | Felixworks design system, version 1796293477-1442 | Yes |
| 2026-12-02 | ds-sync | Sync record moved to the artifact: its `tokens.json` → `meta.ref` is the `main` commit it matches. Code → design needs no PR on this repo any more; `SYNC.md` is frozen as history. AGENTS.md, README and the PR template updated. Docs only. | Sync PoC, version 1796205837-d0f6 | No |
| 2026-12-02 | ds-sync | Token changed: `red.500` is `#cf4039` (was `#eb564f`), so `color-border-error` and `color-icon-error` are darker on both walls. Contrast notes on those tokens updated. | — (code → design) | No |
| 2026-12-02 | ds-sync | New: FwTextInput, a single-line text field with a label in the FwDropdown look. Types text, email, number, search (magnifying glass and clear button), password (show toggle), tel, date and time; states required, disabled, `error` (red line, warning icon, `aria-invalid`) and `confirmed` (green check). Validation stays in the app. Other attributes go to the `<input>`. | Sync PoC FwTextInput, version 1796203523-226b | No |
| 2026-12-02 | ds-sync | FwDropdown's field is named by its label followed by its value (`aria-labelledby` on the field and its value), so screen readers hear the chosen option. README: up to about 15 options, a name is required, `v-model:open` caveat, multi-select note removed. | Sync PoC FwDropdown, version 1796203523-226b | No |
| 2026-12-02 | ds-sync | Tokens added: `red.500`, `green.600`, `color.border.error`, `color.icon.error`, `color.bg.success`, `color.icon.on-success` (same on both walls), `text.type-label-sm`, `input.height`. | Sync PoC tokens, version 1796203523-226b | No |
| 2026-12-02 | ds-sync | FwDropdown runs on Bootstrap's Dropdown plugin, like the dropdowns in Felixworks-Frontend: `.dropdown` with `data-bs-toggle`, a `.dropdown-menu` restyled through `--bs-dropdown-*`, and options as `.dropdown-item` buttons (`menuitemradio` with `aria-checked`) instead of a `combobox` and `listbox`. Bootstrap handles opening, closing, the keyboard and placement (Popper flips the list above the field when there is no room). Home and End are gone. New peer dependency `@popperjs/core`. Same props, v-model and look. AGENTS.md now allows Bootstrap's JavaScript where Bootstrap has the behaviour. | Sync PoC FwDropdown, version 1796202123-bd4b | Yes |
| 2026-12-02 | ds-sync round 1 | FwDropdown rebuilt from the spec: an underlined field with an attached `listbox`, a `combobox` with `aria-activedescendant` instead of a radio menu. `v-model` holds the option's `value`; `v-model:open` controls the list. New props `surface` (`page`/`card`) and `ariaLabel`. Options are `FwDropdownOption` (`value`, `label`, `description?`, `disabled?`). Removed: `RadioOption` (and its `id`), props `beige`, `loading`, `loadingLabel`, `required`, `showCaretDown`, the trigger slot, the `change`, `open` and `close` events and the exposed `open()`/`close()`. CSS classes renamed (`.fw-dropdown-trigger` → `.fw-dropdown-control`, `.fw-dropdown-menu` → `.fw-dropdown-list`). | Sync PoC FwDropdown, version 1796200142-f694 | Yes |
| 2026-12-02 | ds-sync round 1 | Tokens exported from the artifact. Removed: `orange.*`, `blue.500`, `blue.700`, `neutral.100`, `neutral.200`, `radius.sm`, `radius.lg`, `radius.full`, `color.bg.field-pressed`, `color.bg.menu`, `color.bg.option-*`, `color.icon.accent`, `color.text.muted`, `shadow.focus-field`, `shadow.field-hover`, `dropdown.trigger-radius*`, `dropdown.menu-radius*`. Added: `slate.600`, `space.2-5`, `opacity.disabled`, `color.bg.card`, `color.bg.field-on-card`, `color.bg.field-hover-on-card`, `color.border.field-on-card`, `color.text.secondary`, `color.text.placeholder`, `dropdown.height`. Changed: `space.*` and `text.*` font sizes in rem, line heights as ratios, `color.border.focus` dark blue on the beige wall, blue-wall field colours, `shadow.overlay` on both walls. | Sync PoC tokens, version 1796200142-f694 | Yes |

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
