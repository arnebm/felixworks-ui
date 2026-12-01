export interface RadioOption {
    /** Extra text after the label, in `color-text-muted`. */
    description?: string
    /** Shown in `color-bg-option-disabled` and can't be chosen. */
    disabled?: boolean
    /** Unique id; the selected option is matched by id. */
    id: number | string
    /** Text shown in the menu and, once selected, in the trigger (translated). */
    label: string
    /** Any value the consumer needs; passed through unchanged. */
    value: unknown
}

export interface FwDropdownProps {
    /** Beige trigger fill instead of white, for a dropdown on a white card (beige wall only). */
    beige?: boolean
    /** Disables the trigger. */
    disabled?: boolean
    /** Base for the element ids (`dropdown-toggle-{id}`, `radio-{id}-{option.id}`) and the radio group name. Generated when omitted. */
    id?: string
    /** Shows a spinner in the trigger and at the end of the menu. */
    loading?: boolean
    /** Screen reader text for the spinner in the menu (translated), e.g. "Laden". */
    loadingLabel?: string
    /** The options to choose from. */
    options: RadioOption[]
    /** Trigger text when nothing is selected (translated), e.g. "Kies een locatie". */
    placeholder?: string
    /** Marks the radio group as required for form validation. */
    required?: boolean
    /** Shows the caret on the right of the trigger. */
    showCaretDown?: boolean
}
