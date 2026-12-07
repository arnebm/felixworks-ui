/** `day`: a month grid of days. `week`: the same grid, a click picks the whole row. `month`: the 12 months of a year. */
export type FwCalendarMode = 'day' | 'month' | 'week'

/** `single`: one date. `multiple`: any number of days (day mode). `range`: a start and an end (day mode). */
export type FwCalendarSelection = 'multiple' | 'range' | 'single'

/** A start and an end date, both included. */
export interface FwDateRange {
    end: Date
    start: Date
}

/** `single`, week and month mode: a `Date` (the Monday, the 1st); `multiple`: `Date[]`; `range`: `{ start, end }`. */
export type FwCalendarValue = Date | Date[] | FwDateRange | null

export interface FwCalendarProps {
    /** Move keyboard focus into the calendar when it mounts, for a panel that opens. */
    autofocus?: boolean
    /** Rule for days that cannot be chosen, such as closed days. */
    isDateDisabled?: (date: Date) => boolean
    /** For month and weekday names, from the app's i18n, e.g. `nl-NL`. */
    locale?: string
    /** The latest date that can be chosen. */
    max?: Date
    /** The earliest date that can be chosen. */
    min?: Date
    /** What a click picks: a day, a whole week (the Monday) or a month (the 1st). */
    mode?: FwCalendarMode
    /** Name of the title button that opens the 12 months (translated), e.g. "Kies een maand". Without it the title is text. */
    monthsLabel?: string
    /** Name of the next arrow (translated): "Volgende maand", in month mode "Volgend jaar". */
    nextLabel: string
    /** Name of the previous arrow (translated): "Vorige maand", in month mode "Vorig jaar". */
    prevLabel: string
    /** Day mode: one day, several days or a range. */
    selection?: FwCalendarSelection
    /** ISO week numbers in front of each row. Always on in week mode. */
    showWeekNumbers?: boolean
    /** While the calendar waits for data: the panel with placeholder shapes, nothing to click. */
    skeleton?: boolean
    /** Today; defaults to the current date. For tests and stories. */
    today?: Date
    /** Header of the week-number column (translated), e.g. "wk". */
    weekColumnLabel?: string
    /** Spoken name of a week with `{week}` (translated), e.g. "Week {week}". */
    weekLabel?: string
}
