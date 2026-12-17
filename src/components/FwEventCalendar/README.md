# FwEventCalendar

A month overview on the wall that shows which days have events and picks the day the page shows: the calendar in the side column of the Planbord. Not a picker: for a date in a form use FwDatePicker, for a calendar panel with ranges, weeks or months use FwCalendar.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwEventCalendar`, version 1796807423-4713 (the old design system's FwMonthCalendar rebuilt on this system's tokens).

## Use

```vue
<FwEventCalendar
    v-model="day"
    :event-dates="eventDates"
    :event-label="t('planboard.hasEvents')"
    :locale="locale"
    :prev-label="t('calendar.prevMonth')"
    :next-label="t('calendar.nextMonth')"
    @month-change="loadEvents"
/>
```

- **`v-model`**: the day the page shows, usually today when the page opens and then the day the events list is scrolled to. Any day can be set from outside; a click only picks a day with events in the shown month, since a day without events has nothing to jump to. Today is in medium weight.
- **`eventDates`**: days with events, any time on the day. They get a card-coloured cell and a dot. Give **`eventLabel`** with it ("evenementen"): it is read after the day's name, so the dot is never the only cue.
- **`month-change`**: the 1st of the shown month, on mount and whenever the month changes (arrows, keys, a click on a day of another month, a new `v-model`). Load that month's `eventDates` there. Use `skeleton` for the first load only; while a later month loads, keep the calendar as it is.
- Place it on the wall (`color-bg-page`), not on a card: the event cells take the card colour.

Keyboard: one Tab stop in the grid; arrow keys, Home / End, Page Up / Down (Shift: a year), Enter / Space picks a day with events. Days that can't be picked still take focus (`aria-disabled`).

It shares its date logic with FwCalendar through `src/utils/date.ts`.

## Differences from the spec

- The arrows are FwButton `text` icon-only buttons, so the carets take that variant's icon size (`size-icon-sm`) instead of 24px.
