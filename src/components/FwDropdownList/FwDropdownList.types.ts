export type FwDropdownListValue = number | string

export interface FwDropdownListOption {
    /** A second line under the label (translated), e.g. what the choice means. */
    description?: string
    /** Shown greyed out; it can't be chosen and the keys skip it. */
    disabled?: boolean
    /** The visible label (translated). */
    label: string
    /** What is chosen. */
    value: FwDropdownListValue
}

/** below: the list hangs under its field. above: it opens upward, so the corners away from the field round off. */
export type FwDropdownListPlacement = 'above' | 'below'

export interface FwDropdownListProps {
    /** The keyboard-active row, driven by the field that has the focus. -1: none. */
    activeIndex?: number
    /** The listbox name when there is no label to point at (translated). */
    ariaLabel?: string
    /** The id of the label that names the listbox. */
    ariaLabelledby?: string
    /** Prefix of the option ids: `{idPrefix}-opt-{index}`, for the field's `aria-activedescendant`. */
    idPrefix: string
    /** The listbox id, for the field's `aria-controls`. */
    listId: string
    /** The options are on their way: a row with a spinner and `loadingLabel` instead of the options. */
    loading?: boolean
    /** The loading row (translated), e.g. "Laden…". */
    loadingLabel?: string
    /** The chosen values. One at most in `single` mode. */
    modelValue?: FwDropdownListValue[]
    /** The row shown when there are no options (translated), e.g. "Geen resultaten". */
    noResultsLabel?: string
    /** The rows, in order. */
    options: FwDropdownListOption[]
    /** Under its field (default) or above it. */
    placement?: FwDropdownListPlacement
    /** One choice: plain rows, the chosen one with a check. The only mode so far; `multiple` comes with FwMultiSelect. */
    single?: boolean
}
