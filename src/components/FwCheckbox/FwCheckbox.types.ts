export type FwCheckboxValue = string | number
export type FwCheckboxModel = boolean | FwCheckboxValue[]

export interface FwCheckboxProps {
    /** Accessible name, only for a checkbox without a visible label (translated). */
    ariaLabel?: string
    /** Helper text under the label (translated). The `description` slot overrides it. */
    description?: string
    /** Disables the checkbox: faded and skipped by Tab. */
    disabled?: boolean
    /** Invalid: danger box. Always pair it with an error text; colour is never the only cue. */
    error?: boolean
    /** Id of the input. Generated when omitted. */
    id?: string
    /** Mixed state, e.g. "some functions selected". Shows a dash; a click checks it. */
    indeterminate?: boolean
    /** Visible label (translated). The default slot overrides it. */
    label?: string
    /** The new value is being saved: a spinner replaces the box, clicks are ignored and `aria-busy` is set. */
    loading?: boolean
    /** Screen reader text while loading (translated), e.g. "Bezig met opslaan". */
    loadingLabel?: string
    /** Always checked and cannot be cleared (a required option). Stays fully readable; say why in `description`. */
    locked?: boolean
    /** Name of the input, for native form submissions. */
    name?: string
    /** Fades in the state a click would give, e.g. while the pointer is on a "select all" row. */
    preview?: boolean
    /** The value this checkbox adds to an array `v-model`. */
    value?: FwCheckboxValue
    /** `default`: box and label. `card`: the whole bordered card is the target. */
    variant?: 'default' | 'card'
}
