# FwDropdownList

The list of options under a field: one set of rows for every option list in the product (Figma: Dropdown List).

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwDropdownList`, version 1796381086-a802.

## Use

FwSelect renders it; an app rarely uses it on its own.

```vue
<FwDropdownList single :options="options" :model-value="[chosen]" :active-index="active"
    list-id="country-list" id-prefix="country" :aria-label="t('fields.country')"
    @choose="choose" @hover="active = $event" />
```

| Prop | | |
| --- | --- | --- |
| `single` | boolean | One choice: plain rows, the chosen one with a check. |
| `options` | `{ value, label, description?, disabled? }[]` | |
| `modelValue` | array of values | The chosen values (one in `single`). |
| `activeIndex` | number | The keyboard-active row, driven by the field that has the focus. |
| `listId`, `idPrefix` | string | The listbox id (for `aria-controls`) and the option ids `{idPrefix}-opt-{index}` (for `aria-activedescendant`). |
| `noResultsLabel` | string | The row when `options` is empty. |
| `loading`, `loadingLabel` | boolean, string | A row with a spinner and the label instead of the options. |
| `ariaLabel`, `ariaLabelledby` | string | The listbox name. |

Events: `choose` (value, on click), `hover` (index, when the pointer enters an enabled row).

## Look

| Part | How |
| --- | --- |
| Panel | the fill of its field (`color-bg-field`, or `color-bg-field-on-card` on a card, through `--fw-dropdown-list-bg`), `radius-md` on the corners away from the field, `shadow-card`, `space-2` padding at the far end. At most `dropdown-list-max-height` (20rem, eight rows), then it scrolls. |
| Row | at least `size-control-md` (40px), `space-3` inline and `space-2-5` block padding, `type-body-md` in `color-text-default`. |
| Description | a second line in `type-body-sm`, `color-text-muted`. |
| Hover, active | the row's fill turns `color-bg-field-hover`. |
| Chosen | `type-label-md` (medium) and a `check` icon (`size-icon-sm`, `color-icon-default`) at the end, so the choice never depends on colour alone. |
| Disabled | `opacity-disabled`, no hover. |
| No results, loading | one row in `color-text-muted`, not an option; loading with a 16px spinner before the label. |

**Motion:** the panel fades in (`motion-duration-fast`, `motion-easing-enter`), none with reduced motion. The active row scrolls into view.

**Forced colours:** a 1px `CanvasText` border around the panel; the active row is `Highlight` with `HighlightText`.

## Skeleton

None: it only shows while its field is open, and the field has the skeleton.

## Behaviour and accessibility

- `role="listbox"` with `role="option"` rows, `aria-selected` on the chosen one, `aria-disabled` on disabled ones. The field owns the focus and the keys; the list never takes focus, so a mouse press on it doesn't blur the field.
- The no-results and loading rows are not options: a `role="status"` line, so a screen reader hears it.

## Baseline components

FwIcon. Its own rows.

## Tokens

New component token `dropdown-list.max-height`: 20rem.
