import type { FwRadioValue, FwRadioVariant } from '../FwRadio/FwRadio.types'

/** One option when you pass `options` instead of FwRadio children. */
export interface FwRadioGroupOption {
    /** Helper text under the label (translated). */
    description?: string
    disabled?: boolean
    /** Visible label (translated). */
    label: string
    value: FwRadioValue
}

export interface FwRadioGroupProps {
    /** Accessible name (translated). Only for a group without a visible legend. */
    ariaLabel?: string
    /** The whole group: faded and out of the Tab order. */
    disabled?: boolean
    /** Invalid: danger rings and `aria-invalid`. Always give an `errorText`. */
    error?: boolean
    /** Error message under the options (translated), with a warning icon. Shown with `error`. */
    errorText?: string
    /** Help under the options (translated). */
    helperText?: string
    /** Question or title above the options (translated): the fieldset's legend. */
    legend?: string
    /** Options are loading or the choice is saving: a spinner by the legend, the options faded, picks ignored. */
    loading?: boolean
    /** Text read out while loading (translated), e.g. "Opslaan". */
    loadingLabel?: string
    /** Form field name shared by the radios. Generated when empty. */
    name?: string
    /** Suffix after the legend (translated), e.g. "(optioneel)". */
    optionalLabel?: string
    /** The options, 2 to 5. Leave it out and put FwRadio children in the default slot for custom content. */
    options?: FwRadioGroupOption[]
    /** `vertical` stacks the options; `horizontal` puts 2 to 3 short options in a row that wraps. */
    orientation?: 'horizontal' | 'vertical'
    /** An asterisk after the legend, `aria-required` on the group and `required` on the radios. */
    required?: boolean
    /** Loading: the legend as a skeleton line and a skeleton radio per option (or 3). Helper and error text are left out. */
    skeleton?: boolean
    /** `card` makes every option a bordered card. */
    variant?: FwRadioVariant
}
