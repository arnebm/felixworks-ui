export interface FwEventCalendarProps {
    /** Days that have events; any time on the day counts. They get a card-coloured cell and a dot. */
    eventDates?: Date[]
    /** What the dot means (translated), read after the day's name: "evenementen" gives "vrijdag 30 oktober 2026, evenementen". Needed with `eventDates`. */
    eventLabel?: string
    /** For month and weekday names, from the app's i18n, e.g. `nl-NL`. */
    locale?: string
    /** Name of the next arrow (translated), e.g. "Volgende maand". */
    nextLabel: string
    /** Name of the previous arrow (translated), e.g. "Vorige maand". */
    prevLabel: string
    /** While the month's events load: the header and day squares as placeholders, nothing to click. */
    skeleton?: boolean
    /** Today, for `aria-current`; defaults to the current date. For tests and stories. */
    today?: Date
}
