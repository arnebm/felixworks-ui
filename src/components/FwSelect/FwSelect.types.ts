import type { FwDropdownListOption, FwDropdownListValue } from '../FwDropdownList/FwDropdownList.types'

export type FwSelectValue = FwDropdownListValue

export type FwSelectOption = FwDropdownListOption

/** md: 40px. lg: 48px. */
export type FwSelectSize = 'lg' | 'md'

/** page: the field on the page and in modals. card: on a card, a panel or a table row, with the card field fill. */
export type FwSelectSurface = 'card' | 'page'

export interface FwSelectProps {
    /** The name when there is no visible `label` (translated). */
    ariaLabel?: string
    /** Shows a clear button once there is a value. Needs `clearLabel`. */
    clearable?: boolean
    /** The name of the clear button (translated), e.g. "Wissen". */
    clearLabel?: string
    /** Can't be opened or changed. */
    disabled?: boolean
    /** Invalid: the danger line and `aria-invalid`. Always pair it with `errorText`: colour is never the only cue. */
    error?: boolean
    /** The error message under the field (translated). */
    errorText?: string
    /** Searchable: filter the options while typing (default). Off when the options come from the server (`search`). */
    filter?: boolean
    /**
     * The field is as wide as its longest option (or the placeholder), so it keeps its width when the choice changes,
     * e.g. in a table row. Not with `searchable`.
     */
    fitOptions?: boolean
    /** Text under the field (translated). */
    helperText?: string
    /** The field's id; the label points at it. Generated when left out. */
    id?: string
    /** The label above the field (translated). Without one, pass `ariaLabel`. */
    label?: string
    /** The options are on their way (a search, a fetch): a spinner in the field and `loadingLabel` in the list. */
    loading?: boolean
    /** Read out and shown in the list while `loading` (translated), e.g. "Laden…". */
    loadingLabel?: string
    /** The row shown when nothing matches (translated), e.g. "Geen resultaten". */
    noResultsLabel?: string
    /** Text after the label for an optional field (translated), e.g. "(optioneel)". */
    optionalLabel?: string
    /** The options, in order. */
    options: FwSelectOption[]
    /** Shown while nothing is chosen (translated), e.g. "Selecteer". Never the only label. */
    placeholder?: string
    /** An asterisk after the label and `aria-required`. */
    required?: boolean
    /** The field is a text input that filters the options while you type. */
    searchable?: boolean
    /** md (40px, default) or lg (48px). */
    size?: FwSelectSize
    /** Loading: skeletons for the label, the field and the helper text, in their real sizes. Nothing to focus. */
    skeleton?: boolean
    /** page (default) or card. */
    surface?: FwSelectSurface
}
