# FwMenu

The main menu that the navbar's menu button opens: a dark panel with an accent cap, up to four large shortcut tiles, groups of links in two columns and the language choice. One component for every role: the app passes the client, agency, backoffice or location manager menu as `tiles` and `groups`. A Bootstrap modal under the navbar; a bottom sheet on a phone.

> **Design only, for now.** FwMenu is used in designs and in the design system, to show how the menu that opens from the navbar should look and behave. Felixworks-Frontend keeps `MenuModal.vue` for now: don't switch the app to FwMenu or rebuild it one to one from a design. Build that part with the app's own version and the content inside it (fields, buttons, texts) with the library components the design uses. FwMenu may be merged, released and synced like any other component; that doesn't change this. See "Design-only components" in the [design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) README.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwMenu`, version 1796635366-6d38 (itself the old design system's FwMenu brought to this system's rules).

## Use

```vue
<FwNavbar v-model:menu-open="menuOpen" menu-controls="main-menu" :menu-label="t('menu.menu')" :title="pageTitle" />

<FwMenu id="main-menu" v-model:open="menuOpen" v-model:language="locale"
    :title="t('menu.menu')" :close-label="t('closeMenu')"
    :tiles="[
        { key: 'planning', label: t('menu.planning'), icon: 'calendar-blank', to: '/client/planning' },
        { key: 'connect', label: t('menu.felixConnect'), icon: 'handshake', to: '/felix-connect/vacancies',
          badge: newApplicants, badgeLabel: t('menu.newApplicants', newApplicants) },
    ]"
    :groups="[
        { title: t('menu.manage'), column: 'start', items: manage },
        { title: t('menu.pages'), column: 'end', items: pages },
        { title: t('menu.language'), column: 'start', languages: true },
        { title: t('menu.myFelix'), column: 'end', items: settings },
    ]"
    :languages="[{ value: 'nl', label: 'Nederlands' }, { value: 'en', label: 'English' }]"
    @select="onSelect" />
```

- The menu per role stays in the app; FwMenu draws whatever tiles and groups it gets. It has no `role` prop.
- **Items** (`FwMenuItem`): `to` is a vue-router link, `href` a plain link (such as `/logout`); with neither the item is a button that only emits `select`. Every choice emits `select` and closes the menu.
- **Count dot:** `badge` is a number or a short mark (`!`), hidden when empty or 0; `'loading'` shows a skeleton dot while the count loads. Pass `badgeLabel` ("4 nieuwe sollicitanten") so screen readers hear what it counts.
- **Groups** fill a two-column grid row by row: each group takes the next cell, `column: 'start' | 'end'` picks the cell, and when that cell of the row is taken the group starts a new row. `languages: true` makes a group the language choice.
- **`inline`**: the panel in place, open, without Bootstrap, backdrop or focus trap. For docs, previews and Claude designs, not for the app.
- Attributes (such as the `id` FwNavbar's `menu-controls` points at) go on the modal root.

## Look

The panel is dark on every wall, like the navbar, so it uses the `on-inverse` tokens; only the accent (cap, count dot, chosen language) follows the theme. Tiles get the `menu-tile-bg-hover` fill and `menu-tile-border-hover` border on hover, `menu-tile-bg-pressed` when pressed; links turn `menu-item-color-hover` (cyan). Focus is the cyan `color-border-default-focus-on-inverse` ring. Disabled items are at `opacity-disabled`.

Under 576px the panel is a sheet from 25% of the screen to the bottom, the tiles go two per row and the groups stack in their order.

With motion the panel moves in over `motion-duration-md` (down from above, up on a phone) and the colours change over `motion-duration-fast`; without motion it is instant. In forced-colors mode the panel, the tiles and the count dot get a `CanvasText` border.

## Accessibility

- Bootstrap's modal: `role="dialog"` and `aria-modal`, named by the title; focus is trapped, the page doesn't scroll, Escape and the backdrop close it.
- On open, focus goes to the first tile; on close, back to the element that opened it (the navbar's menu button).
- The tiles and groups are a `<nav>` named by the title; each group is a list named by its `<h3>`.
- The count dot is read as its `badgeLabel` (the dot itself is hidden); a loading dot is hidden.
- The languages are FwRadios in a `role="radiogroup"` named by the group title: arrow keys move between them.
- Tiles are 88px high, links at least 24px high with 12px between them.
- Contrast: white on navy 16.1:1, cyan 10.1:1, the count dot's navy number on the accent 4.7:1 or more.

## Skeleton

None: the menu is built from what the app already knows (the role and the routes), so it never waits for data, and there is no `skeleton` prop. The one thing that loads is a count: `badge: 'loading'` shows a 16px FwSkeleton dot in the panel's own skeleton colours (`menu-skeleton`, `menu-skeleton-shine`). See the Loading count story.

## Tokens

New: `menu-width`, `menu-cap-size`, `menu-tile-height`, `menu-link-icon-size`, `menu-line`, `menu-tile-bg-hover`, `menu-tile-bg-pressed`, `menu-tile-border-hover`, `menu-item-color-hover`, `menu-skeleton`, `menu-skeleton-shine`, and the semantic `color-border-default-focus-on-inverse` (provisional until now; #34 and #41 promote it with the same value).

## Differences from the spec

- **Bootstrap Modal directly:** FwModal is not in the library yet, so FwMenu creates Bootstrap's `Modal` itself, as FwModal does (teleported to the body, taking the theme of the place it is used, disposed on unmount). It can move onto FwModal later.
- **Links:** `to` renders an `<a>` with the route's `href` and navigates through vue-router on click (`useRouterLink`), instead of a `RouterLink`, so the library has no router import.
- **No skeleton prop**, as the spec says.
