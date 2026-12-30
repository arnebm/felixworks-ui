# FwInput

A text field with a label, helper and error text, icons, a fixed unit and a few typed modes (search, password, number, decimal), in the underlined field look or as a pill (Figma: Input field, Field).

Built from: old Felixworks design system `components/FwInput`, version 1796371826-542a (code → design). The current [design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) has no FwInput spec yet; design adds it after this merges.

Use it for every free-text, number and amount field. To choose from a list: [FwSelect](../FwSelect/README.md). Several lines: `multiline`.

## Use

```vue
<FwInput v-model="lastName" :label="t('fields.lastName')" required />
<FwInput v-model="query" variant="round" type="search" :placeholder="t('actions.search')" :aria-label="t('actions.search')" :clear-label="t('actions.clear')" />
<FwInput v-model="password" type="password" :label="t('login.password')" :show-password-label="t('login.show')" :hide-password-label="t('login.hide')" autocomplete="current-password" />
<FwInput v-model="rate" type="decimal" prefix="€" :label="t('fields.rateInEuro')" placeholder="0,00" />
<FwInput v-model="years" type="number" :min="0" :max="60" :label="t('fields.years')" />
<FwInput v-model="iban" :label="t('fields.iban')" :error="!ibanValid" :error-text="t('fields.ibanInvalid')" :confirmed="ibanValid" :confirmed-label="t('fields.ibanValid')" />
<FwInput v-model="terms" multiline :rows="4" :label="t('clients.terms')" />
<FwInput :type="column.inputType ?? 'text'" surface="card" :aria-label="column.label" :model-value="row[column.key]" :disabled="locked" @update:model-value="update(row, column, $event)" />
```

| Prop | | |
| --- | --- | --- |
| `v-model` | string or number | The value. `type="number"` gives a number, or `''` while the field is empty; every other type a string. |
| `label`, `ariaLabel` | string | The label above the field; without one, `ariaLabel` names the input. |
| `placeholder` | string | Shown while empty. Never the only label. |
| `helperText` | string | Under the field. |
| `required`, `optionalLabel` | boolean, string | An asterisk after the label and `required` on the input; "(optioneel)" after the label. |
| `variant` | `underline` (default), `round` | `round`: a pill for toolbars and filter rows, usually a search without a label. Don't mix the two in one form or row. |
| `size` | `md` (default), `lg` | 40px or 48px high. |
| `surface` | `page` (default), `card` | `card`: on a card, a panel or a table row, with the card field fill. |
| `iconLeft`, `iconRight` | Phosphor name | Decorative icons; `caret-down` is drawn filled. Search gets `magnifying-glass` on the left. |
| `prefix`, `suffix` | string | A fixed unit ("€", "%") that stays while typing. Hidden from screen readers: name the unit in the label. A click on it focuses the input. |
| `type` | `text` (default), `email`, `tel`, `search`, `password`, `number`, `decimal` | See Types. |
| `min`, `max` | number | `number`: applied on change (blur or Enter), never while typing. |
| `clearLabel` | string | `search`: the name of the clear button ("Wissen"). |
| `showPasswordLabel`, `hidePasswordLabel` | string | `password`: the names of the show/hide button. |
| `error`, `errorText` | boolean, string | Invalid: the danger line, `aria-invalid` and, with `errorText`, the message under the field. `errorText` is optional: leave it out where the problem is explained elsewhere, such as a table row whose message sits above the list or in a toast. Then make sure that message names the field, because the red line alone is a colour-only cue. |
| `confirmed`, `confirmedLabel` | boolean, string | Valid and checked: a green `check-circle` at the end, named by `confirmedLabel`. |
| `disabled`, `readonly` | boolean | Disabled fades the field and can't be focused; readonly can be focused and selected, not changed. |
| `multiline`, `rows` | boolean, number | A `<textarea>` of `rows` lines (3), resizable vertically. No icons, units or buttons. |
| `skeleton` | boolean | See Skeleton. |
| `id` | string | The input's id; the label points at it. Generated when left out. |

Every other attribute (`name`, `autocomplete`, `maxlength`, `inputmode`, `aria-*`) and listener goes to the `<input>` or `<textarea>`; `class` and `style` go to the root.

