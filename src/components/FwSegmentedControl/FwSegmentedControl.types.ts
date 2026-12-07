import type { PhosphorIconName } from '../FwIcon/phosphor-icons'

export type FwSegmentedControlValue = number | string

export interface FwSegmentedControlOption {
    /** Can't be chosen; the arrow keys skip it. */
    disabled?: boolean
    /** A Phosphor icon name in front of the label, e.g. `list`. */
    icon?: PhosphorIconName
    /** Shows the icon alone; `label` becomes the name and the native tooltip. Needs `icon`. */
    iconOnly?: boolean
    /** The visible text (translated), or with `iconOnly` the name. Always required. */
    label: string
    /** What is chosen. */
    value: FwSegmentedControlValue
}

/** md: a 40px track. sm: a 32px track, for dense toolbars. */
export type FwSegmentedControlSize = 'md' | 'sm'

/** page: on the page and in modals. card: on a card, a panel or a table row, with the card field fill. */
export type FwSegmentedControlSurface = 'card' | 'page'

export interface FwSegmentedControlProps {
    /** The group's name when there is no visible `label` (translated). */
    ariaLabel?: string
    /** The whole control can't be used. */
    disabled?: boolean
    /** Invalid: the danger line around the track and `aria-invalid`. Always pair it with `errorText`. */
    error?: boolean
    /** The error message under the control (translated). */
    errorText?: string
    /** The segments share the width of the container, equally wide: forms and narrow screens. */
    fullWidth?: boolean
    /** Text under the control (translated). */
    helperText?: string
    /** Base of the ids: the group, its label and each option (`{id}-{index}`). Generated when left out. */
    id?: string
    /** The label above the control, for use in a form (translated). Without one, pass `ariaLabel`. */
    label?: string
    /** The page loads the new view: a spinner in the chosen segment, picks are ignored. Needs `loadingLabel`. */
    loading?: boolean
    /** Read out while loading (translated), e.g. "Laden". */
    loadingLabel?: string
    /** The radios' `name`. Generated when left out. */
    name?: string
    /** Text after the label for an optional choice (translated), e.g. "(optioneel)". */
    optionalLabel?: string
    /** The segments: 2 to 4, with short labels. */
    options: FwSegmentedControlOption[]
    /** An asterisk after the label and `aria-required`. */
    required?: boolean
    /** md: a 40px track (default). sm: 32px. */
    size?: FwSegmentedControlSize
    /** While the page loads: the track with a pill per option, and the label and helper lines, nothing to click. */
    skeleton?: boolean
    /** page (default) or card: on a card, a panel or a table row. */
    surface?: FwSegmentedControlSurface
}
