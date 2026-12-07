import type { FwDateRange } from '../FwCalendar/FwCalendar.types'

/** md: 40px. lg: 48px. */
export type FwPeriodSelectorSize = 'lg' | 'md'

/** page: the field on the page and in modals. card: on a card, a panel or a table row, with the card field fill. */
export type FwPeriodSelectorSurface = 'card' | 'page'

/** The built-in presets, counted from `today` (the `next-` ones from the chosen start), weeks from Monday. */
export type FwPeriodPresetKey =
  | 'last-3-months'
  | 'last-month'
  | 'last-week'
  | 'last-year'
  | 'next-1-month'
  | 'next-1-year'
  | 'next-3-months'
  | 'next-6-months'
  | 'next-9-months'
  | 'this-month'
  | 'this-week'
  | 'this-year'
  | 'today'
  | 'yesterday'

export interface FwPeriodPreset {
    /** The row's text and, with `showPresetName`, the start of the field's text (translated), e.g. "Deze week". */
    label: string
    /** A built-in key or your own period. */
    value: FwDateRange | FwPeriodPresetKey
}

/** A start and an end, both included; `null` while empty. */
export type FwPeriodSelectorValue = FwDateRange | null

export interface FwPeriodSelectorProps {
    /** Which edge of the field the panel lines up with. */
    align?: 'end' | 'start'
    /** The name when there is no visible `label` (translated). */
    ariaLabel?: string
    /** Shows a clear button once there is a period. Needs `clearLabel`. */
    clearable?: boolean
    /** The name of the clear button (translated), e.g. "Selectie wissen". */
    clearLabel?: string
    /** Can't be opened. */
    disabled?: boolean
    /** Invalid: the danger line and `aria-invalid`. Always pair it with `errorText`: colour is never the only cue. */
    error?: boolean
    /** The error message under the field (translated). */
    errorText?: string
    /** Your own text for the field instead of the built-in format. */
    format?: (value: FwDateRange) => string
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
    /** The latest date that can be chosen. Presets after it are disabled, presets across it are cut to it. */
    max?: Date
    /** The earliest date that can be chosen. Presets before it are disabled, presets across it are cut to it. */
    min?: Date
    /** Name of the calendar's title button that opens the 12 months (translated), e.g. "Kies een maand". */
    monthsLabel?: string
    /** Name of the calendar's next arrow (translated), e.g. "Volgende maand". */
    nextLabel: string
    /** Text after the label for an optional field (translated), e.g. "(optioneel)". */
    optionalLabel?: string
    /** Shown while empty (translated), e.g. "Kies een periode". Never the only label. */
    placeholder?: string
    /** The quick choices next to the calendar, at most 7, most used first. Without them the panel is the calendar alone. */
    presets?: FwPeriodPreset[]
    /** The name of the preset list (translated), e.g. "Snelkeuze". Required with `presets`. */
    presetsLabel?: string
    /** Name of the calendar's previous arrow (translated), e.g. "Vorige maand". */
    prevLabel: string
    /** An asterisk after the label and `aria-required`. */
    required?: boolean
    /** The field starts with the preset's label ("Deze week · 23 – 29 nov 2026") while the period is a preset's. */
    showPresetName?: boolean
    /** ISO week numbers in the calendar. */
    showWeekNumbers?: boolean
    /** md: 40px (default). lg: 48px. */
    size?: FwPeriodSelectorSize
    /** While the form loads: lines for the label and the helper and a block for the field, nothing to click. */
    skeleton?: boolean
    /** page (default) or card: on a card, a panel or a table row. */
    surface?: FwPeriodSelectorSurface
    /** Today; defaults to the current date. The presets count from it. For tests and stories. */
    today?: Date
    /** Header of the calendar's week-number column (translated), e.g. "wk". */
    weekColumnLabel?: string
}