Events: `update:modelValue` (every keystroke), `change` (the committed value, after `min`/`max`), `clear` (search: the clear button), `focus`, `blur`. `focus()` is exposed.

## Types

| Type | Behaviour |
| --- | --- |
| `search` | A native search input with a magnifier at the start and, once there is a value, a clear button that empties the field, emits `clear` and puts focus back. The browser's own clear button is hidden. |
| `password` | A show/hide button at the end (`eye` / `eye-slash`) whose name says what it will do. |
| `number` | The browser's arrows are hidden. `v-model` is a number; `min` and `max` are applied on change. |
| `decimal` | A text input with `inputmode="decimal"` (a numeric keyboard on phones). Only digits, one comma or dot and a leading minus are kept; the cleaned text goes to `v-model`. Parsing is up to the form. |
| `email`, `tel` | The native types (the right keyboard on phones). Validation is up to the form. |

## Look

The field look is the shared field control (FwField's `_field-control.scss`), the same as [FwSelect](../FwSelect/README.md#look):

| Part | How |
| --- | --- |
| Field | `size-control-md` / `-lg` high, `space-3` padding inline, `space-2` between value, units, icons and buttons. Fill `color-bg-field` (`color-bg-field-on-card` on a card), `radius-md` top corners, a 1px `color-border-field` line. |
| Value, units | `type-body-md` in `color-text-default`. Placeholder `color-text-muted`. |
| Icons | `size-icon-sm` in `color-icon-default`. Buttons (clear, show password): 24px, `color-icon-muted`, focus ring at offset 0. |
| Hover, focus | Hover: fill `color-bg-field-hover` and the 2px `color-border-field-focus` line grows in. Focus: the 2px line. No ring. |
| Round | `radius-pill`, no line; keyboard focus on the input draws the focus ring around the pill; error is a 2px `color-border-danger-strong` ring. |
| Error | the 2px `color-border-danger-strong` line; the message under the field. |
| Confirmed | `check-circle` (fill) in `color-icon-success`. |
| Disabled | the field at `opacity-disabled`, no hover. |
| Multiline | the textarea fills the field, `space-2-5` padding top and bottom. |

Motion, forced colours: as FwSelect.

## Skeleton

`skeleton`: a `body-sm` line for the label, a rect for the field in its height (40 or 48px; `rows` lines with `multiline`; a pill with `round`), a `body-sm` line for the helper text. `aria-busy` on the root, nothing to focus.

## Accessibility

- A native `<input>` or `<textarea>` with a `<label for>`, or `ariaLabel` without one.
- `aria-describedby` points at the helper and the error text; `aria-invalid` with `error`.
- Units are `aria-hidden`: put the unit in the label ("Uurtarief in euro").
- The confirmed check is an image named by `confirmedLabel`; without one it is decorative.

## Differences from the spec

- **Type styles:** value, units and placeholder are `type-body-md` (16px, so phones don't zoom in), not 14px; the placeholder is `color-text-muted` (4.5:1), not 2.3:1. As FwSelect.
- **Helper text** sits `space-1` under the field (FwField), not 8px.
- **Decimal** is `type="decimal"`, not a separate `decimal` boolean.
- **Number:** `v-model` is a number (`''` when empty), and `min`/`max` apply on the native `change`. `hideNumberArrows` is gone: the arrows are always hidden.
- **Password button:** its name switches between `showPasswordLabel` and `hidePasswordLabel` and it has no `aria-pressed`, so it is not read as "pressed" and "hide" at once.
- **Round:** the fill is the field fill (`color-bg-field`, `color-bg-field-hover` on hover), there is no round-only fill token; it follows `surface`. Keyboard focus draws the shared focus ring outside the pill instead of a 2px inset ring.
- **Error text** is `color-text-danger` (FwField), not the default text colour.
- **Not built:** `info`/`infoLabel` on the label (needs FwTooltip), the `append` slot and the old `date`/`time` types (FwDatePicker, FwTimePicker).

## Baseline components

FwField (internal, with the shared field control), FwIcon, FwSkeleton.
