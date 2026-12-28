# Agent guide: Felixworks UI

A Vue 3 component library (Vite library mode, TypeScript, SCSS, Storybook, Vitest) built on Bootstrap 5.3. Components are prefixed `Fw`. It is the source of truth for the Felixworks design system: the [design system artifact](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) in Claude is the designer's workspace and is kept in sync with this repo. Felixworks-Frontend installs it as a git dependency on a release tag.

**Read [README.md](README.md) first.** Its "Adding a component" and "Styling conventions" sections are mandatory rules, not suggestions. This file adds the spec workflow and the agent workflow on top of them.

## Commands

Run `nvm use` first: dependencies need the Node version in `.nvmrc`.

| Task | Command |
| --- | --- |
| New component | `yarn new:component <Name> [--group <StorybookGroup>]` |
| Lint (auto-fix) | `yarn lint` (use `yarn lint:check` to check without changing files) |
| Stylelint | `yarn stylelint` |
| Type-check | `yarn type-check` |
| Unit tests | `yarn vitest run` (`yarn test:unit` starts watch mode, so don't use it in a script) |
| Library build | `yarn build-only` |
| Storybook build | `yarn build-storybook` |
| Token build | `yarn tokens` (Style Dictionary, after changing a `src/tokens/*.tokens.json` file) |
| Icon names | `yarn icons` (after upgrading `@phosphor-icons/web`) |
| Release | `yarn release <major\|minor\|patch>` on an up-to-date `main` (see "Releases") |
| Design system tokens | `yarn ds:tokens <diff\|from-artifact\|to-artifact> <artifact tokens.json> [--base <meta.ref>]` (used by `/ds-sync`) |
| Design system bundle | `yarn build-only && yarn ds:bundle [--ref <sha>] [--allow-removal]`: the artifact's `bundle.js` (Vue components plus a React wrapper for Claude designs), `bundle.css` (with Bootstrap and the Phosphor icon font) and `index.d.ts` (used by `/ds-sync`). Stops when the live bundle has components this checkout doesn't |

`src/tokens/_css-variables.scss`, `src/tokens/index.ts`, `src/fonts/fonts.css` and `src/components/FwIcon/phosphor-icons.ts` are generated. Don't edit them by hand. CI runs `yarn tokens` and fails when the generated token files differ from what is committed.

CI runs all of these. Before you say the work is done, run lint:check, stylelint, type-check, the tests and the library build, and all of them must pass.

## Source of truth

| Layer | Location | Owner |
| --- | --- | --- |
| Tokens, components, Storybook: **the source of truth** | this repo, `main` | Design and Frontend |
| Design workspace: visuals, guidelines, explorations | [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) (Claude artifact), kept in sync with `main` | Design |
| Sync record | `meta.ref` in the artifact's `tokens.json`: the `main` commit the artifact matches | Design |
| Usage rules in the app | `DESIGN_SYSTEM.md` in Felixworks-Frontend | Frontend |

- Components are **rebuilt from the artifact**, never copied from it. The artifact's `.vue` files and `bundle.css` are a reference for the API and the look. The build follows this repo's rules: lint, types, accessibility, tests.
- The artifact's domain components (`FwHoursTable`, `FwWorkplacePlanning`, `FwEventDetails` and similar) are **reference designs**, not library components. Apps build them from library components.
- To read the artifact, open `project/README.md` and `project/components/<Name>/`.

## Tokens

Tokens are W3C design tokens (DTCG format: `$value`, `$type`, `$description`, aliases like `{blue.900}`) in `src/tokens/`, built with Style Dictionary by `yarn tokens` ([scripts/build-tokens.ts](scripts/build-tokens.ts)):

| File | Contents |
| --- | --- |
| `primitive.tokens.json` | Primitives and plain tokens: colours (`blue.900`), `space`, `radius`, `border`, `size`, `font` (family and weights), `type` (type styles) |
| `theme.<id>.tokens.json` | Semantic tokens for one theme (wall), one file per theme. The one with `$extensions.felixworks.theme.default` is the default. The build fails if a theme file misses a token another one has. |
| `component.tokens.json` | Component tokens (`{component}.*`) |

The design system is rebuilt one token family at a time, each in its own `ds-sync` PR: colour (with the themes), type, spacing, radius and borders, shadows, opacity and motion, layout. Until a family is in, its file or tokens don't exist; today colour (with the themes `beige`, `blue` and `coperama`), type, spacing, radius, borders, sizes, shadows, focus, opacity and motion are in; layout follows. The build works without theme files.

The colour tokens hold only the **core** semantic roles. The design system artifact has more, marked "Provisional" in their usage note; a provisional token comes into this repo in the PR of the first component that needs it, never before. [docs/colour-mapping.md](docs/colour-mapping.md) maps every colour of Felixworks-Frontend to its primitive and the semantic token to use instead.

Naming (the full word lists are in the artifact's README, "Token tiers and naming"):

| Tier | Pattern | Example |
| --- | --- | --- |
| Primitive | `{hue}-{step}`, steps 50–950, higher is darker | `blue-900`, `grey-150` |
| Semantic | `color-{property}-{role}-{emphasis}-{state}-{context}`, the last three optional | `color-bg-page`, `color-bg-danger-subtle`, `color-border-field-focus` |
| Component | `{component}-{part}-{property}-{state}` | `button-height` |
| Spacing | `space-{n}`: n × 0.25rem, a half step with a hyphen | `space-3` (0.75rem), `space-2-5` |
| Type style | `type-{role}-{size}`: roles `heading`, `body`, `label`, `caption` | `type-body-md`, `type-label-sm` |
| Font weight | `font-weight-{regular\|medium\|semibold}` | `font-weight-medium` |
| Radius | `radius-{sm\|md\|lg\|xl\|2xl\|pill\|circle}` | `radius-md` |
| Border width | `border-width-{px}` | `border-width-1` |
| Size | `size-{thing}-{sm\|md\|lg}` | `size-control-md`, `size-icon-sm` |
| Shadow | `shadow-{role}`, a value per theme | `shadow-card`, `shadow-tooltip` |
| Focus | `focus-ring-{width\|offset}` | `focus-ring-width` |
| Opacity | `opacity-{state}` | `opacity-disabled` |
| Motion | `motion-duration-{fast\|md\|slow}`, `motion-easing-{standard\|enter\|exit}` | `motion-duration-fast` |

Units: spacing, font sizes and line heights in rem (they follow the browser's text size); radius, borders, shadows and sizes in px; durations in ms.

Sass mixins from `src/tokens` (`@use '../../tokens' as *;`) keep focus, motion and breakpoints the same everywhere:

- `@include focus-ring;` draws the focus ring on `:focus-visible`: a `focus-ring-width` outline in `color-border-default-focus`, `focus-ring-offset` away, `Highlight` in forced-colors mode. Pass `$offset: 0` for small controls inside a field, or `$color` for a dark surface (`color-border-default-focus-on-inverse`, once promoted). Underlined fields draw a 2px bottom line instead.
- `@include motion { … }` wraps transitions and animations in `@media (prefers-reduced-motion: no-preference)`.
- `@include media-down(md) { … }` (up to and including 768px) and `@include media-up(md) { … }` (from 769px) use Bootstrap's breakpoints `sm`, `md`, `lg`, `xl` and `xxl`, in `$breakpoints`. An unknown name fails the build.

A type style is a `font` shorthand, so `font: var(--type-body-md)` sets size, line height, weight and family at once. The build also writes its parts, `--type-body-md-size`, `-line-height` and `-weight`, for Bootstrap's own variables:

```scss
.fw-button {
    --bs-btn-font-size: var(--type-label-md-size);
    --bs-btn-line-height: var(--type-label-md-line-height);
    --bs-btn-font-weight: var(--type-label-md-weight);
}
```

The CSS name is the path in kebab case: `color.bg.field` becomes `--color-bg-field`. Colour and dimension values are CSS strings. Font files are listed on `font.sans` under `$extensions.felixworks.fontFaces`, with paths relative to `src/`. Their `@font-face` rules go to `src/fonts/fonts.css`, which ships next to the font files and is not part of `style.css`.

## Building a component from the spec

1. **Read the spec:** the component's `README.md`, its `.vue` file (props, events, slots, variants, states) and its preview, plus the tokens it uses.
2. **Start with the generator.** Don't create component files by hand:
   ```sh
   yarn new:component FwTextInput --group Forms
   ```
   It creates `src/components/FwTextInput/` (`.vue`, `.types.ts`, `.stories.ts`, `__tests__/*.spec.ts`, `README.md`, `index.ts`) and adds the export to `src/index.ts`.
3. **Replace every placeholder** with the spec's props, events, slots, markup and styles. Use the spec's prop and event names. Use the right semantic element (native `<input>`, `<button>`, etc.), not a `div` with ARIA.
4. **Props** go in `<Name>.types.ts` as an exported interface. Every prop gets a JSDoc comment, because Storybook shows it as the documentation. ESLint requires the interface members to be sorted alphabetically.
   - **Skeleton:** every component gets a `skeleton?: boolean` prop, so it is ready for loading states from the start. While it is on, the component keeps its root element, size, padding and surface, swaps only its content for [FwSkeleton](src/components/FwSkeleton/README.md) shapes in the real sizes (a text line in its type style, an avatar at its size), sets `aria-busy="true"` on the root and has nothing to click or focus. Data props it does not need while loading become optional. The spec's README says what the skeleton shows; a component that never waits for data (FwButton, FwIcon, FwSkeleton itself) says so instead and has no prop. Named `skeleton`, not `loading`: `loading` means "busy saving, show a spinner".
5. **Stories:** keep the generated `Themes` story (every theme in `src/tokens` side by side, each on the page and on a card, through `src/storybook/SurfaceGrid.vue`; its slot gets `surface` and `theme`) and add one story per variant and state in the spec (default, hover/focus where defined, disabled, loading, error, empty, and `Skeleton`), and show the skeleton in the `Themes` story too. Use the title prefix of the spec's group. For components with v-model, use the `useArgs` render pattern so the Controls panel stays in sync. Call `useArgs()` in the story's `render` function, not in Vue's `setup()`: Storybook hooks only work while the story renders, and calling one in `setup()` breaks the docs page.
6. **Tests:** cover the public behaviour: props, emitted events, v-model, slots, keyboard, attribute forwarding, ARIA wiring and the skeleton (`aria-busy`, FwSkeleton shapes, no interactive elements). Test through the DOM with `@vue/test-utils`, not through component internals.
7. **README:** when to use it, and the spec version it was built from.
8. **Changelog:** add `changelog/<branch-topic>.md` with a row that names the spec version it implements ([changelog/README.md](changelog/README.md)). Never edit `CHANGELOG.md` in a PR: only `yarn release` writes it.
9. Where the build has to differ from the spec (accessibility, a technical constraint), note it under "Differences from the spec" in the README and in the PR, and ask design to update the spec.

## Changing tokens or components

Changes go both ways, always through a pull request on this repo labelled `ds-sync` (the PR template has a section for it). `main` is the reference; the artifact catches up.

The `/ds-sync` skill ([.claude/skills/ds-sync/SKILL.md](.claude/skills/ds-sync/SKILL.md)) runs each step below in Claude Code: `/ds-sync status` shows what is out of sync in each direction, and `design-to-code`, `code-to-design` and `mark-synced` do the work. Tokens are converted between the two formats by `yarn ds:tokens` ([scripts/ds-tokens.ts](scripts/ds-tokens.ts)), never by hand. With `--base <meta.ref>` it compares three ways, so each direction carries only its own side's changes.

**Design → code**

1. The designer changes the artifact.
2. `/ds-sync design-to-code` brings the changes into a `ds-sync` PR: tokens through `yarn ds:tokens from-artifact`, components rebuilt to the rules here (stories, tests, README "built from" version), a `changelog/` file naming the artifact version. The designer or a developer runs it.
3. A developer reviews; the designer checks the result in Storybook.
4. Merge, then release (see below). `/ds-sync mark-synced` sets the artifact's `meta.ref` to the merged commit.

**Code → design**

1. A developer changes tokens or a component in a `ds-sync` PR, with stories, tests and a `changelog/` file as usual.
2. After merge, `/ds-sync code-to-design` applies what the artifact is missing and sets its `meta.ref` to the commit applied. No PR on this repo. What it applies:

   ```sh
   git diff <meta.ref> main -- src/tokens src/components
   ```

   Several merged PRs are applied together; `meta.ref` is the `main` commit diffed against, not a later one.

**Conflicts:** when both sides changed the same token or component, `main` wins. The side that syncs second starts from `main` and redoes its change on top.

**Breaking changes** (a removed or renamed prop, token or event) are a major version, or a minor one while the version is `0.x`. Felixworks-Frontend migrates every usage in the PR that bumps the tag.

## Releases

A change reaches Felixworks-Frontend only when it is released: the app installs a tag, not `main`.

- **When:** after every merge to `main` that changes what the package ships (components, tokens, styles, fonts, exports, peer dependencies), the developer who merged it releases it. Rows that change nothing in the package (docs, tooling) don't need a release of their own; they go out with the next one. Don't let `changelog/` pile up: a release with one change is fine.
- **Which version** (semver): breaking → major (minor while `0.x`); new component, prop, token or feature → minor; fix → patch.
- **How:** on `main`, clean and up to date with `origin/main`:

  ```sh
  yarn release minor --dry-run   # check the version and what goes in
  yarn release minor             # or major, patch, or an exact X.Y.Z
  git push --atomic origin main vX.Y.Z
  ```

  `yarn release` refuses a version too small for the breaking rows in `changelog/`, runs the library build, sets `version` in `package.json`, moves the rows to a new `## X.Y.Z (YYYY-MM-DD)` section in `CHANGELOG.md`, deletes the `changelog/` files, commits `Release vX.Y.Z` and creates the annotated tag. It doesn't push.
- Then bump the tag in Felixworks-Frontend (with the migration, for a breaking release).
- `version` in `package.json` and the `vX.Y.Z` tag always match, and the `CHANGELOG.md` section for that version lists what is in it.
- Consumers install a tag: `"felixworks-ui": "github:arnebm/felixworks-ui#vX.Y.Z"`. Yarn runs `prepack`, which builds `dist/`, so the build must work from a clean checkout.
- Never move or delete a published tag.

## Rules that are easy to miss

- **No merge commits.** To bring a branch up to date with `main`, rebase it (`git fetch origin && git rebase origin/main`), never `git merge main` or `git pull` without `--rebase`. Push a rebased branch with `git push --force-with-lease`.

- **Bootstrap is a peer dependency.** The app loads Bootstrap's CSS globally, and Storybook does the same. Build on Bootstrap classes where the spec does (`.btn`, `.form-control`, `.dropdown`) and override them through Bootstrap's CSS variables (`--bs-btn-*`, `--bs-dropdown-*`).
- **Bootstrap's JavaScript** may be used where Bootstrap already has the behaviour, so components behave like the rest of the app. Import the single plugin (`import { Dropdown } from 'bootstrap'`), create it in `onMounted` with `getOrCreateInstance` and `dispose()` it in `onBeforeUnmount`; keep `v-model` state in step with its events (`shown.bs.dropdown`, `hidden.bs.dropdown`). Bootstrap and `@popperjs/core` are peer dependencies and stay external in the build. Where Bootstrap has no plugin for the behaviour, the component owns it.
- **Tokens only.** Use the tokens (`var(--color-bg-field)`, `var(--space-3)`, `var(--radius-md)`) for colours, spacing, type, radii and shadows. Token names have no prefix. Reference semantic tokens (`color-{property}-{role}-{emphasis}-{state}-{context}`) and component tokens (`{component}-{part}-{property}-{state}`), never primitives (`blue-900`). A missing token is added in a `*.tokens.json` file in a `ds-sync` PR, not hard-coded. Durations and easings come from the `motion-*` tokens, disabled states from `opacity-disabled`.
- **Themes (walls):** the themes in `src/tokens`, set with `data-theme="<id>"` on any element; the default theme is on `:root`. Where a component looks different per theme beyond its colour tokens, declare its own switch variables per theme. Components never check the theme; tokens change per theme. Stories show every theme side by side, on the page and on a card, in a `Themes` story. Every component works on both surfaces: the Storybook canvas is the wall of the selected theme, and the **Surface** toolbar puts the story on a card. `src/storybook/` is Storybook-only and stays out of the build.
- **Unscoped styles.** Use `<style lang="scss">` without `scoped`, give every element a class prefixed with the component's root class (`.fw-text-input-…`). Low specificity lets parents override.
- **No user-facing text** inside components. Take it as props or slots; the app translates it.
- **Presentational only:** no store, router, API, i18n or app imports.
- **Accessibility is required:**
  - native semantics and keyboard support;
  - a visible focus state with `@include focus-ring` (or a field's 2px bottom line);
  - a `@media (forced-colors: active)` block for any state shown only by colour or background;
  - motion only inside `@include motion { … }` (`prefers-reduced-motion: no-preference`);
  - contrast of at least 4.5:1 for text and 3:1 for UI parts and icons, in every theme.
- **Dev warnings** use `isDev()` from [src/utils/env.ts](src/utils/env.ts), never `import.meta.env.DEV`.
- **Icons:** Phosphor Icons 2.1 from `@phosphor-icons/web`, a peer dependency. Weights regular, bold and fill only. It is external in the build, so don't bundle it or copy SVGs from it.
- **Public API:** export only through the component's `index.ts` and `src/index.ts`. Export the props type too. SCSS consumers use `felixworks-ui/tokens` (mixins and functions only, no CSS output).
- **Don't edit `dist/` or `storybook-static/`.** They are build output.
