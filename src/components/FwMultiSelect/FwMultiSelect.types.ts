import type { FwDropdownListOption, FwDropdownListValue } from '../FwDropdownList/FwDropdownList.types'

export type FwMultiSelectValue = FwDropdownListValue

export type FwMultiSelectOption = FwDropdownListOption

/** md: 40px. lg: 48px. */
export type FwMultiSelectSize = 'lg' | 'md'

/** page: the field on the page and in modals. card: on a card, a panel or a table row, with the card field fill. */
export type FwMultiSelectSurface = 'card' | 'page'

export interface FwMultiSelectProps {
    /** The closed field when every enabled option is chosen (translated), e.g. "Alle functies". */
    allLabel?: string
    /** The name when there is no visible `label` (translated). */
    ariaLabel?: string
    /** The closed field shows the choices as removable chips instead of a summary. Needs `removeLabel`. */
    chips?: boolean
    /** Shows a clear button once something is chosen; it clears every choice. Needs `clearLabel`. */
    clearable?: boolean
    /** The name of the clear button (translated), e.g. "Wissen". */
    clearLabel?: string
    /** The count (translated), e.g. `n => t('common.nSelected', { n })`: the closed field when the chosen labels don't fit, and what the live region says after a change. */
    countLabel?: (count: number) => string
    /** Can't be opened or changed. */
    disabled?: boolean
    /** Invalid: the danger line and `aria-invalid`. Always pair it with `errorText`: colour is never the only cue. */
    error?: boolean
    /** The error message under the field (translated). */
    errorText?: string
    /** Searchable: filter the options while typing (default). Off when the options come from the server (`search`). */
    filter?: boolean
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
    /** With `chips`: the chips shown before a "+n" chip (default 3). The field grows to two rows at most. */
    maxChips?: number
    /** The row shown when nothing matches (translated), e.g. "Geen resultaten". */
    noResultsLabel?: string
    /** Text after the label for an optional field (translated), e.g. "(optioneel)". */
    optionalLabel?: string
    /** The options, in order. Options with a `group` sit under its heading; options of one group must follow each other. */
    options: FwMultiSelectOption[]
    /** Shown while nothing is chosen (translated), e.g. "Selecteer". Never the only label. */
    placeholder?: string
    /** Names a chip's remove button (translated), e.g. `label => t('common.remove', { label })`. Required with `chips`. */
    removeLabel?: (label: string) => string
    /** An asterisk after the label and `aria-required`. */
    required?: boolean
    /** A search row at the top of the list that filters the options. Needs `searchLabel`. */
    searchable?: boolean
    /** The search row's placeholder and name (translated), e.g. "Zoeken". */
    searchLabel?: string
    /** Adds the "select all" row with this label (translated), with two or more options. While searching it acts on the matches. */
    selectAllLabel?: string
    /** md (40px, default) or lg (48px). */
    size?: FwMultiSelectSize
    /** Loading: skeletons for the label, the field and the helper text, in their real sizes. Nothing to focus. */
    skeleton?: boolean
    /** page (default) or card. */
    surface?: FwMultiSelectSurface
}
