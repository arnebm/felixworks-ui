# FwTimePicker

A time field in the FwInput / FwSelect family: type a time, or pick one from a panel with an hours and a minutes column. The value is a 24-hour `"HH:mm"` string, `null` while empty.

Built from: old Felixworks design system `components/FwTimePicker`, version 1796371826-542a (code → design). The current [design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) has no FwTimePicker spec yet; design adds it after this merges.

Use it for a time of day without a date: shift start and end, breaks, arrival. For a date use FwDatePicker; a start date-time is two fields, a date and a time. It does not check a range ("end after start"): give the field `error` and `errorText` yourself.

## Use

```vue
<FwTimePicker v-model="start" :label="t('shift.start')" required :placeholder="t('time.placeholder')"
    :open-label="t('time.pick')" :hours-label="t('time.hours')" :minutes-label="t('time.minutes')" />

<!-- every 15 minutes in the panel; typing still takes any minute -->
<FwTimePicker v-model="end" :step="15" … />

<!-- a narrow table cell: no clock button, a click in the field opens the panel -->
<FwTimePicker v-model="row.start" surface="card" hide-button :aria-label="t('shift.start')" … />
```

| Prop | | |
| --- | --- | --- |
| `v-model` | `"HH:mm"` or `null` | The time; `null` while empty. |
| `openLabel` | string, required | The name of the clock button ("Kies een tijd"). |
| `hoursLabel`, `minutesLabel` | string, required | The column titles and the names of the two lists ("Uur", "Min"). |
| `label` | string | The field label. Without one, pass `ariaLabel`. |
| `placeholder` | string | Shown while empty ("uu:mm"). Never the only label. |
| `helperText` | string | Under the field. |
| `required` | boolean | An asterisk after the label and `aria-required`. |
| `optionalLabel` | string | "(optioneel)" after the label. |
| `step` | 1, 5 (default), 10, 15, 20, 30 | The minutes listed in the panel. Another number falls back to 5. Typing is never limited by it: 12:34 stays 12:34, and that minute is added to the list so it shows as chosen. |
| `size` | `md` (default), `lg` | 40px or 48px high. |
| `surface` | `page` (default), `card` | `card`: on a card, a panel or a table row; the panel follows the field's fill. |
| `hideButton` | boolean | No clock button, for narrow table cells. A click in the field opens the panel and focus stays in the field; Down and Up still open it. The same goes when the app hides the button with CSS, e.g. a container query that drops it in narrow cells only. |
| `error`, `errorText` | boolean, string | Invalid: the danger line, `aria-invalid` and, with `errorText`, the message under the field. `errorText` is optional: leave it out where the problem is explained elsewhere, such as a table row whose message sits above the list or in a toast. Then make sure that message names the field, because the red line alone is a colour-only cue. |
| `disabled` | boolean | Can't be typed in or opened. |
| `skeleton` | boolean | See Skeleton. |
| `id`, `ariaLabel` | string | The input's id (the label points at it); the name when there is no visible label. |
| `v-model:open` | boolean | Open or closed; bind it to show the panel open in docs and mockups. |

Events: `update:modelValue`, `change` (the user typed, picked or cleared a time; not when the owner sets the value), `invalid` (the text typed is not a time).

## Typing

The field is a text input with a numeric keyboard; only digits, `:` and `.` can be typed, at most five characters. The text is read when you press Enter or leave the field (and before Down or Up open the panel):

| Typed | Becomes |
| --- | --- |
| `12:34`, `12.34` | 12:34 |
| `1234`, `930` | 12:34, 09:30 |
| `9` | 09:00 |
| `9:5` | 09:05 |
| `2560`, `24:00`, `12:60` | not a time |

Text that is not a time puts back the last valid time and emits `invalid` with what was typed. Emptying the field sets `null`. The parser is `parseTime.ts`, a pure helper with its own tests.

## The panel

The clock button, or Down or Up in the field, opens it with focus on the hours; it hangs under the field (above it when there is no room below and more above, and the field squares off where they meet), `position: fixed` against the field (Floating UI, `src/utils/popup.ts`) so no `overflow: hidden` around it clips the panel, at least as wide as the field, in the field's fill (`--fw-field-control-fill`, so `surface="card"` carries over) with `radius-md` on the free corners and `shadow-card`. Two columns, titled in `type-caption` `color-text-muted`, each a list of `size-control-sm` rows in `type-body-md` with tabular figures, seven visible and the rest scrolls (no scrollbar). The chosen time is scrolled to the middle when it opens; without a time the lists start with 12 and the middle minute in view, nothing chosen.

