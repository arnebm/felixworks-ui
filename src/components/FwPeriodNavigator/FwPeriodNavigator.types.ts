/** The size of one step. */
export type FwPeriodUnit = 'day' | 'month' | 'week'

/** One option of the Dag / Week / Maand switch. */
export interface FwPeriodUnitOption {
    /** Visible label (translated), e.g. "Week". */
    label: string
    /** The unit. */
    value: FwPeriodUnit
}

/** `page`: the track in the field colour on the wall. `card`: on a card. */
export type FwPeriodNavigatorSurface = 'card' | 'page'

export interface FwPeriodNavigatorProps {
    /** Name of the calendar's next arrow (translated), e.g. "Volgende maand". Defaults to `nextLabel`. */
    calendarNextLabel?: string
    /** Name of the calendar's previous arrow (translated), e.g. "Vorige maand". Defaults to `prevLabel`. */
    calendarPrevLabel?: string
    /** The whole control. */
    disabled?: boolean
    /** The period as your own text. Without it the navigator formats the period from `locale`. */
    label?: string
    /** The period is loading: a spinner in the period and `aria-busy`. The arrows keep working. */
    loading?: boolean
    /** Read out while loading (translated), e.g. "Laden". */
    loadingLabel?: string
    /** For the month and weekday names, from the app's i18n, e.g. `nl-NL`. */
    locale?: string
    /** The latest date you can go to. */
    max?: Date
    /** The earliest date you can go to. */
    min?: Date
    /** Name of the calendar title button that opens the 12 months (translated), e.g. "Kies een maand". */
    monthsLabel?: string
    /** Stops the next arrow. */
    nextDisabled?: boolean
    /** Name of the next arrow, after the unit (translated), e.g. "Volgende week". */
    nextLabel: string
    /** Makes the period a button that opens the calendar (translated), e.g. "Kies een periode". Without it the period is text. */
    openLabel?: string
    /** Stops the previous arrow. */
    prevDisabled?: boolean
    /** Name of the previous arrow, after the unit (translated), e.g. "Vorige week". */
    prevLabel: string
    /** While the page loads: the tracks with placeholder shapes, nothing to click. */
    skeleton?: boolean
    /** `page` (default) or `card`: the track in `color-bg-field` or `color-bg-field-on-card`. */
    surface?: FwPeriodNavigatorSurface
    /** Today; defaults to the current date. For tests and stories. */
    today?: Date
    /** The today button with one text whatever the unit (translated), e.g. "Vandaag". */
    todayLabel?: string
    /** The today button with a text per unit (translated), e.g. `{ day: 'Vandaag', week: 'Deze week', month: 'Deze maand' }`. */
    todayLabels?: Partial<Record<FwPeriodUnit, string>>
    /** The Dag / Week / Maand switch in front of the navigator. Without it, no switch. */
    units?: FwPeriodUnitOption[]
    /** Name of the switch (translated), e.g. "Periode". */
    unitsLabel?: string
    /** Header of the calendar's week-number column (translated), e.g. "wk". */
    weekColumnLabel?: string
    /** A week's name with `{week}` (translated), e.g. "Week {week}". */
    weekLabel?: string
}
