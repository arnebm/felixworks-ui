# felixworks-ui

Felixworks design system for Vue 3, built on Bootstrap 5.3. This repo is the design system's source of truth; the [design system artifact](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) in Claude is the designer's workspace and follows it. How the two stay in step is under [Syncing with the design system](#syncing-with-the-design-system). Tokens are W3C design tokens in `src/tokens/*.tokens.json`, built with Style Dictionary (`yarn tokens`).

## Development

```sh
nvm use          # Node version from .nvmrc
corepack enable  # Yarn 4
yarn install
yarn dev         # Storybook on http://localhost:6006
yarn test:unit   # Vitest
yarn build       # type-check + library build into dist/
```

CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs lint, Stylelint, type-check, unit tests and both builds on every push to `main` and every pull request.

## Adding a component

Generate the boilerplate:

```sh
yarn new:component FwTextInput --group Forms   # --group is the Storybook sidebar group (default: Components)
```

This creates the folder below with placeholder content and adds the export to `src/index.ts`. Every component lives in its own folder under `src/components`, prefixed with `Fw`:

```
src/components/FwButton/
├── FwButton.vue          # the component (template, script, styles)
├── FwButton.types.ts     # public props interface
├── FwButton.stories.ts   # Storybook stories (docs + visual playground)
├── __tests__/
│   └── FwButton.spec.ts  # Vitest unit tests
├── README.md             # when to use it, spec version it was built from
└── index.ts              # re-exports the component and its types
```

Every story file gets a `Themes` story: every theme in `src/tokens` side by side, each on the page (the wall) and on a card, through the Storybook-only `SurfaceGrid` in `src/storybook/`. The **Theme** and **Surface** toolbars put any other story on any wall, on the page or on a card. Check the **Accessibility** panel in Storybook for axe violations. The full workflow, from spec to release, is in [AGENTS.md](AGENTS.md).

### Styling conventions

- Styles live in the component's `<style lang="scss">` block, **unscoped**, with every class prefixed `fw-<component>` (e.g. `.fw-button-label`). Unscoped styles keep specificity low, so consumers can override them.
- Bootstrap is the base: its Reboot is the reset, and components build on Bootstrap classes where the spec does. Restyle them through Bootstrap's CSS variables (`--bs-btn-bg`, `--bs-dropdown-bg`, …), not by overriding its rules. Behaviour Bootstrap already has (dropdowns) uses its JavaScript plugin; see AGENTS.md.
- Use the spec's tokens (`var(--color-bg-field)`, `var(--space-3)`, …) for colours, radii, spacing, font sizes and shadows, instead of hard-coded values.
- Wrap animations in `@media (prefers-reduced-motion: no-preference)`.
- Check custom-drawn states (checked, selected) under `@media (forced-colors: active)`.
- Dev-only warnings: use `isDev()` from `src/utils/env.ts`, not `import.meta.env.DEV`. The library build hard-codes the latter to `false`.

## Syncing with the design system

The design system lives in two places: this repo (tokens, Vue components, Storybook) and the [design system artifact](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) in Claude, where design changes tokens and guidelines. `main` is the reference. The artifact records the `main` commit it matches in its `tokens.json` → `meta.ref`.

Changes go both ways:

| Direction | Who starts it | What happens | Pull request |
| --- | --- | --- | --- |
| Design → code | A designer changes the artifact | `/ds-sync design-to-code` brings the token changes into `src/tokens`, rebuilds changed components to this repo's rules, and opens a PR labelled `ds-sync`. After a review and the designer's check in Storybook, it's merged; `/ds-sync mark-synced` then sets `meta.ref` to the merge commit. | One, on this repo |
| Code → design | A developer merges a `ds-sync` PR that changes tokens or components | `/ds-sync code-to-design` applies what `main` has to the artifact (tokens, component guidelines, previews and bundle) and sets `meta.ref` to the commit it applied. | None |

`/ds-sync status` shows what is out of sync in each direction. `/ds-sync` is a Claude Code skill in this repo ([.claude/skills/ds-sync/SKILL.md](.claude/skills/ds-sync/SKILL.md)), so anyone with Claude Code and edit access to the artifact can run it. It asks before it pushes, opens a PR or publishes to the artifact.

**Tokens** are kept in two formats: W3C design tokens here, one list per family in the artifact. `yarn ds:tokens` ([scripts/ds-tokens.ts](scripts/ds-tokens.ts)) converts between them, so nobody converts by hand:

```sh
yarn ds:tokens diff <artifact tokens.json> --base <meta.ref>           # what changed where
yarn ds:tokens from-artifact <artifact tokens.json> --base <meta.ref>  # design → src/tokens, then yarn tokens
yarn ds:tokens to-artifact <artifact tokens.json> --base <meta.ref> --ref <sha>  # src/tokens → the artifact's tokens.json
```

- A token's artifact name is its path joined with `-`: `color.bg.field-hover` is `color-bg-field-hover`. The converter warns about a path whose name doesn't read back to the same path.
- `--base` compares three ways: the tokens at `meta.ref`, `main` and the artifact. Each direction carries only its own side's changes, so neither undoes work the other side hasn't synced yet. When both sides changed the same token, `main` wins and the other side redoes its change on top.
- A token whose value didn't change is left alone, so its aliases (`{blue.900}`) stay. A token on only one side is reported and kept; `--prune` removes it.
- The JSON it writes has its keys in alphabetical order, as the linter wants.

The rules behind all this (naming, conflicts, releases, breaking changes) are in "Changing tokens or components" in [AGENTS.md](AGENTS.md).

## Usage in an app

```jsonc
// package.json: vue, bootstrap, @popperjs/core and @phosphor-icons/web are peer dependencies
"felixworks-ui": "github:arnebm/felixworks-ui#v0.5.0"
```

```ts
import 'bootstrap/dist/css/bootstrap.min.css'
import 'felixworks-ui/style.css'
import 'felixworks-ui/fonts.css'
import { FwButton } from 'felixworks-ui'
```

```scss
@use 'felixworks-ui/tokens' as *;   // breakpoint mixins and functions, no CSS output
```

To work on the library and an app at the same time, link it from the app. It adds a `portal:` resolution to the app's `package.json`; don't commit it.

```sh
yarn link --private ../Felixworks-UI
```

### Themes

Three themes, set with `data-theme="<id>"` on any element; it switches that subtree. `beige` (client, the default, also on `:root`) and `blue` (agency) are the walls the screens sit on. `coperama` is the beige wall with teal in place of the orange accent.

Moving the app over: [docs/colour-mapping.md](docs/colour-mapping.md) maps every app variable and hard-coded colour to its new token.

### Icons

Load the Phosphor weights the components use: `@phosphor-icons/web/regular`, `/bold` and `/fill`.

### Font

The library ships Basier Circle (400, 500, 600) as separate woff2 files. Import `felixworks-ui/fonts.css` once, after `style.css`: the app's bundler resolves its `url()`s and emits the files, so the browser fetches only the weights a page uses and caches them apart from the CSS. The app doesn't load its own copy. The files themselves are exported as `felixworks-ui/fonts/<file>.woff2`, for a `<link rel="preload">` or anything else that needs them.

The `@font-face` rules in `src/fonts/fonts.css` are generated from `font.sans` in `primitive.tokens.json` by `yarn tokens`.
