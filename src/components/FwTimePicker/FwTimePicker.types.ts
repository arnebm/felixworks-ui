/** md: 40px. lg: 48px. */
export type FwTimePickerSize = 'lg' | 'md'

/** page: the field on the page and in modals. card: on a card, a panel or a table row, with the card field fill. */
export type FwTimePickerSurface = 'card' | 'page'

export interface FwTimePickerProps {
    /** The name when there is no visible `label` (translated). */
    ariaLabel?: string
    /** Can't be focused, typed in or opened. */
    disabled?: boolean
    /** Invalid: the danger line and `aria-invalid`. Always pair it with `errorText`: colour is never the only cue. */
    error?: boolean
    /** The error message under the field (translated). */
    errorText?: string
    /** Text under the field (translated). */
    helperText?: string
    /**
     * No clock button, for a narrow table cell: a click in the field opens the panel and focus stays in the field.
     * Down and Up still open it from the keyboard.
     */
    hideButton?: boolean
    /** The title of the hours column and the name of its list (translated), e.g. "Uur". */
    hoursLabel: string
    /** The field's id; the label points at it. Generated when left out. */
    id?: string
    /** The label above the field (translated). Without one, pass `ariaLabel`. */
    label?: string
    /** The title of the minutes column and the name of its list (translated), e.g. "Min". */
    minutesLabel: string
    /** The name of the clock button that opens the panel (translated), e.g. "Kies een tijd". */
    openLabel: string
    /** Text after the label for an optional field (translated), e.g. "(optioneel)". */
    optionalLabel?: string
    /** Shown while the field is empty (translated), e.g. "uu:mm". Never the only label. */
    placeholder?: string
    /** An asterisk after the label and `aria-required`. */
    required?: boolean
    /** md (40px, default) or lg (48px). */
    size?: FwTimePickerSize
    /** Loading: skeletons for the label, the field and the helper text, in their real sizes. Nothing to focus. */
    skeleton?: boolean
    /**
     * The minutes listed in the panel: every 1, 5 (default), 10, 15, 20 or 30 minutes; another number falls back to 5.
     * Typing is never limited by it.
     */
    step?: number
    /** page (default) or card. */
    surface?: FwTimePickerSurface
}
