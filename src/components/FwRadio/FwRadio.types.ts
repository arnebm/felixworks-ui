/** The value a radio stands for, and the value of the v-model it shares with the other radios. */
export type FwRadioValue = number | string

/**
 * - `default`: ring and label; the whole row is the target (at least 40px high).
 * - `card`: a bordered card is the target, with room for a price or badge in the `aside` slot.
 */
export type FwRadioVariant = 'card' | 'default'

export interface FwRadioProps {
    /** Accessible name (translated). Only for a radio without a visible label. */
    ariaLabel?: string
    /** Helper text under the label (translated). The `description` slot replaces it. */
    description?: string
    /** Can't be chosen now: faded and skipped by the arrow keys. */
    disabled?: boolean
    /** Invalid: a danger ring and `aria-invalid`. Always show an error text with it. */
    error?: boolean
    /** Id of the input. Generated when empty. */
    id?: string
    /** Visible label (translated). The default slot replaces it. */
    label?: string
    /** Form field name, the same for every radio of one choice: it ties them together for the arrow keys. A FwRadioGroup sets it. */
    name?: string
    /** Loading: a skeleton ring and label line (and description line) in the real sizes. */
    skeleton?: boolean
    /** The value this radio stands for: the v-model gets it when the radio is chosen. */
    value: FwRadioValue
    /** `card` makes a bordered card the target. Default `default`, or the FwRadioGroup's variant. */
    variant?: FwRadioVariant
}
