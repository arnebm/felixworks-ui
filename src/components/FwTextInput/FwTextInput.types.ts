export type FwTextInputType = 'date' | 'email' | 'number' | 'password' | 'search' | 'tel' | 'text' | 'time'

export interface FwTextInputProps {
    /** Accessible name when there is no visible `label` (translated). */
    ariaLabel?: string
    /** Accessible name of the clear button of `type="search"` (translated), e.g. "Zoekterm wissen". */
    clearLabel?: string
    /** The value is checked and right: a green check at the end. Ignored while `error` is set. */
    confirmed?: boolean
    /** Disables the field. */
    disabled?: boolean
    /** The value is wrong: red line, warning icon and `aria-invalid`. Show the message next to the field and link it with `aria-describedby`. */
    error?: boolean
    /** Accessible name of the password toggle while the password is shown (translated), e.g. "Wachtwoord verbergen". */
    hidePasswordLabel?: string
    /** Id of the `<input>`. Generated when omitted. */
    id?: string
    /** Visible label above the field (translated). Without it, give `ariaLabel`. */
    label?: string
    /** Shown while empty (translated), as an example of the format. Never the only hint of what to type. */
    placeholder?: string
    /** Marks the field required: the native `required` and a `*` after the label. */
    required?: boolean
    /** Accessible name of the password toggle while the password is hidden (translated), e.g. "Wachtwoord tonen". */
    showPasswordLabel?: string
    /** `page` (default): the field sits on `color-bg-page`. `card`: on a white card, so the field takes the beige `color-bg-field-on-card` fill and the lighter line. */
    surface?: 'card' | 'page'
    /** Input type. `search` adds a magnifying glass and a clear button; `password` adds a show toggle. */
    type?: FwTextInputType
}
