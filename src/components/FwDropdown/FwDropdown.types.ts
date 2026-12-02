export interface FwDropdownOption {
    /** Optional second line under the label (translated), in `color-text-secondary`. */
    description?: string
    /** Shown greyed out, skipped by the arrow keys and can't be chosen. */
    disabled?: boolean
    /** Option label (translated). */
    label: string
    /** Unique value; `v-model` holds the chosen one. */
    value: number | string
}

export interface FwDropdownProps {
    /** Accessible name (translated). Leave empty when a `<label for="id">` names the field. */
    ariaLabel?: string
    /** Disables the field. */
    disabled?: boolean
    /** Id of the field. The list and options derive theirs from it (`{id}-list`, `{id}-opt-{index}`). Generated when omitted. */
    id?: string
    /** The options to choose from. */
    options: FwDropdownOption[]
    /** Shown while nothing is chosen (translated), e.g. "Selecteer". */
    placeholder?: string
    /** `page` (default): the field sits on `color-bg-page`. `card`: on a white card, so the field and its list take the beige `color-bg-field-on-card` fill and the lighter line. */
    surface?: 'card' | 'page'
}
