# FwCalendar

The calendar panel: a month grid to pick a day, several days, a range or a whole week, or the 12 months of a year to pick a month. It is the panel inside FwPeriodNavigator, and later FwDatePicker and FwPeriodSelector. Use it on its own only where a calendar stays on the page.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwCalendar`, version 1796637208-220d (the old design system's FwCalendar brought to this system's tokens).

## Use

```vue
<FwCalendar v-model="date" :locale="locale" :prev-label="t('calendar.prevMonth')" :next-label="t('calendar.nextMonth')" :months-label="t('calendar.pickMonth')" />
<FwCalendar v-model="range" selection="range" … />
<FwCalendar v-model="monday" mode="week" :week-label="t('calendar.weekN')" … />
<FwCalendar v-model="firstOfMonth" mode="month" :prev-label="t('calendar.prevYear')" :next-label="t('calendar.nextYear')" />
```

| | What you click | `v-model` |
| --- | --- | --- |
| `mode="day"`, `selection="single"` (default) | a day | `Date` |
| `selection="multiple"` | days on and off | `Date[]`, sorted |
| `selection="range"` | the start, then the end, in either order | `{ start, end }` |
| `mode="week"` | a whole row | the Monday |
| `mode="month"` | one of 12 months | the 1st |

- `commit` fires when a choice is complete (the end of a range; every click in multiple mode); `cancel` on Escape with nothing pending, so a panel around it can close.
- `monthsLabel` makes the title a button that opens the 12 months; without it the title is text.
- Month and weekday names come from `Intl.DateTimeFormat(locale)`: pass the app's locale. Weeks start on Monday; week numbers are ISO weeks.
- `min`, `max` and `isDateDisabled` block days; blocked days stay focusable so the keyboard never gets stuck.
- The `footer` slot holds a picker's buttons ("Klaar", "Selectie wissen"). `focus()` is exposed.

## Look

A card panel (`color-bg-card`) with 32px days in 36px cells. Selected: `color-bg-accent-selected` with the new `color-text-default-selected` (navy with white on Beige and Coperama, orange with navy on Blue). Today: medium weight and a dot. A range: a `color-bg-muted` band between start and end. Hover: `color-bg-default-hover`. Outside days and week numbers: `color-text-muted`.

## Accessibility

- Day mode is a `grid` with full weekday names as column headers and `aria-selected` cells (`aria-multiselectable` for multiple and range); week and month mode are a `listbox`.
- Every day, week and month has a full name ("donderdag 12 september 2024", "Week 37, 9 september – 15 september 2024"); today has `aria-current="date"`; the title is `aria-live`.
- One Tab stop; the arrow keys, Page Up/Down (with Shift: a year), Home and End move, as the WAI-ARIA date picker pattern. Escape cancels a half-drawn range, then closes the month overview, then emits `cancel`.
- Forced colours: `Highlight` for the selection and the range edges, `GrayText` for blocked days.

## Skeleton

`skeleton`: the panel in its real size with the header (two circles and a title line) and 42 day squares (or 12 month pills), `aria-busy`, nothing to click.

## Differences from the spec

None.
