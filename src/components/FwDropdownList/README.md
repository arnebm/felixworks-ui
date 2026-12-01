# FwDropdownList

The option list under a select field: multi-select with checkboxes, an optional search row and select-all, or a single-choice list.

Built from spec: [Felixworks design system](https://claude.ai/artifact/88rPANmhLE7giGajJbHE55), `components/FwDropdownList`, version 1796134864-20f0 (2026-12-01).

## Use

```vue
<FwDropdownList
    v-model="selected"
    :options="functions"
    :select-all-label="t('common.selectAll')"
    :search-placeholder="t('common.search')"
    :no-results-label="t('common.noResults')"
    :aria-label="t('fields.functions')"
/>

<FwDropdownList
    v-model="language"
    single
    :options="languages"
    :active-index="activeIndex"
    list-id="language-list"
    id-prefix="language"
    :aria-label="t('fields.language')"
    @choose="close"
    @hover="activeIndex = $event"
/>
```

- `options`: `FwDropdownOption[]` with `value`, translated `label`, optional `description` (single mode) and `disabled`.
- `v-model` is always an array; in `single` mode it holds at most one value.
- The list attaches under a field: square top, `radius-md` bottom corners, 12px bottom padding. Rows are 40px with 12px horizontal padding.
- Search: shown when `search-placeholder` is set, case-insensitive on the label. Pass `query` to control the text from a search field elsewhere; the built-in row then hides.
- Select all: one tri-state row when `select-all-label` is set, hidden while a search is active. It leaves disabled options as they are.
- Single mode follows the combobox pattern: the field that owns the focus drives the keyboard. It passes `active-index`, points `aria-controls` at `list-id`, and `aria-activedescendant` at `<id-prefix>-opt-<index>`. `choose` fires on click, `hover` when the pointer enters an enabled row. Rows prevent `mousedown`, so the field keeps focus.
- Colours follow the theme and the field (`--field-bg-ctx`, `--field-line-ctx`, `--field-hover-ctx` when set). Override them with `--fw-dd-bg`, `--fw-dd-fg` and `--fw-dd-hover`, e.g. on a dark surface.
- Uses FwCheckbox and FwIcon (`magnifying-glass`, `check`). The search input is a Bootstrap `.form-control`.

## Differences from the spec

- In forced-colors mode, the hovered and keyboard-active rows get a `Highlight` outline, because their background tint isn't shown there.
