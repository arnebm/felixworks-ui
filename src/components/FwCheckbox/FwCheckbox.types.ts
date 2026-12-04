/** A value a checkbox adds to an array v-model or to FwCheckboxGroup. */
export type FwCheckboxValue = number | string

/**
 * - `default`: box and label; the whole row is the target (at least 40px high).
 * - `card`: a bordered card is the target, with room for a price or badge in the `aside` slot.
 */
export type FwCheckboxVariant = 'card' | 'default'

export interface FwCheckboxProps {
    /** Accessible name (translated). Only for a checkbox without a visible label. */
    ariaLabel?: string
    /** Helper text under the label (translated). The `description` slot replaces it. */
    description?: string
    /** Can't be changed now: faded and skipped by Tab. For "always on", use `locked`. */
    disabled?: boolean
    /** Invalid: a danger box and `aria-invalid`. Always show an error text with it. FwCheckboxGroup sets it for its options. */
    error?: boolean
    /** Id of the input. Generated when empty. */
    id?: string
    /** Mixed: some of what it stands for is checked. Shows a dash; a click checks it. */
    indeterminate?: boolean
    /** Visible label (translated), true when checked ("Reistijd meetellen"). The default slot replaces it. */
    label?: string
    /** Saving the new value: a spinner replaces the box and clicks are ignored. The box keeps its value until you set the new one. */
    loading?: boolean
    /** Text read out while loading (translated), e.g. "Bezig met opslaan". */
    loadingLabel?: string
    /** Checked for good (a required option): a quieter fill, clicks do nothing, the label stays readable. Say why in `description`. */
    locked?: boolean
    /** Form field name. Inside FwCheckboxGroup the group's name is used. */
    name?: string
    /** Shows, outlined, the state a click would give. Used by the "select all" row of FwCheckboxGroup. */
    preview?: boolean
    /** Loading: a skeleton box and label line (and description line) in the real sizes. Inside a skeleton FwCheckboxGroup every option is one. */
    skeleton?: boolean
    /** The value this checkbox adds to an array v-model or to FwCheckboxGroup. Required inside a group. */
    value?: FwCheckboxValue
    /** `card` makes a bordered card the target. FwCheckboxGroup sets it for its options. */
    variant?: FwCheckboxVariant
}
