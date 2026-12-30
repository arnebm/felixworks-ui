# FwSelect

A field that opens a list of options to choose one (Figma: Dropdown, single choice). Optionally you type in the field to filter the list.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwSelect`, version 1796382643-635a.

It replaces the app's single-choice `vue-multiselect` fields (26 of the 30, most of them searchable through its default), `SelectWithSearch` and the 3 native `<select>`s in the invoicing tables. Several choices: FwMultiSelect.

## Use

```vue
<FwSelect v-model="ownership" :label="t('hours.ownership.label')" :placeholder="t('common.select')" :options="[
    { value: 'client', label: t('hours.ownership.client') },
    { value: 'agency', label: t('hours.ownership.agency'), description: t('hours.ownership.agencyHelp') },
]" />
<FwSelect v-model="country" searchable :label="t('fields.country')" :options="countries" :no-results-label="t('common.noResults')" />
<FwSelect v-model="pool" surface="card" clearable :clear-label="t('common.clear')" :label="t('fields.pool')" :options="pools" />
<FwSelect v-model="location" searchable :filter="false" :options="found" :loading="searching" :loading-label="t('common.loading')" @search="findLocations" … />
```

| Prop | | |
| --- | --- | --- |
| `v-model` | string, number or `null` | The chosen `value`; `null` while nothing is chosen. |
| `options` | `{ value, label, description?, disabled? }[]` | `description`: a second line under the label. `disabled`: shown, skipped by the keys, cannot be chosen. |
| `label` | string | The field label above the field. Without one, pass `ariaLabel`. |
| `placeholder` | string | Shown while nothing is chosen ("Selecteer"). Never the only label. |
| `helperText` | string | Under the field. |
| `required` | boolean | An asterisk after the label and `aria-required`. |
| `optionalLabel` | string | "(optioneel)" after the label. |
| `size` | `md` (default), `lg` | 40px or 48px high. |
| `fitOptions` | boolean | The field is as wide as its longest option (or the placeholder), whichever is chosen, so a table row doesn't change width when the choice changes. Each label is laid out invisibly (`aria-hidden`) in the field to measure it. Not with `searchable`. |
| `surface` | `page` (default), `card` | `card`: the field sits on a card, a panel or a table row, so it takes the card field fill. The open list follows the field. |
| `searchable` | boolean | The field is a text input that filters the options while you type. |
| `noResultsLabel` | string | The row shown when the filter finds nothing ("Geen resultaten"). |
| `filter` | boolean | Searchable: filter the options while typing (default). Off when the options come from the server through `search`. |
| `clearable`, `clearLabel` | boolean, string | A clear button once there is a value; `clearLabel` names it ("Wissen"). |
| `loading`, `loadingLabel` | boolean, string | The options are on their way (a search, a fetch): a spinner in place of the caret, and the list shows `loadingLabel`. |
| `error`, `errorText` | boolean, string | Invalid: the danger line, `aria-invalid` and, with `errorText`, the message under the field. `errorText` is optional: leave it out where the problem is explained elsewhere, such as a table row whose message sits above the list or in a toast. Then make sure that message names the field, because the red line alone is a colour-only cue. |
| `disabled` | boolean | Can't be opened. |
| `skeleton` | boolean | See Skeleton. |
| `id`, `ariaLabel` | string | The field's id (the label points at it); the name when there is no visible label. |
| `v-model:open` | boolean | Open or closed; bind it to show the list open in docs and mockups. |

Events: `update:modelValue`, `change` (the user chose, not when the owner sets the value), `search` (searchable: the typed text, for options fetched from the server).

## Look

| Part | How |
| --- | --- |
| Field | `size-control-md` (40px) or `size-control-lg` (48px) high, `space-3` padding inline, `space-2` between value and icons. Fill `color-bg-field` (`color-bg-field-on-card` with `surface="card"`), `radius-md` on the top corners, a 1px (`border-width-1`) bottom line in `color-border-field`. |
| Value | `type-body-md` in `color-text-default`, one line with an ellipsis. 16px, so phones don't zoom in on focus. |
| Placeholder | `type-body-md` in `color-text-muted` (4.5:1, not the app's 2.3:1). |
| Caret | `caret-down` (fill), `size-icon-sm`, `color-icon-default`; it turns half a circle while the list is open. |
| Hover | fill `color-bg-field-hover`, and a 2px (`border-width-2`) line in `color-border-field-focus` grows in from the left. |
| Focus, open | the 2px line in `color-border-field-focus` (navy on Beige and Coperama, cyan on Blue). No focus ring: an underlined field shows its line. |
| Error | the line is 2px `color-border-danger-strong` in every state; under the field a `warning` icon in `color-icon-danger` and `errorText` in `color-text-danger`. |
| Disabled | the field at `opacity-disabled`, cursor `not-allowed`, no hover. The label and the helper stay readable, so you can still tell what it is. |
| Clear button | an `x` icon button (`size-icon-sm`, `color-icon-muted`) before the caret, 24px hit area, focus ring at offset 0. |
| Loading | a 16px spinner in place of the caret. |

**The list** is [FwDropdownList](../FwDropdownList/README.md) in `single` mode, attached under the field: at least as wide as the field and as wide as its widest option (so options never scroll sideways; past the screen width they wrap), the field's fill, `radius-md` on the bottom corners and `shadow-card`. It opens upward when there is no room below and more above; the field then squares off where they meet. The list is `position: fixed` against the field (Floating UI, `src/utils/popup.ts`), so a table or card with `overflow: hidden` around the field never clips it; it follows the field while anything scrolls or resizes.

**Motion:** the line grows from the left and shrinks back to it (`motion-duration-md`, `motion-easing-enter` in, `motion-easing-exit` out), the fill changes in `motion-duration-fast`, the caret turns in `motion-duration-fast`. With reduced motion all of it is instant.

**Forced colours:** the fills and the line vanish there, so the field gets a 1px `CanvasText` border all round (inside its height, nothing moves), hover a `Highlight` border, focus and open a 2px `Highlight` outline. Disabled is `GrayText`.

## The field shell

FwSelect is the first form field, so the parts every field shares are one internal piece, `FwField`, that FwInput, FwMultiSelect and the date and time fields reuse. Not exported on its own.

| Part | How |
| --- | --- |
| Label | `type-body-sm` in `color-text-default`, `space-1` above the field; a `<label>` for the control. Required: an asterisk in `color-text-accent`, hidden from screen readers (the control says `aria-required`). Optional: `optionalLabel` in `color-text-muted`. Same as the FwCheckboxGroup legend. |
| Helper text | `type-body-sm` in `color-text-muted`, `space-1` under the field. |
| Error text | `type-body-sm` in `color-text-danger` with a `warning` icon in `color-icon-danger`, `space-1` under the field (and under the helper text). |
| Description | the control's `aria-describedby` points at the helper and the error text. |
| Skeleton | below. |

The field's look (fill, lines, sizes, card surface, hover, focus, error, disabled, icons and buttons in the field, the pill for FwInput's `round`) is shared too: the `.fw-field-control*` classes in `FwField/_field-control.scss`, emitted once by FwField. FwSelect, FwInput and the fields after them put these classes on their own markup:

| Class | On | |
| --- | --- | --- |
| `fw-field-control` | the box | Fill, 1px line, the 2px line on hover and focus, `space-3` padding at the end, `space-2` gap. |
| `fw-field-control-input` | the native `<input>`, `<textarea>` or `<button>` | Fills the box: `type-body-md`, `space-3` padding at the start, muted placeholder. |
| `fw-field-control-lead` | an icon or unit before the input | Takes the start padding from the input. |
| `fw-field-control-icon` | a decorative FwIcon | `color-icon-default`. |
| `fw-field-control-button` | a small icon button (clear, show password) | 24px, `color-icon-muted`, focus ring at offset 0. |
| `fw-field-control-skeleton` | the FwSkeleton rect for the box | Square bottom corners. |
| `fw-field-control-lg`, `-card`, `-invalid` | the box or any ancestor | 48px, the card fill, the danger line. They only set `--fw-field-control-*` variables, so a list next to the box can use `var(--fw-field-control-fill)`. |
| `fw-field-control-disabled`, `-active`, `-square`, `-round` | the box | Faded and no hover; the 2px line stays (an open list); no top radius (a list above); the pill. |

## Skeleton

`skeleton`: a `body-sm` line for the label (as wide as the label, else 8rem), a skeleton rect for the field in its height (40 or 48px) with `radius-md` on the top corners, and a `body-sm` line at 60% when there is helper text. Same height as the field, `aria-busy` on the root, nothing to click or focus. Use it while the value or the options load the first time; `loading` is for options that load while the field is in use.

## Behaviour and accessibility

The [select-only combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/) pattern: focus stays on the field, the active option is `aria-activedescendant`.

- **Field:** a `<button role="combobox">` with `aria-haspopup="listbox"`, `aria-expanded` and `aria-controls`, named by the label (`aria-labelledby`; a click on the label focuses it, without opening). `searchable` makes it an `<input role="combobox" aria-autocomplete="list">` with a `<label for>`.
- **Closed:** Down, Up, Enter and Space open the list on the chosen option, else the first; Home and End open it on the first and the last. Typing letters on a plain field opens it on the first option that starts with them (typed again, the next one).
- **Open:** Up and Down move over the enabled options, Home and End go to the first and last, Page Up and Down move 10. Enter (and Space on a plain field) chooses and closes. Escape closes without a change. Tab closes and moves on. A click outside closes.
- **Searchable:** typing filters the options (contains, ignoring case and accents) and opens the list with the first match active; Enter chooses it. Escape, Tab or a click outside closes and puts back the chosen label. With no matches the list shows `noResultsLabel`. For options from the server, listen to `search`, set `loading` and turn `filter` off, so the field shows what it is given.
- **Clear:** the clear button sets `null`, says so with `clearLabel`, and puts focus back on the field.
- **Disabled** options: `aria-disabled`, skipped by the keys.
- Contrast: the value and the placeholder 4.5:1 on both fills. **Open:** the underline `color-border-field` is 2.2:1 on white, under the 3:1 for a field boundary; the field is the first place it shows, so this is the moment to pick `grey-600` (4.7:1) or keep it.

## Baseline components

FwField (internal), [FwDropdownList](../FwDropdownList/README.md) (`single`), FwIcon, FwSkeleton. The field is not FwButton: it is a combobox with the field's line, fill and states.
