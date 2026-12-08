# FwPeriodNavigator

Steps through days, weeks or months on a page such as Urenlijsten or Felix planning: previous and next arrows around the period, the period opens FwCalendar to jump, an optional Dag / Week / Maand switch and an optional "this period" button (Vandaag, Deze week, Deze maand).

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwPeriodNavigator`, version 1796638272-b09e (the old design system's FwPeriodNavigator brought to this system's tokens). It replaces the app's `PeriodSelector.vue`.

## Use

```vue
<FwPeriodNavigator v-model="date" v-model:unit="unit" :locale="locale"
    :units="[{ value: 'day', label: t('period.day') }, { value: 'week', label: t('period.week') }, { value: 'month', label: t('period.month') }]"
    :units-label="t('period.unit')"
    :prev-label="t(`period.prev.${unit}`)" :next-label="t(`period.next.${unit}`)"
    :open-label="t('period.pick')"
    :today-labels="{ day: t('period.today'), week: t('period.thisWeek'), month: t('period.thisMonth') }"
    :calendar-prev-label="t('calendar.prevMonth')" :calendar-next-label="t('calendar.nextMonth')" :months-label="t('calendar.pickMonth')"
    :week-label="t('period.weekN')" :loading="loading" :loading-label="t('common.loading')"
    @change="(date, unit) => load(date, unit)" />
```

- `v-model` is the start of the period: the day, the Monday, the 1st. `v-model:unit` is `day`, `week` (default) or `month`.
- The period is formatted from `locale`: day "Di 10 september 2024", week "9 – 15 sep 2024 · Week 37", month "September 2024". `label` shows your own text instead.
- `change(date, unit)` fires on every move; `prev`, `next` and `today` say which control did it.
- `units` adds the switch, `openLabel` makes the period open the calendar, `todayLabels` (or `todayLabel`) adds the today button. Without them, those parts are left out.
- `min` and `max` stop the arrows and block the calendar; `prevDisabled` and `nextDisabled` stop an arrow by hand.
- `loading` shows a spinner and reads `loadingLabel`; the arrows keep working. `skeleton` is for while the page loads.
- `surface="card"` on a card.

## Behaviour

- The calendar opens under the period in the same unit, `space-1` below it, from its start: above it when there is no room below, slid along the screen edge, and `position: fixed` against the navigator (Floating UI, `src/utils/popup.ts`) so no `overflow: hidden` around it clips the calendar. A pick closes it and returns focus to the period; Escape and a click outside close it too.
- Switching unit keeps today in view when today is in the period you came from; otherwise it keeps the start of the period.
- The today button is disabled while today is in view.

## Accessibility

- The switch is a radio group of native radios (`unitsLabel`).
- The navigator is a `group` named by the period; the period text is `aria-live="polite"`.
- The period button has `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`; the panel is a `dialog` named by `openLabel`.

## Skeleton

`skeleton`: the tracks in their real size with two circles and a label line (and a pill per unit), `aria-busy`, nothing to click.

## Differences from the spec

None.
