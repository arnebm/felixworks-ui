# FwDropdownList

The list of options under a field: one set of rows for every option list in the product (Figma: Dropdown List).

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwDropdownList`, version 1796382643-635a; `multiple` mode and groups from version 1796384176-47b1.

## Use

FwSelect (`single`) and FwMultiSelect (`multiple`) render it; an app rarely uses it on its own.

```vue
<FwDropdownList single :options="options" :model-value="[chosen]" :active-index="active"
    list-id="country-list" id-prefix="country" :aria-label="t('fields.country')"
    @choose="choose" @hover="active = $event" />
```

| Prop | | |
| --- | --- | --- |
| `single` | boolean | One choice (default): plain rows, the chosen one with a check. Off: `multiple` mode, rows with a checkbox. |
| `options` | `{ value, label, description?, disabled?, group? }[]` | `group`: the heading the option sits under (both modes). Options of one group must follow each other. |
| `modelValue` | array of values | The chosen values (one in `single`). |
| `activeIndex` | number | The keyboard-active row, driven by the field that has the focus. |
| `listId`, `idPrefix` | string | The listbox id (for `aria-controls`) and the option ids `{idPrefix}-opt-{index}` (for `aria-activedescendant`). |
| `noResultsLabel` | string | The row when `options` is empty. |
| `loading`, `loadingLabel` | boolean, string | A row with a spinner and the label instead of the options. |
| `ariaLabel`, `ariaLabelledby` | string | The listbox name. |
| `preview` | `'select' \| 'deselect'` | Multiple: the select all hover preview, shown on every enabled row it would change. |
| `tabbable` | boolean | Multiple without search: the listbox is a Tab stop and takes the focus itself, with `aria-activedescendant`. |

Slot `header`: rows that stay at the top while the options scroll (FwMultiSelect's search row and select all); a press on a text field there is not cancelled, so it takes the focus. Any other press in the list or header is, so the field keeps the focus and the popup stays open.

Events: `choose` (value, on click; in multiple mode the field toggles it), `hover` (index, when the pointer enters an enabled row). Exposed: `focus()` focuses the listbox (with `tabbable`).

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

## Multiple mode

`single` off, for FwMultiSelect.

| Part | How |
| --- | --- |
| Row | the same row, with the FwCheckbox box at the start: 20px, a 2px ring in `color-border-field-strong`, `radius-sm`; chosen, fill `color-bg-accent-selected` with a bold `check` in `color-icon-default-selected`. `space-2` between box and label. The label stays `type-body-md`: the box shows the choice, no check at the end. |
| Hover, active | the row fill `color-bg-field-hover`, the ring `color-border-field-strong-hover`. |
| Preview | while the pointer is on select all, every row it would change shows the FwCheckbox preview: an outlined box in the checked colour, with the check when it will be ticked, empty on a faint wash of the checked colour when it will be cleared. |
| Disabled | `opacity-disabled` on the whole row, its box keeps its state. |
| Tabbable | the listbox takes the focus: a 2px `color-border-default-focus` ring inside the scrolling area. |

`aria-multiselectable="true"` on the listbox, `aria-selected` on every option. The box is drawn and `aria-hidden`; there is no `<input>` inside an option.

**Forced colours:** the box is drawn with system colours: a `CanvasText` ring, `Highlight` when ticked, inverted on the active row.

## Groups

Options with a `group` sit under a heading, in both modes.

| Part | How |
| --- | --- |
| Heading | `type-label-sm` in `color-text-muted`, `space-2` × `space-3` padding, on the panel fill. Sticky at the top of the list (under the `header` rows) while its group scrolls by. |
| Between groups | `space-1` more above every heading after the first. |

Each group is a `role="group"` around its options, named by its heading (`aria-labelledby`). Option ids stay `{idPrefix}-opt-{index}` over the whole list, so `aria-activedescendant` and the keys work across groups.

The panel itself doesn't scroll: the `header` slot stays on top and the options scroll in the area under it.

## Skeleton

None: it only shows while its field is open, and the field has the skeleton.

## Behaviour and accessibility

- `role="listbox"` with `role="option"` rows, `aria-selected` on the chosen one, `aria-disabled` on disabled ones. The field owns the focus and the keys; the list never takes focus (except with `tabbable`), so a mouse press on it doesn't blur the field.
- The no-results and loading rows are not options: a `role="status"` line, so a screen reader hears it.

## Baseline components

FwIcon. Its own rows.

## Tokens

New component token `dropdown-list.max-height`: 20rem.
