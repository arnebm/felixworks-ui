import type { PhosphorIconName } from '../FwIcon/phosphor-icons'

/** md: 40px. lg: 48px. */
export type FwInputSize = 'lg' | 'md'

/** page: the field on the page and in modals. card: on a card, a panel or a table row, with the card field fill. */
export type FwInputSurface = 'card' | 'page'

/** text, email, tel, search (magnifier and clear button), password (show/hide button), number or decimal. */
export type FwInputType = 'decimal' | 'email' | 'number' | 'password' | 'search' | 'tel' | 'text'

/** underline: the underlined field for forms. round: the pill for toolbars and filter rows. */
export type FwInputVariant = 'round' | 'underline'

export type FwInputValue = number | string

export interface FwInputProps {
    /** The name when there is no visible `label` (translated). */
    ariaLabel?: string
    /** search: the name of the clear button (translated), e.g. "Wissen". */
    clearLabel?: string
    /** Valid and checked: a green check at the end of the field. Pair it with `confirmedLabel`. */
    confirmed?: boolean
    /** The name of the check for screen readers (translated), e.g. "IBAN is geldig". */
    confirmedLabel?: string
    /** Can't be focused or changed. */
    disabled?: boolean
    /** Invalid: the danger line and `aria-invalid`. Always pair it with `errorText`: colour is never the only cue. */
    error?: boolean
    /** The error message under the field (translated). */
    errorText?: string
    /** Text under the field (translated). */
    helperText?: string
    /** password: the name of the button while the password is shown (translated), e.g. "Verberg wachtwoord". */
    hidePasswordLabel?: string
    /** A Phosphor icon before the value. search defaults to `magnifying-glass`. Not shown when `multiline`. */
    iconLeft?: PhosphorIconName
    /** A Phosphor icon after the value; `caret-down` is drawn filled. Not shown when `multiline`. */
    iconRight?: PhosphorIconName
    /** The field's id; the label points at it. Generated when left out. */
    id?: string
    /** The label above the field (translated). Without one, pass `ariaLabel`. */
    label?: string
    /** number: the largest value, applied on change, never while typing. */
    max?: number
    /** number: the smallest value, applied on change, never while typing. */
    min?: number
    /** Several lines: a `<textarea>` of `rows` lines, resizable vertically. No icons, prefix or suffix. */
    multiline?: boolean
    /** Text after the label for an optional field (translated), e.g. "(optioneel)". */
    optionalLabel?: string
    /** Shown while the field is empty (translated). Never the only label. */
    placeholder?: string
    /** A fixed unit before the value, e.g. "€". Hidden from screen readers: name the unit in the label. */
    prefix?: string
    /** Can be read and selected, not changed. */
    readonly?: boolean
    /** An asterisk after the label and `required` on the input. */
    required?: boolean
    /** multiline: the visible lines. Default 3. */
    rows?: number
    /** password: the name of the button while the password is hidden (translated), e.g. "Toon wachtwoord". */
    showPasswordLabel?: string
    /** md (40px, default) or lg (48px). */
    size?: FwInputSize
    /** Loading: skeletons for the label, the field and the helper text, in their real sizes. Nothing to focus. */
    skeleton?: boolean
    /** A fixed unit after the value, e.g. "%". Hidden from screen readers: name the unit in the label. */
    suffix?: string
    /** page (default) or card. */
    surface?: FwInputSurface
    /** The kind of value: text (default), email, tel, search, password, number or decimal. */
    type?: FwInputType
    /** underline (default, forms) or round (a pill for toolbars and filter rows). */
    variant?: FwInputVariant
}
