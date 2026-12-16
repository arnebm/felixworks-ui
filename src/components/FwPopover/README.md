# FwPopover

A card-coloured panel that floats next to the element that opened it: a short menu of actions, a small form (a title, a few fields, then Annuleren and Toepassen), or read-only extra information on hover. It is not a modal: no close button, no backdrop, and the page behind it stays usable.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwPopover`, version 1796389927-1c91; the form layout from version 1796739021-8603 (FW-870); `shadow-floating` from version 1796906588-a34c.

It replaces the app's 191 `vue3-popper` `<Popper>` uses in 75 files (186 open on hover, 128 with an arrow, 96 with rich `#content`: lists of names, rate breakdowns), the wrapper `Tooltip.vue` where it shows more than a sentence, and the Bootstrap action dropdowns (`dropdown-menu` with `dropdown-item` rows) that hold actions rather than a value to choose. A value to choose is FwSelect; one short sentence on hover is FwTooltip. A short form or confirmation that acts on what the trigger belongs to (the selection, a row) is the form layout below; a longer form (more than three fields), an explanation longer than a sentence, or a step that must not be dismissed by a click elsewhere is FwModal.

## Use

```vue
<!-- A menu: the Acties button of FwActionBar -->
<FwPopover v-model:open="open" :aria-label="t('actions.title')" :items="items" placement="top-end" @select="onAction">
    <template #trigger><FwButton variant="secondary" icon-right="caret-up" :label="t('actions.title')" /></template>
</FwPopover>

<!-- Free content: anything else; `close` closes the panel and gives the focus back to the trigger -->
<FwPopover v-model:open="noteOpen" :aria-label="t('note.title')">
    <template #trigger><FwButton variant="tertiary" icon-left="note-pencil" :label="t('note.title')" /></template>
    <template #default="{ close }">
        <p>{{ note }}</p>
        <FwButton size="sm" :label="t('actions.close')" @click="close" />
    </template>
</FwPopover>

<!-- Form layout: a title, a description, fields, then Annuleren and Toepassen. Enter in a field submits. -->
<FwPopover v-model:open="timeOpen" :title="t('actions.setStart')" :description="t('selection.count', selected.length)" placement="top-end" @submit="applyStart">
    <template #trigger><FwButton variant="tertiary" :label="t('actions.setStart')" /></template>
    <FwTimePicker v-model="start" :label="t('fields.start')" surface="card" … />
    <template #actions="{ close }">
        <FwButton variant="accent" :label="t('actions.cancel')" @click="close" />
        <FwButton type="submit" :label="t('actions.apply')" />
    </template>
</FwPopover>

<!-- Form layout as a confirmation: no fields -->
<FwPopover v-model:open="illOpen" :title="t('presence.setIll')" :description="t('presence.setIllHelp', selected.length)" @submit="setIll">
    <template #trigger><FwButton variant="tertiary" :label="t('presence.ill')" /></template>
    <template #actions="{ close }">
        <FwButton variant="accent" :label="t('actions.cancel')" @click="close" />
        <FwButton type="submit" :label="t('presence.setIllConfirm')" />
    </template>
</FwPopover>

<!-- Hover: read-only extra information, with an arrow -->
<FwPopover trigger="hover" placement="top" arrow>
    <template #trigger><FwButton variant="text" :label="t('event.placed', placed.length)" /></template>
    <ul><li v-for="p in placed" :key="p.id">{{ p.name }}</li></ul>
</FwPopover>
```

