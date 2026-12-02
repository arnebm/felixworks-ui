# FwDropdown

A single-choice dropdown: an underlined field that opens an attached list of options.

Built from spec: [Felixworks Sync PoC](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwDropdown`, version 1796200142-f694 (2026-12-02).

## When to use

- Choosing one value from a short or medium list (up to a few dozen), such as an ownership setting, a location or a status.
- For several values use a multi-select; for two or three options that should stay visible use radio buttons or a segmented control.

## Use

```vue
<FwDropdown
    v-model="ownership"
    :options="[
        { value: 'client', label: t('hours.ownership.client') },
        { value: 'agency', label: t('hours.ownership.agency') },
    ]"
    :aria-label="t('hours.ownership.label')"
    :placeholder="t('common.select')"
/>
```

- `options`: `FwDropdownOption[]` with a unique `value`, translated `label`, optional `description` (a second line) and `disabled`.
- `v-model`: the chosen `value`, or `null`.
- `placeholder` and `aria-label`, translated. Leave `aria-label` out when a `<label for="id">` names the field.
- `surface="card"` when the field sits on a white card.
- `v-model:open` controls the list, e.g. to show it open in docs and mockups.
- The field fills its container's width.
- The wall: inside `data-theme="light"` (Beige wall, the default) or `data-theme="dark"` (Blue wall).

## Looks

- Field: `dropdown-height` high, `space-3` side padding, `text-type-body-sm` value, filled caret-down that turns to caret-up while open. Top corners `radius-md`, 1px bottom line in `color-border-field`; the placeholder in `color-text-placeholder`.
- Hover fills the field with `color-bg-field-hover` and grows a 2px `color-border-focus` line from the left; focus and open show the same line. Dark blue on the Beige wall, cyan on the Blue wall.
- List: attached under the field with a square top, `radius-md` bottom corners, `shadow-overlay`, `space-3` bottom padding; it scrolls beyond `dropdown-menu-max-height`. Rows are `dropdown-height` with `space-2-5` × `space-3` padding in `text-type-body-md`. The hovered or keyboard-active row takes `color-bg-field-hover`.
- The chosen row is `text-type-label-md` with a check icon, so the choice never depends on colour. A `description` is a second `text-type-body-sm` line in `color-text-secondary`.
- `disabled` (field or option) uses `opacity-disabled`.
- On a white card (`surface="card"`) the field and its list take `color-bg-field-on-card`, `color-bg-field-hover-on-card` and the lighter `color-border-field-on-card` line.

## Keyboard

- Arrow keys open the list and move through the enabled options, wrapping around; Home and End jump to the first and last. Enter or Space chooses; Escape and Tab close; a click or tap outside closes.
- Focus stays on the field: it is a `combobox` with `aria-activedescendant`, the list a `listbox` of `option`s with `aria-selected`.

## Differences from the spec

- Class names follow this repo's convention (`.fw-dropdown-control`, `.fw-dropdown-on-card`) instead of the spec's BEM names (`.fw-dropdown__control`, `.is-card`).
- Icons are Phosphor `caret-down`, `caret-up` (fill) and `check` (regular) through `FwIcon`, not inline SVGs.
- Home and End keys, and scrolling the active option into view in a long list, are added for keyboard users.
- Clicks outside are caught on `pointerdown` (also touch), and the listener is only attached while the list is open.
- Without an `aria-label`, the list is labelled by the field (`aria-labelledby`).
- Transitions run only with `prefers-reduced-motion: no-preference`. In forced-colours mode the list gets a border and the active option an outline.
- `color-text-placeholder` is 2.3:1 on white on the Beige wall, below 4.5:1. Kept as in the spec (and the product); the placeholder is never essential text.
