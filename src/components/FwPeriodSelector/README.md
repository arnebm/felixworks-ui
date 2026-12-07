# FwPeriodSelector

A field for a period with a start and an end, such as a statistics filter or an export: quick choices (Deze week, Vorige maand …) next to FwCalendar's range. A choice applies at once; there is no apply button.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwPeriodSelector`, version 1796649904-f595 (the old design system's FwPeriodSelector, brought to this system's tokens, the field and panel of FwDatePicker and the rows of FwDropdownList). It replaces the app's `forms/DateInput.vue` with `range` and `DateRangePicker.vue`.

For one day, a week or a month use FwDatePicker; to step through periods on a page FwPeriodNavigator.

## Use

```vue
<FwPeriodSelector v-model="period" :label="t('stats.period')" :placeholder="t('stats.pickPeriod')"
    :presets="[
        { label: t('period.thisWeek'), value: 'this-week' },
        { label: t('period.lastMonth'), value: 'last-month' },
        { label: t('period.last3Months'), value: 'last-3-months' },
    ]"
    :presets-label="t('period.quickPick')" clearable :clear-label="t('period.clear')"
    :prev-label="t('calendar.prevMonth')" :next-label="t('calendar.nextMonth')"
    @change="(range, preset) => load(range)" />
```

- `v-model` is `{ start, end }` (both days included) or `null`. `change` fires when the user picks or clears, with the preset's `value` when the period came from one (else `null`).
- `presets`: at most 7, `{ label, value }` with a built-in key or your own `{ start, end }`. Built in, from `today`, weeks from Monday: `today`, `yesterday`, `this-week`, `last-week`, `this-month`, `last-month`, `last-3-months` (the three whole months before this one), `this-year`, `last-year`; and from the chosen start (or today) `next-1-month`, `next-3-months`, `next-6-months`, `next-9-months`, `next-1-year` (1 March + 3 months = 1 March – 31 May). A preset wholly outside `min` / `max` is disabled; one across them is cut to them.
- The field text: "4 – 12 okt 2026", "28 okt – 3 nov 2026", "28 dec 2026 – 3 jan 2027", one day "4 okt 2026", with the preset's label in front ("Deze week · 23 – 29 nov 2026") while `showPresetName` (default on). `format` sets your own text.
- A preset, or the second click in the calendar, sets the period, closes the panel and puts focus back on the field. Without `presets` the panel is the calendar alone.
- `align`, `clearable` + `clearLabel`, `loading` + `loadingLabel`, `size`, `surface`, `error` + `errorText`, `disabled`, `isDateDisabled`, `v-model:open`, as FwDatePicker.

## Accessibility

A `<button>` with `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`, named by the label and the period; the panel is a non-modal `dialog` named by the label. The presets are one `listbox` named by `presetsLabel`, a single Tab stop with `aria-activedescendant`: Up, Down, Home and End move, Enter or Space picks. Opening puts focus on the active preset (else the first); Tab goes on into FwCalendar's grid. Escape closes and returns focus.

## Skeleton

`skeleton`: lines for the label and the helper and a block for the field in its height, as FwDatePicker. `aria-busy`, nothing to click.

## Differences from the spec

None.
