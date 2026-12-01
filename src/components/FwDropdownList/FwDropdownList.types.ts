export type FwDropdownValue = string | number

export interface FwDropdownOption {
    /** Single mode only: a second line under the label (translated). */
    description?: string
    /** Shown greyed out and can't be changed. */
    disabled?: boolean
    /** Option label (translated). */
    label: string
    value: FwDropdownValue
}

export interface FwDropdownListProps {
    /** Single mode: index of the row with the keyboard highlight, driven by the field that owns the focus. */
    activeIndex?: number
    /** Accessible name of the list (translated). */
    ariaLabel?: string
    /** Id of the element that names the list, instead of `ariaLabel`. */
    ariaLabelledby?: string
    /** Not used any more: the select-all row is one tri-state row. Kept so existing calls keep working. */
    deselectAllLabel?: string
    /** Single mode: option ids become `<idPrefix>-opt-<index>`, for `aria-activedescendant`. */
    idPrefix?: string
    /** Single mode: id of the list element, for the owner's `aria-controls`. */
    listId?: string
    /** Row shown when the search finds nothing (translated). */
    noResultsLabel?: string
    /** The options to choose from. */
    options: FwDropdownOption[]
    /** Controlled search text, for a search field that lives elsewhere. Leave it out to use the built-in search row. */
    query?: string
    /** Search placeholder (translated). Shows the search row when set. */
    searchPlaceholder?: string
    /** "Select all" text (translated). Shows a tri-state select-all row, hidden while a search is active. */
    selectAllLabel?: string
    /** One choice instead of checkboxes: plain option rows with a check on the chosen one. No search or select-all. */
    single?: boolean
}
