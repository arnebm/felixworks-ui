import type { FwCheckboxValue, FwCheckboxVariant } from '../FwCheckbox/FwCheckbox.types'

/** One option when you pass `options` instead of FwCheckbox children. */
export interface FwCheckboxGroupOption {
    /** Helper text under the label (translated). */
    description?: string
    disabled?: boolean
    /** Visible label (translated). */
    label: string
    /** Always checked; the group adds it to the value. */
    locked?: boolean
    value: FwCheckboxValue
}

export interface FwCheckboxGroupProps {
    /** Accessible name (translated). Only for a group without a visible legend. */
    ariaLabel?: string
    /** The whole group: faded and skipped by Tab. */
    disabled?: boolean
    /** Invalid: danger boxes and `aria-invalid` on the options. Always give an `errorText`. */
    error?: boolean
    /** Error message under the options (translated), with a warning icon. Shown with `error`. */
    errorText?: string
    /** Help under the options (translated). */
    helperText?: string
    /** Question or title above the options (translated): the fieldset's legend. */
    legend?: string
    /** Options are loading or saving: a spinner by the legend, the options faded and not clickable. */
    loading?: boolean
    /** Text read out while loading (translated), e.g. "Opties laden". */
    loadingLabel?: string
    /** Form field name shared by the options. Generated when empty. "Select all" is never submitted. */
    name?: string
    /** Suffix after the legend (translated), e.g. "(optioneel)". */
    optionalLabel?: string
    /** The options. Leave it out and put FwCheckbox children in the default slot for custom content. */
    options?: FwCheckboxGroupOption[]
    /** `vertical` stacks the options; `horizontal` puts 2 to 4 short options in a row that wraps. */
    orientation?: 'horizontal' | 'vertical'
    /** Shows an asterisk after the legend: choose at least one. Validate it yourself and set `error` and `errorText`. */
    required?: boolean
    /** Label of a "select all" row above the options (translated). Shown with two or more options. */
    selectAllLabel?: string
    /** Loading: the legend as a skeleton line and a skeleton checkbox per option (or 3). Select all, helper and error text are left out. */
    skeleton?: boolean
    /** `card` makes every option a bordered card. */
    variant?: FwCheckboxVariant
}
