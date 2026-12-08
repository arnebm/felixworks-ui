# FwDatePicker

A date field in the FwInput / FwSelect family: the field shows the chosen date, a click opens FwCalendar under it. One day, a week, a month, or several days.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwDatePicker`, version 1796647577-7c25 (the old design system's FwDatePicker, brought to this system's tokens, the field of FwSelect and FwTimePicker and the calendar panel of FwPeriodNavigator). It replaces the app's `forms/DateInput.vue` and `MultiDatePicker.vue`.

For a start and an end use FwPeriodSelector; to step through days, weeks or months on a page FwPeriodNavigator; for a time of day FwTimePicker.

## Use

```vue
<FwDatePicker v-model="date" :label="t('event.date')" required :placeholder="t('date.pick')"
    :locale="locale" :min="today" :prev-label="t('calendar.prevMonth')" :next-label="t('calendar.nextMonth')"
    :months-label="t('calendar.pickMonth')" />

<!-- several days: the panel stays open until Klaar -->
<FwDatePicker v-model="days" selection="multiple" :label="t('event.days')" :done-label="t('common.done')"
    :count-label="t('date.daysChosen')" … />

<!-- a week (the Monday) or a month (the 1st) -->
<FwDatePicker v-model="week" mode="week" :week-label="t('period.weekN')" … />
```

- `v-model` is a `Date` (the day, the Monday, the 1st), `Date[]` with `selection="multiple"`, or `null`. `change` fires when the user picks or clears.
- The field text comes from `locale` with `Intl.DateTimeFormat`: "Dinsdag 24 november 2026", "Week 48 · 23 – 29 nov 2026", "November 2026", "2, 6, 17 november, 2 december" (the year after a month outside this year, `countLabel` past `maxListed` days). `format` sets your own text.
- One day, a week or a month: a pick closes the panel and puts focus back on the field. Several days: each click adds or removes a day at once; `doneLabel`, Escape, Tab out or a click outside closes.
- `align="end"` lines the panel up with the end of the field. It opens above when there is no room below and slides along the screen edge. The panel is `position: fixed` against the field (Floating UI, `src/utils/popup.ts`), so no `overflow: hidden` around the field clips it.
- `clearable` + `clearLabel`, `loading` + `loadingLabel` (a spinner, it does not open), `size`, `surface`, `error` + `errorText`, `disabled`, `min`, `max`, `isDateDisabled`, as FwSelect and FwCalendar.

## Accessibility

A `<button>` with `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`, named by the label and the value; the panel is a non-modal `dialog` named by the label, holding FwCalendar with its grid keys. Down and Up open it too; Escape closes and returns focus. The count in the multiple footer is `aria-live`.

## Skeleton

`skeleton`: lines for the label and the helper and a block for the field in its height, as FwSelect. `aria-busy`, nothing to click.

## Differences from the spec

None.
