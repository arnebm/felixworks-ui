# FwNavbar

The dark bar at the top of every screen: the logo, the menu button or the main links, the page title, the page's actions and the signed-in user (Figma: Page elements > Navbar).

> **Design only, for now.** FwNavbar is used in designs and in the design system, to show how the top bar should look and behave. Felixworks-Frontend keeps `Navbar.vue` with its `btn-outline-light` page actions for now: don't switch the app to FwNavbar or rebuild it one to one from a design. Build that part with the app's own version and the content inside it (fields, buttons, texts) with the library components the design uses. FwNavbar may be merged, released and synced like any other component; that doesn't change this. See "Design-only components" in the [design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) README.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwNavbar`, version 1796389927-1c91.

It replaces the app's `Navbar.vue` (`.navbar.blue-wall`: the menu toggle, the centred `<h1>` page title and the `#navbar-right-btn` slot that the views teleport their `btn-outline-light` actions into) and the global `.navbar` and `.nav-link` styles in `_navbar.scss`. The main menu itself (`MenuModal`, the old spec's FwMenu) and the "logged in as" bar under it stay out: the menu button opens the app's menu, and the backoffice bar is the app's own.

## Use

```vue
<!-- Today's app: the menu button opens the app's menu, the title in the middle, the page's actions at the end -->
<FwNavbar v-model:menu-open="menuOpen" menu-controls="main-menu" :aria-label="t('nav.main')"
    :menu-label="t('general.buttons.menu')" :title="pageTitle">
    <template #logo><FelixLogo /></template>
    <template #actions>
        <FwButton variant="outline-inverse" icon-left="plus" :label="t('events.new')" @click="createEvent" />
    </template>
</FwNavbar>

<!-- Main links in the bar, the user with a menu -->
<FwNavbar :model-value="route.name" v-model:menu-open="menuOpen" :aria-label="t('nav.main')" :menu-label="t('nav.menu')"
    :items="[
        { value: 'planning', label: t('menu.planning'), icon: 'calendar-blank', to: { name: 'planning' } },
        { value: 'employees', label: t('menu.employees'), icon: 'users', to: { name: 'employees' } },
    ]"
    :user-name="user.name" :user-detail="user.client.name" :user-src="user.photo" :skeleton="!user">
    <template #user-menu>
        <li><RouterLink class="dropdown-item" to="/select-profile">{{ t('menu.switchUser') }}</RouterLink></li>
        <li><a class="dropdown-item" href="/logout">{{ t('menu.logout') }}</a></li>
    </template>
</FwNavbar>
```