- Click an hour: the time is set at once (the minutes stay, or become 00) and focus moves to the minutes.
- Click a minute: the time is set, the panel closes and focus goes back to the field.
- The chosen hour and minute: `color-bg-accent-selected` with `type-label-md` in `color-icon-default-selected`, the checked-checkbox pair (5.1:1 or more in every theme). Hover: `color-bg-field-hover`.

## Behaviour and accessibility

The [date picker combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-datepicker/) pattern, with two listboxes in place of a grid.

- **Field:** an `<input role="combobox" aria-haspopup="dialog">` with its `<label for>`, `aria-expanded`, `aria-controls` (the panel, while open), `aria-describedby` (helper and error), `aria-invalid` and `aria-required`.
- **Clock button:** named by `openLabel`, with `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`. A 24px icon button in the field (`fw-field-control-button`), focus ring at offset 0.
- **Panel:** a non-modal `role="dialog"` named by the field label (or `ariaLabel`), with two `role="listbox"` columns named by `hoursLabel` and `minutesLabel`. Each list is one tab stop; the row the keys are on is `aria-activedescendant` and gets a focus ring only for keyboard use; the chosen row is `aria-selected`.
- **In the field:** Enter reads the text and closes the panel; Down or Up open the panel (or move into it) with focus on the hours; Escape closes it.
- **In a list:** Up and Down move a row (from the middle when nothing is active), Page Up and Down six, Home and End to the first and last; Right goes to the minutes, Left back to the hours. Enter or Space chooses the row: an hour moves on to the minutes, a minute closes the panel. The keys only move; the time changes when you choose. Escape closes and puts focus back in the field. Tab or a click outside closes.
- **Disabled:** the input and the button are disabled; the field fades to `opacity-disabled`; an open panel closes.

**Field look** is the shared field control (`.fw-field-control*` in `FwField/_field-control.scss`, see FwSelect's "The field shell"): fill, 1px line, hover fill with the growing 2px line, the line staying while the panel is open, `-lg`, `-card`, `-invalid`, `-disabled`, forced colours.

**Motion:** the panel fades in (`motion-duration-fast`, `motion-easing-enter`), row fills change in `motion-duration-fast`. With reduced motion all of it is instant.

**Forced colours:** the panel gets a 1px `CanvasText` border; the chosen row is `Highlight` with `HighlightText`; the keyboard row's ring is `Highlight`.

## Skeleton

`skeleton`: a `body-sm` line for the label (as wide as the label), a skeleton rect for the field in its height (40 or 48px) with square bottom corners, and a `body-sm` line at 60% when there is helper text. `aria-busy` on the root, nothing to click or focus.

## In a table

In editable table rows use `surface="card"` and `ariaLabel` (the column header names it visually). When the column is too narrow for the clock button (under about 104px), set `hideButton`.

## Differences from the spec

- **Panel:** attached to the field like FwSelect's list (at least the field's width, square corners where they meet, opens above when there is no room), not floating 4px under it; `align` is gone.
- **Keys in the lists** move the active row; the time changes on Enter, Space or a click. The old spec set the time on every arrow key, like a native select, which changed the value while you were only looking.
- **Typing** is read on Enter and blur only; a complete `hh:mm` is no longer taken while you type, so `change` fires once per entry.
- **Field:** the input is `role="combobox"` with `aria-expanded` and `aria-controls`, as well as the button, so screen readers announce the panel from the field too. The button is a 24px icon button in the field, not a 40px square.
- **Type styles:** the value and placeholder are `type-body-md` (16px, so phones don't zoom in), not 14px; the placeholder is `color-text-muted`; the helper sits `space-1` under the field; the error text is `color-text-danger` (FwField).
- **Chosen row:** `color-bg-accent-selected` with `color-icon-default-selected` (no FwCalendar yet to share a fill with; the text uses the checked-mark colour until a `color-text-*-selected` token exists).
- **`hideButton`** is a prop; in the old spec the table hid the button itself.
- **Not built:** `info` on the label (needs FwTooltip) and `name` (a hidden input for plain forms; nothing in the app posts forms).

## Baseline components

FwField (internal, with the shared field control), FwIcon, FwSkeleton. The panel (`FwTimePickerPanel.vue`) is internal and not exported. The rows are listbox options, not FwDropdownList: two narrow columns with a selection fill, not a list of labels.
