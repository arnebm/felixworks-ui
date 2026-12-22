# FwMultiSelect

A field that opens a list of checkbox options to choose several (Figma: Dropdown, multiple choice). Optionally with a search row, groups and select all.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwMultiSelect`, version 1796384176-47b1.

It replaces the app's multiple `vue-multiselect` fields (the tags modal, profile, felixConnect tags and requirements, backoffice agencies) and `MultiselectWithSearch`, the filter dropdown with groups, search and select all. One choice: FwSelect. A few options that are always visible: FwCheckboxGroup.

## Use

```vue
<FwMultiSelect v-model="functions" :label="t('filters.functions')" :placeholder="t('common.select')"
    :options="functions" :count-label="n => t('common.nSelected', { n })" :all-label="t('filters.allFunctions')" />
<FwMultiSelect v-model="locations" searchable :search-label="t('common.search')" :no-results-label="t('common.noResults')"
    :select-all-label="t('common.selectAll')" :options="[
        { value: 1, label: 'Ahoy', group: 'Rotterdam' },
        { value: 2, label: 'Feyenoord', group: 'Rotterdam' },
        { value: 3, label: 'RAI', group: 'Amsterdam' },
    ]" … />
<FwMultiSelect v-model="tags" chips :remove-label="label => t('common.remove', { label })" … />
```

| Prop | | |
| --- | --- | --- |
| `v-model` | array of values | The chosen `value`s, in the order they were chosen. `[]` while nothing is chosen. A chosen value keeps its label when server results replace the options. |
| `options` | `{ value, label, description?, disabled?, group? }[]` | `group`: the heading the option sits under. Options of one group must follow each other. |
| `label`, `placeholder`, `helperText`, `required`, `optionalLabel` | | As FwSelect (the shared field shell). |
| `countLabel` | `(count) => string` | The closed field when the chosen labels don't fit ("3 geselecteerd"), and what the live region says after a change. |
| `allLabel` | string | The closed field when every enabled option is chosen ("Alle functies"). Optional. |
| `chips` | boolean | The closed field shows the choices as removable chips instead of a summary. |
| `maxChips` | number | Chips shown before "+n" (default 3). |
| `removeLabel` | `(label) => string` | Names a chip's remove button ("Verwijder Ahoy"). Required with `chips`. |
| `searchable`, `searchLabel` | boolean, string | A search row at the top of the list; `searchLabel` is its placeholder and name ("Zoeken"). |
| `filter`, `noResultsLabel` | boolean, string | As FwSelect: filter while typing (default), or off when `search` fetches from the server. |
| `selectAllLabel` | string | Adds the select all row (two or more options). Same as FwCheckboxGroup. |
| `clearable`, `clearLabel` | boolean, string | A clear button once something is chosen; clears every choice. |
| `size`, `surface`, `loading`, `loadingLabel`, `error`, `errorText`, `disabled`, `skeleton`, `id`, `ariaLabel`, `v-model:open` | | As FwSelect. |

Events: `update:modelValue`, `change` (the user changed the choice, not when the owner sets the value), `search` (the typed text).

## Look

**The field** is FwSelect's: the shared `.fw-field-control*` look (fill, line, hover, focus, error, disabled, caret, clear button, sizes and card fill).

| Part | How |
| --- | --- |
| Summary (default) | the chosen labels joined with ", " in `type-body-md`, one line. When they don't fit, `countLabel(n)`; when every enabled option is chosen and there is an `allLabel`, that. Nothing chosen: the placeholder in `color-text-muted`. |
| Chips | `chips`: one chip per choice in the field, up to `maxChips`, then a "+n" chip. A chip is `type-body-sm`, `space-0-5` × `space-2` padding, `radius-sm`, fill `color-bg-muted`, with an `x` icon button (16px icon, 24px hit area). The field grows to two rows at most, then "+n" takes the rest. |

**The list** is [FwDropdownList](../FwDropdownList/README.md) in `multiple` mode (`single` off), attached under the field as in FwSelect: the same width, fill, corners and shadow, upward when there is no room below, `position: fixed` so no `overflow: hidden` around the field clips it. From the top:

1. **Search row** (`searchable`): a `magnifying-glass` icon and an input in `type-body-md`, a 1px `color-border-field` line under it that turns into the 2px `color-border-field-focus` line on focus. It stays at the top while the list scrolls (FwDropdownList's `header` slot).
2. **Select all** (`selectAllLabel`): an FwCheckbox row with a divider (`color-border-default-subtle`) under it. It also stays at the top.
3. **Options**: rows with a checkbox at the start, grouped under sticky headings when the options have a `group`.

## Select all

As FwCheckboxGroup:

- A click chooses every option the user can change, or clears them when they are all chosen. Disabled options keep their state. Newly chosen values go to the end of `v-model`.
- Mixed while only some are chosen.
- Hover previews the click on every row it would change (the FwCheckbox preview look). Pointer only.
- **While searching** it acts on the matches only, and its state is that of the matches.

## Skeleton

`skeleton`: as FwSelect. The label line, a skeleton rect for the field in its height and, with helper text, a 60% line. `aria-busy` on the root, nothing to click or focus.

## Behaviour and accessibility

The field opens a popup with an optional search input, an optional select-all checkbox and a [multi-select listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/). The popup is not modal and the list stays open while you choose.

- **Field:** a `<button role="combobox">` with `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` the popup, named by the label (`aria-labelledby`; a click on the label focuses it), with `aria-required`, `aria-invalid` and `aria-describedby` the helper and error text. Its text is the summary. With `chips`, the chips sit next to the button, not in it (the button keeps the summary as hidden text); each remove button is its own Tab stop after the field.
- **Popup:** a non-modal `role="dialog"` named by the label, around the search row, select all and the listbox.
- **Opening** (click, Down, Up, Enter or Space) puts focus in the popup: on the search input, else on the listbox, with the first chosen option active (else the first).
- **In the popup**, Tab moves: search input → select all → listbox. The listbox is one Tab stop: `aria-multiselectable="true"`, the active option is `aria-activedescendant`.
- **Search input:** `role="combobox"`, `aria-autocomplete="list"`, `aria-controls` the listbox and `aria-activedescendant` the active option. Typing filters (contains, ignoring case and accents); Up and Down move in the list; Enter toggles the active option. With search the listbox is not a Tab stop: the input drives it.
- **Listbox:** Up and Down move, Home and End go to the ends, Page Up and Down move 10, Space or Enter toggles. Letters jump to the option that starts with them.
- **Escape** closes and puts focus back on the field. Tab past the last stop, Shift+Tab from the first stop back to the field, or a click outside closes.
- **Options** are `role="option"` with `aria-selected`. The checkbox in a row is drawn and `aria-hidden`, not an `<input>`.
- **Groups:** a `role="group"` per group, named by its heading (`aria-labelledby`). While searching, a group without matches is left out with its heading.
- **Select all** is a real FwCheckbox (`indeterminate` when mixed), outside the listbox, not part of the value. The popup stays open after it, as after an option.
- **Chips:** removing one moves focus to the next chip, or the field after the last one.
- **Clear** empties the value, says so with `clearLabel` and puts focus back on the field.
- A polite live region says `countLabel(n)` after every change, so the result of select all is heard.

## Baseline components

FwField (internal), [FwDropdownList](../FwDropdownList/README.md) (`multiple`), FwCheckbox (select all), FwIcon, FwSkeleton. The rows draw the FwCheckbox box with its tokens. The popup placement, outside press, search filter and type-ahead are shared with FwSelect (`src/utils/popup.ts`, `src/utils/listbox.ts`).

## Tokens

`color-bg-muted` (the chip fill) comes into the repo with this component: `grey-250` on Beige and Coperama, `blue-700` on Blue.

## Differences from the spec

- The chip's `x` button uses `color-icon-default`, not `color-icon-muted` (the mock): `color-icon-muted` is 2.3:1, under the 3:1 a control needs.
