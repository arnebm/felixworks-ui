# felixworks-ui

Felixworks design system for Vue 3, built on Bootstrap 5.3. This repo is the design system's source of truth; the [design system artifact](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) in Claude is the designer's workspace and follows it. The artifact's `tokens.json` → `meta.ref` is the `main` commit it matches (see "Changing tokens or components" in [AGENTS.md](AGENTS.md)). Tokens are W3C design tokens in `src/tokens/*.tokens.json`, built with Style Dictionary (`yarn tokens`).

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

Every story file gets a `Themes` story (one panel per theme in `src/tokens`, side by side). Check the **Accessibility** panel in Storybook for axe violations. The full workflow, from spec to release, is in [AGENTS.md](AGENTS.md).

### Styling conventions

- Styles live in the component's `<style lang="scss">` block, **unscoped**, with every class prefixed `fw-<component>` (e.g. `.fw-button-label`). Unscoped styles keep specificity low, so consumers can override them.
- Bootstrap is the base: its Reboot is the reset, and components build on Bootstrap classes where the spec does. Restyle them through Bootstrap's CSS variables (`--bs-btn-bg`, `--bs-dropdown-bg`, …), not by overriding its rules. Behaviour Bootstrap already has (dropdowns) uses its JavaScript plugin; see AGENTS.md.
- Use the spec's tokens (`var(--color-bg-field)`, `var(--space-3)`, …) for colours, radii, spacing, font sizes and shadows, instead of hard-coded values.
- Wrap animations in `@media (prefers-reduced-motion: no-preference)`.
- Check custom-drawn states (checked, selected) under `@media (forced-colors: active)`.
- Dev-only warnings: use `isDev()` from `src/utils/env.ts`, not `import.meta.env.DEV`. The library build hard-codes the latter to `false`.

## Usage in an app

```jsonc
// package.json: vue, bootstrap, @popperjs/core and @phosphor-icons/web are peer dependencies
"felixworks-ui": "github:arnebm/felixworks-ui#v0.5.0"
```

```ts
import 'bootstrap/dist/css/bootstrap.min.css'
import 'felixworks-ui/style.css'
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

None yet: the colour tokens and their themes (the walls) come in their own `ds-sync` PR. A theme is then set with `data-theme="<id>"` on any element and switches that subtree.

### Icons

Load the Phosphor weights the components use: `@phosphor-icons/web/regular`, `/bold` and `/fill`.

### Font

The library ships Basier Circle (400, 500, 600) in `style.css`, inlined as woff2. The app doesn't load its own copy. The `@font-face` rules are generated from `font.sans` in `primitive.tokens.json` by `yarn tokens`; the files live in `src/fonts/`.
