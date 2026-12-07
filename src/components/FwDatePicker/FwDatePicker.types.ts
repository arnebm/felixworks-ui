import type { FwCalendarMode } from '../FwCalendar/FwCalendar.types'

/** md: 40px. lg: 48px. */
export type FwDatePickerSize = 'lg' | 'md'

/** page: the field on the page and in modals. card: on a card, a panel or a table row, with the card field fill. */
export type FwDatePickerSurface = 'card' | 'page'

/** `single`: one day, week or month. `multiple`: any number of days (day mode). */
export type FwDatePickerSelection = 'multiple' | 'single'

/** A day, the Monday of a week or the 1st of a month; several days with `selection="multiple"`. */
export type FwDatePickerValue = Date | Date[] | null

export interface FwDatePickerProps {
    /** Which edge of the field the panel lines up with. */
    align?: 'end' | 'start'
    /** The name when there is no visible `label` (translated). */
    ariaLabel?: string
    /** Shows a clear button once there is a value. Needs `clearLabel`. */
    clearable?: boolean
    /** The name of the clear button (translated), e.g. "Datum wissen". */
    clearLabel?: string
    /** Multiple: the text past `maxListed` days and in the panel's footer, with `{count}` (translated), e.g. "{count} dagen gekozen". */
    countLabel?: string
    /** Can't be opened. */
    disabled?: boolean
    /** Multiple: the button that closes the panel (translated), e.g. "Klaar". */
    doneLabel?: string
    /** Invalid: the danger line and `aria-invalid`. Always pair it with `errorText`: colour is never the only cue. */
    error?: boolean
    /** The error message under the field (translated). */
    errorText?: string
    /** Your own text for the field instead of the built-in formats. */
    format?: (value: Date | Date[]) => string
    /** Text under the field (translated). */
    helperText?: string
    /** The id of the field button; the label points at it. Generated when left out. */
    id?: string
    /** Rule for days that cannot be chosen, such as closed days. */
    isDateDisabled?: (date: Date) => boolean
    /** The label above the field (translated). Without one, pass `ariaLabel`. */
    label?: string
    /** Busy: a spinner in place of the caret; it does not open. Needs `loadingLabel`. */
    loading?: boolean
    /** Read out while loading (translated), e.g. "Laden". */
    loadingLabel?: string
    /** For month and weekday names, from the app's i18n, e.g. `nl-NL`. */
    locale?: string
    /** The latest date that can be chosen. */
    max?: Date
    /** Multiple: past this many days the field shows `countLabel` instead of the days. */
    maxListed?: number
    /** The earliest date that can be chosen. */
    min?: Date
    /** What a click in the calendar picks: a day, a whole week (the Monday) or a month (the 1st). */
    mode?: FwCalendarMode
    /** Name of the calendar's title button that opens the 12 months (translated), e.g. "Kies een maand". */
    monthsLabel?: string
    /** Name of the calendar's next arrow (translated): "Volgende maand", in month mode "Volgend jaar". */
    nextLabel: string
    /** Text after the label for an optional field (translated), e.g. "(optioneel)". */
    optionalLabel?: string
    /** Shown while empty (translated), e.g. "Kies een datum". Never the only label. */
    placeholder?: string
    /** Name of the calendar's previous arrow (translated): "Vorige maand", in month mode "Vorig jaar". */
    prevLabel: string
    /** An asterisk after the label and `aria-required`. */
    required?: boolean
    /** One day, week or month, or several days (day mode only). */
    selection?: FwDatePickerSelection
    /** ISO week numbers in the calendar. Always on in week mode. */
    showWeekNumbers?: boolean
    /** md: 40px (default). lg: 48px. */
    size?: FwDatePickerSize
    /** While the form loads: lines for the label and the helper and a block for the field, nothing to click. */
    skeleton?: boolean
    /** page (default) or card: on a card, a panel or a table row. */
    surface?: FwDatePickerSurface
    /** Today; defaults to the current date. For tests and stories. */
    today?: Date
    /** Header of the calendar's week-number column (translated), e.g. "wk". */
    weekColumnLabel?: string
    /** A week with `{week}` (translated), e.g. "Week {week}": in the field and read out in the calendar. */
    weekLabel?: string
}
