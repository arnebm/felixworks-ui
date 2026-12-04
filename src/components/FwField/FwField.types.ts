export interface FwFieldProps {
    /** The id of the control; the label points at it and the label, helper and error ids are built from it. */
    controlId: string
    /** Invalid: shows `errorText` under the control. */
    error?: boolean
    /** The error message (translated). Only shown with `error`. */
    errorText?: string
    /** Text under the control (translated). */
    helperText?: string
    /** The label above the control (translated). */
    label?: string
    /**
     * The label is a `<label for>` the control (default). Off for a control a label click must not activate, such as
     * the button of a select: it is named with `aria-labelledby` and focused on `labelClick`.
     */
    labelFor?: boolean
    /** Text after the label for an optional field (translated), e.g. "(optioneel)". */
    optionalLabel?: string
    /** An asterisk after the label, hidden from screen readers: the control says `aria-required`. */
    required?: boolean
    /** Loading: skeleton lines for the label and the helper text around the `skeleton` slot. */
    skeleton?: boolean
}
