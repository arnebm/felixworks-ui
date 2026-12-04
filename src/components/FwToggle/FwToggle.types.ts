/**
 * - `inline`: the switch, then the label. Short settings in a list.
 * - `between`: label and description left, switch right, full width. Settings lists and table rows.
 * - `stacked`: the label above the switch, in forms where every field has its label above.
 */
export type FwToggleLayout = 'between' | 'inline' | 'stacked'

export interface FwToggleProps {
    /** Accessible name (translated). Only for a switch without a visible label. */
    ariaLabel?: string
    /** Helper text under the label (translated). The `description` slot replaces it. */
    description?: string
    /** Can't be changed now: faded and skipped by Tab. */
    disabled?: boolean
    /** Invalid, such as terms that must be accepted: a danger ring. Always give an `errorText`. */
    error?: boolean
    /** Error message under the switch (translated), with a warning icon. Shown with `error`. */
    errorText?: string
    /** Id of the input. Generated when empty. */
    id?: string
    /** Visible label (translated): the setting, not the action ("Reistijd meetellen"). The default slot replaces it. */
    label?: string
    /** Where the label goes. */
    layout?: FwToggleLayout
    /** Saving the new value: a spinner in the knob, clicks are ignored. The switch keeps its position until you set the new value. */
    loading?: boolean
    /** Text read out while loading (translated), e.g. "Bezig met opslaan". */
    loadingLabel?: string
    /** Form field name. */
    name?: string
    /** Loading: a skeleton switch and label line (and description line) in the real sizes, in the same layout. */
    skeleton?: boolean
}