| Prop | | |
| --- | --- | --- |
| `ariaLabel` | string | Required: the name of the `<nav>` landmark ("Hoofdmenu"). |
| `items` | `{ value, label, icon?, to?, href? }[]` | The main links. `to`: a route link through vue-router; `href`: a plain link; neither: a button that only sets `v-model`. On a narrow bar they fold into a panel under the bar. |
| `v-model` | string or number | The current item's `value` (`aria-current="page"`). With route links, set it from the route. |
| `menuLabel` | string | Shows the menu button with this label ("Menu"). With `items` it shows only on a narrow bar and opens the item panel; without, it always shows and opens the app's own menu. |
| `v-model:menuOpen` | boolean | Whether the item panel (or the app's menu) is open: the button's `aria-expanded`. |
| `menuControls` | string | Without `items`: the id of the app's menu, for `aria-controls`. |
| `title` | string | The page title in the middle, in an `<h1>`. The `title` slot replaces it. |
| `userName`, `userDetail`, `userSrc` | string | The signed-in user at the end: a 32px FwAvatar (photo or initials), the name and a second line (the company or the role). |
| `skeleton` | boolean | See Skeleton. |

Events: `update:modelValue` (an item was chosen), `update:menuOpen`.

Slots: `logo` (the Felixworks or Coperama logo, optionally a link home; the app picks it), `title`, `actions` (the page's buttons: FwButton `variant="outline-inverse"`, white text that turns cyan with a 1px cyan outline on hover, as the app's page action; the bar tightens their padding to `space-3`, and warns in development about another variant; a dropdown such as Exporteren shows a filled `caret-down` in the `icon-right` slot), `user-menu` (the rows of the user menu, `<li>` with a `.dropdown-item`; it makes the user a button that opens Bootstrap's dropdown).

## Look

| Part | How |
| --- | --- |
| Bar | `navbar-height` (56px) high, fill `color-bg-inverse` (navy on every wall), `shadow-tooltip` under it, `space-10` padding inline (`space-4` on a narrow bar), `space-6` between the groups. |
| Inside the bar | the bar switches `color-text-default`, `color-text-muted`, `color-icon-default`, `color-border-default-focus`, `color-bg-default-hover` and the skeleton fills to their values on the dark fill, so FwButton `outline` and `text`, FwAvatar and FwSkeleton in it just work. The accent stays the theme's own. |
| Item, menu button | `type-label-md` in `color-text-default-on-inverse` (white, 16.1:1), at least `size-control-md` (40px) high, `space-3` padding, `radius-md`, a `size-icon-md` icon `space-2` before the label. Without `items` the menu button ends in a filled `caret-down` (`caret-up` while the menu is open), as in the app. Hover: `navbar-item-color-hover` (cyan, 10.1:1), as in the app. |
| Current item | a 2px (`border-width-2`) line in `color-bg-accent` under the label: orange on Beige and Blue (7.6:1 on the bar), teal on Coperama (4.7:1). |
| Title | `type-heading-sm` at `font-weight-medium` in `navbar-title-color` (cyan, 10.1:1), centred in the bar, not in the space between the groups: the bar is three columns and both side columns get the width of the wider side. One line; a long title truncates with an ellipsis and never overlaps either side. When the bar is too narrow for two equal sides, each side keeps its own width and the title moves towards the shorter side. Spec version 1797418253-d0b9. |
| Actions | FwButton `outline-inverse`, `space-3` padding (as the items), `space-2` apart, before the user. |
| User | FwAvatar `sm`, `space-3` to the name (`type-label-md`, white) and `userDetail` (`type-caption` in `navbar-text-muted`, 7.0:1). With a user menu a filled `caret-down` follows; it turns while the menu is open, and the user gets the cyan hover. |
| User menu | Bootstrap's `.dropdown-menu`, aligned to the end: `color-bg-inverse`, `radius-md`, `shadow-card`, rows in `type-body-md`, white, hover `navbar-bg-hover`. |
| Focus | the focus ring in `color-border-default-focus-on-inverse` (cyan) on the dark fill; the user menu rows have it inside. |
| Narrow bar (under 62rem of its own width) | the items move into a panel under the bar (full width, `color-bg-inverse`, `shadow-tooltip`, rows `size-control-lg` high, the current one with the accent line at the start), opened by the menu button (`list`, `x` while open). The hamburger's label (with `items`) and the user's name go to screen readers only; the avatar stays. Without `items` the menu button keeps "Menu" and its caret, as in the app. |

The bar is the same navy on every wall, so on the blue wall it stands on the page by its shadow only, as in the app.

**Motion:** the colour changes take `motion-duration-fast`; the panel fades and slides in over `motion-duration-md` with `motion-easing-enter`; the user caret turns in `motion-duration-fast`. With reduced motion all of it is instant.

**Forced colours:** the fill and the shadow vanish, so the bar and the panel get a 1px `CanvasText` line under them; the current item's line is `Highlight` and its label is underlined.

## Skeleton

`skeleton`: the bar keeps its height and fill. A `label-md` skeleton bar (5rem) per item (per `items`, or 3), a `heading-sm` bar (10rem) for the title in the middle, and the user as a 32px avatar skeleton and a `label-md` line (as wide as `userName`, else 8rem). The skeleton fills are `navbar-skeleton` and `navbar-skeleton-shine`, the blue wall's, on every theme. The logo stays (inert); the menu button, the actions and the user menu are gone, so there is nothing to click or focus. `aria-busy` on the root. On a narrow bar the item bars fold away like the items. Use it while the user (and so the menu) loads the first time.

## Behaviour and accessibility

- The root is a `<header>`; the menu button and the items sit in a `<nav>` named by `ariaLabel`; the title is the page's `<h1>`, as in the app.
- **Items:** links (`to` through vue-router like FwButton `to`: a plain left click navigates, a modified click or `target` is left to the browser; `href` as is) or buttons. The current one has `aria-current="page"` (`"true"` on a button). Choosing one sets `v-model` and closes the panel.
- **Menu button:** a `<button>` with `aria-expanded` and `aria-controls` (the item list, or `menuControls`), named by its label, which stays visible without `items` and only for screen readers on a narrow bar with `items`.
- **Escape** closes the panel (or the app's menu) and puts focus back on the menu button. A click outside the bar closes the panel.
- **User menu:** Bootstrap's Dropdown plugin (keyboard, Escape, a click outside, `aria-expanded`), created on mount and disposed on unmount. Without the slot the user is plain text, not a button.
- Contrast on `color-bg-inverse`: white 16.1:1, cyan 10.1:1, `navbar-text-muted` 7.0:1, the accent line 7.6:1 (teal 4.7:1), the focus ring 10.1:1; on the hover fill white is 12.9:1.

## Baseline components

FwAvatar (`sm`, and its skeleton), FwIcon, FwSkeleton. Bootstrap's Dropdown for the user menu. The items and the menu button are their own: FwButton has no variant for a nav link with a current-page line and the cyan hover on the dark bar. The actions are the app's FwButtons (`outline-inverse`) in a slot.

## Tokens

- New theme tokens (provisional in the design system, promoted here): `color-bg-inverse` (`blue-900` on every theme), `color-text-default-on-inverse` (`white`), `color-border-default-focus-on-inverse` (`cyan-400`).
- New component tokens: `navbar-height` (56px), `navbar-title-color` (`cyan-400`), `navbar-item-color-hover` (`color-text-default-hover-on-inverse`, the cyan FwButton `outline-inverse` uses), `navbar-bg-hover` (`blue-800`), `navbar-text-muted` (`slate-300`), `navbar-skeleton` (`blue-700`) and `navbar-skeleton-shine` (`blue-600`).
- Existing: `color-icon-default-on-inverse`, `color-bg-accent`, `shadow-tooltip`, `shadow-card`, `space-*`, `radius-md`, `border-width-*`, `size-control-*`, `size-icon-*`, `type-label-md`, `type-heading-sm`, `type-caption`, `type-body-md`, `font-weight-medium`, `focus-ring-*`, `motion-*`.

## Open questions

- **Coperama's navy.** The app draws the Coperama bar in `#294459` (now `blue-700`, 1.5:1 against navy); `color-bg-inverse` keeps the Felixworks navy on Coperama, and its branding comes from the logo and the teal accent line. Does Coperama need its own inverse fill?
- **The narrow breakpoint** is 62rem (992px) of the bar's own width, where the app's `navbar-expand-lg` collapses: a container query, so the bar folds by its own width (in a preview, a split view) and not the window's. Hard-coded until the layout tokens are in. Logo, three items, title, an action and the user need about 60rem; more items need the app to pass fewer or to use the menu button alone. The app hides the menu label under 576px and moves the menu button to a floating round button at the bottom; that floating button is not part of this component.
- **Height:** 56px instead of the app's 54px, to stay on the 4px grid.

## Differences from the spec

The spec is new with this component. Against the old design system's FwNavbar (menu toggle, centred title, one page action):

- The single page action (`actionLabel`, `actionIcon`, `action` event) is gone: the `actions` slot takes the page's FwButtons, as the app's views teleport theirs today.
- The menu toggle emits no `menu-toggle`: it is `v-model:menuOpen` with `aria-expanded` and `aria-controls` (`menuControls`), and Escape closes.
- New: `items` with the current page, the narrow panel, the `logo` slot, the user with a menu, and the skeleton.
- 56px high instead of 54px; the hover is cyan text, and on a page action also a 1px cyan outline, as in the app.