| Prop | | |
| --- | --- | --- |
| `v-model:open` | boolean | Open or closed. Bind it to show the panel open in docs and mockups. |
| `trigger` | `click` (default), `hover` | `click`: the trigger opens and closes it, for menus and small forms. `hover`: pointer hover and keyboard focus show it, for read-only information. |
| `items` | `{ key, label, icon?, iconWeight?, description?, heading?, separator?, disabled?, danger? }[]` | Menu rows (`click` only). Leave it out and use the default slot for free content. |
| `placement` | `bottom-start` (default) | `top`, `bottom`, `left` or `right`, with `-start`, `-end` or nothing (centred). Flips to the other side when there is no room and slides along the screen edge. FwActionBar uses `top-end`. |
| `arrow` | boolean | An arrow on the panel edge, pointing at the middle of the trigger. Off by default: menus and forms sit flush with their button; hover information mostly has one. |
| `ariaLabel` | string | The panel's name (translated), e.g. "Acties". Required for `click` without a `title`. Not used for `hover`. |
| `title` | string | Turns on the form layout (`click` only, not with `items`): the visible title of the panel, which also names it. E.g. "Starttijd instellen". |
| `description` | string | Form layout: one muted line under the title, e.g. who it applies to ("3 medewerkers geselecteerd") or what a confirmation changes. |
| `closeOnSelect` | boolean, default `true` | Close after a menu row was chosen, and give the focus back to the trigger. |
| `inline` | boolean | The panel in place and open, without trigger, positioning, focus moves or outside-click closing: for docs, previews and design canvases. The trigger slot isn't rendered. |
| `disabled` | boolean | Never opens; an open panel closes. The trigger stays as it is (disable the button itself if it can't be used). |

Menu rows: `key` (emitted with `select`), `label`, `icon` (Phosphor, 24px) with `iconWeight`, `description` (a muted second line), `heading` (a group caption above the row: a heading starts a new group, with a divider above it except at the top), `separator` (a divider above the row without a caption), `disabled` (dimmed, still reachable with the arrow keys, does nothing) and `danger` (a destructive action: label and icon in the danger colour, a red tint on hover).

Slots: `trigger` (scope `open`), the element that opens the panel, usually an FwButton; it must contain a focusable element. The default slot (scope `close`): free content in place of `items`; with `title`, the form's fields (none for a confirmation). `actions` (scope `close`, form layout): the buttons at the bottom, Annuleren first (`accent`, calls `close`), then the one primary action as `type="submit"`.

Events: `update:open`, `select` (the chosen row's `key`; never for a disabled row), `submit` (form layout: the primary action or Enter in a field; the panel stays open, so the app closes it with `v-model:open` once the change is saved, or keeps it open to show a field error).

## Look

| Part | How |
| --- | --- |
| Panel | `color-bg-card` (white on Beige and Coperama, deep blue on Blue), `color-text-default`, `radius-md`, `shadow-floating` (15% black on all four sides, so it stands clearly on top of the page; the same as FwActionBar, which it often opens from). No border. On a card it is the card's colour too: the shadow lifts it. |
| Padding | `space-4` around free content and hover content, `space-2` around menu rows. |
| Width | Grows with its content up to `popover-max-width` (420px, never wider than the screen minus `space-2` each side). A menu is at least `popover-min-width` (240px). |
| Height | At most the screen height minus `space-4` each side; the content scrolls inside, the panel and its arrow stay put. |
| Distance | `space-2` from the trigger; with an arrow, `space-2` plus the arrow. |
| Arrow | `popover-arrow-width` (16px) by `popover-arrow-height` (8px), in the panel colour, at the middle of the trigger, kept `radius-md` away from the panel's corners. |
| Text | `type-body-md`. |
| Menu row | At least `size-control-md` (40px) high, `space-2` `space-3` padding, `space-3` between icon and label, `radius-sm`. Label `type-body-md` in `color-text-default`, icon 24px in `color-icon-default`, description `type-body-sm` in `color-text-muted`. |
| Row hover | `color-bg-default-hover`. |
| Row focus | The focus ring inside the row (offset minus its width), so the scrolling content never clips it. |
| Heading | `type-label-sm` in `color-text-muted`, `space-2` above, `space-1` below, `space-3` inline (lines up with the labels). |
| Divider | `border-width-1` in `color-border-default`, `space-1` above and below. |
| Danger row | Label and icon both in `color-icon-danger` (red-500, the lighter red), at rest and on hover. Hover fill `color-bg-danger-subtle` (red-100 on Beige and Coperama, red-900 on Blue) instead of the grey. |
| Disabled row | `opacity-disabled`, cursor `not-allowed`, no hover fill. |
| Form layout | `popover-form-width` (380px) wide, never wider than the screen minus `space-2` each side. Padding `space-6`. Three parts, `space-4` apart: the header, the fields (`space-4` between fields), the actions. |
| Form header | Title `type-label-md` in `color-text-default`; description `type-body-sm` in `color-text-muted`, `space-1` under the title. |
| Form actions | Right-aligned (they wrap on a narrow screen), `space-2` apart, Annuleren (`accent`) before the primary action. |

**Fields inside free content** sit on the card colour, so give them `surface="card"` (FwSelect and the fields that follow it).

## Motion

The panel fades in over `motion-duration-fast` with `motion-easing-enter`; it closes at once. A row's hover fill changes in `motion-duration-fast`, `motion-easing-standard`. With reduced motion there is none.

## Forced colours

The shadow and the fills vanish there, so the panel gets a 1px (`border-width-1`) `CanvasText` border and no arrow (a triangle drawn with borders would turn into a box). A hovered row is `Highlight` with `HighlightText`, a disabled row `GrayText`. The focus ring is `Highlight` (the focus-ring mixin).

## Skeleton

None: FwPopover never waits for data. The trigger and the content are the app's own. Content that loads after the panel opens puts its own FwSkeleton shapes in the default slot.

## Behaviour and accessibility

**Click** (menus and forms), the [menu button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) and the non-modal [disclosure dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) patterns:

- The first focusable element in the trigger slot gets `aria-haspopup` (`menu`, or `dialog` for free content), `aria-expanded` and, while open, `aria-controls`.
- A click on the trigger toggles the panel. A click on a disabled button inside it does nothing.
- **Opening** moves the focus into the panel: the first enabled row (menu), else the first field or button (or an `autofocus` element), else the panel.
- **Menu:** `role="menu"` named by `ariaLabel`, rows are `menuitem` buttons outside the Tab order. Up and Down move over the rows (wrapping), Home and End go to the first and the last. Enter and Space choose. A heading's group is `role="group"` named by the heading. Disabled rows have `aria-disabled` and are still reached by the keys, so you can read why they are there.
- **Free content:** `role="dialog"` named by `ariaLabel`; Tab moves through its fields in the normal order.
- **Form layout:** `role="dialog"` with `aria-labelledby` on the title and `aria-describedby` on the description. The fields and the actions sit in one `<form novalidate>`, so Enter in a field submits it, as the submit button does: FwPopover stops the page reload and emits `submit`. Opening focuses the first field; a confirmation (no fields) focuses its first button, so put Annuleren first: the safe choice. A field error shows on the field itself (`error`, `errorText`) and the panel stays open.
- **Dismissing a form** (Esc, a click outside, Tab out) is Annuleren: nothing is submitted. The field values are the app's, so reset them when the panel opens. That is why the form layout is only for a few fields; anything that would hurt to lose goes in FwModal.
- **Closing:** Esc (the focus goes back to the trigger; Esc stops at the panel, so a modal around it stays open), a click or tap outside, Tab out of the panel, choosing a row (`closeOnSelect`), or `close` from the default or `actions` slot.

**Hover** (read-only information), the [tooltip](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) pattern with richer content:

- The panel is `role="tooltip"` and stays in the DOM while closed; the trigger's focusable element gets `aria-describedby` pointing at it, so screen readers read the content with the trigger.
- Pointer hover and keyboard focus open it at once; leaving closes it `motion-duration-fast` later, so the pointer can cross onto the panel and stay there (WCAG 1.4.13: hoverable). Esc closes it without moving the focus (dismissible). It stays open while the pointer or the focus is on it (persistent).
- Touch has no hover: a tap on the trigger toggles it; a tap elsewhere closes it.
- No links, buttons or fields inside a hover panel: nobody can reach them with the keyboard. Use `click` for anything to act on.
- The trigger must be focusable. The app's hover text (a count of names, a status) becomes a `text` FwButton; it warns in development otherwise.

**Position.** [Floating UI](https://floating-ui.com) (`@floating-ui/dom`, the same placement as the field popups in `src/utils/popup.ts`) places the panel. It is `position: fixed` against the trigger's rectangle, so a table, card or scroll container with `overflow: hidden` around the trigger never clips it. It is not moved to `<body>`: it stays inside its wall, so `data-theme` and `surface` still apply. It takes the preferred side, flips to the other side when that side has no room and the other has more, slides along the screen edge (`space-2` from it), and follows the trigger while anything scrolls or resizes. Floating UI accounts for where "fixed" starts, so a transformed ancestor (FwActionBar centres itself with `translate`) doesn't shift it. The layer is Bootstrap's popover z-index (1070): above a modal (1055) and the dropdowns (1000), under a tooltip (1080), until the layout family brings z-index tokens.

**Bootstrap.** The panel is Bootstrap's `.popover` (its layer and its arrow), restyled through the `--bs-popover-*` variables. Its JavaScript is not used: the Popover plugin builds its panel from a title and content string in its own template, appended to `<body>` outside the Vue app (so slot content, events and the wall's theme are lost), describes its trigger like a tooltip, and has no focus handling or menu keys; the Dropdown plugin wants `data-bs-toggle` on the trigger itself with the menu next to it, which a slot trigger can't promise. FwPopover owns the behaviour; Floating UI, bundled into the build, does the positioning, so it needs no Popper at runtime and works in the design system's bundle.

**Contrast:** text 4.5:1 or more on the panel in every theme. The danger label uses `color-icon-danger` (red-500) by design choice: 3.51:1 on the white card and 2.76:1 on the hover tint, under AA for text; the icon and the word itself carry the meaning too.

## Baseline components

FwIcon (row icons). Triggers are usually FwButton (`secondary` with a caret for menus, `text` for hover information). The rows are not FwButton: they are `menuitem`s with a row's hover, not a button's.

## Tokens

`color-bg-card`, `color-text-default`, `color-text-muted`, `color-icon-danger`, `color-icon-default`, `color-bg-default-hover`, `color-bg-danger-subtle`, `color-border-default`, `shadow-floating`, `radius-md`, `radius-sm`, `space-1`, `space-2`, `space-3`, `space-4`, `size-control-md`, `border-width-1`, `type-body-md`, `type-body-sm`, `type-label-sm`, `type-label-md`, `space-6`, `opacity-disabled`, `motion-duration-fast`, `motion-easing-enter`, `motion-easing-standard`, `focus-ring-width`.

New component tokens: `popover-min-width` (240px), `popover-max-width` (420px), `popover-arrow-width` (16px), `popover-arrow-height` (8px), `popover-form-width` (380px, the form layout).

## Differences from the spec

None from the new spec. From the old design system's FwPopover (the design input):

- **`trigger="hover"` and `arrow`** are new: the app's 186 hover `vue3-popper` uses with rich content need them. Hover panels are `role="tooltip"`, read-only.
- **Placements:** all twelve (`top`, `bottom`, `left`, `right`, each with `-start`, `-end` or centred) instead of four.
- **No `width` prop:** a menu is at least `popover-min-width` (240px) and every panel at most `popover-max-width` (420px), as tokens. Free content takes the width of what you put in it.
- **Row `caption` is `description`,** the name FwDropdownList and FwCheckboxGroup use for the same muted second line.
- **Danger rows** are in the danger colour at rest (label and icon in the same lighter red, red-500), and hover with a solid red tint (`color-bg-danger-subtle`), not a transparent overlay: the cue doesn't depend on hovering.
- **Headings** name a `role="group"` around their rows, so a screen reader hears the group; the old one put a `presentation` caption in the menu.
- **No `close` event:** `update:open` says it.
- **Layer:** Bootstrap's popover z-index (1070, above a modal at 1055 and under a tooltip at 1080) instead of a hard-coded 1060.
