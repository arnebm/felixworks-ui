/** 40px (default) or 48px high. */
export type FwFileUploadSize = 'lg' | 'md'

/** `page`: on the page or in a modal. `card`: on a card, a panel or a table row. */
export type FwFileUploadSurface = 'card' | 'page'

/** A file that was not added: `type` does not match `accept`, `size` is over `maxSize`. */
export interface FwFileUploadReject {
    file: File
    reason: 'size' | 'type'
}

export interface FwFileUploadProps {
    /** As the native attribute, e.g. `".pdf,image/*"`. Also checked after choosing. */
    accept?: string
    /** The name when there is no visible label (translated). */
    ariaLabel?: string
    /** Can't open the dialog; no remove buttons. */
    disabled?: boolean
    /** Invalid: the danger line and `aria-invalid`. */
    error?: boolean
    /** The message under the field (translated). Only shown with `error`. */
    errorText?: string
    /** Under the field: what is allowed (translated), e.g. "Afbeelding of pdf, maximaal 10 MB". */
    helperText?: string
    /** The field's id; the label points at it. */
    id?: string
    /** The field label (translated). Without one, pass `ariaLabel`. */
    label?: string
    /** For the file size, e.g. `nl-NL`: "1,2 MB". */
    locale?: string
    /** The largest file in bytes. */
    maxSize?: number
    /** Several files, listed under the field. Without it, choosing again replaces the file. */
    multiple?: boolean
    /** "(optioneel)" after the label (translated). */
    optionalLabel?: string
    /** The action shown while empty (translated), e.g. "Bestand kiezen". */
    placeholder: string
    /** Name of each remove button (translated); `{name}` becomes the file name, e.g. "Verwijder {name}". */
    removeLabel: string
    /** An asterisk after the label and `aria-required`. */
    required?: boolean
    /** 40px (default) or 48px high. */
    size?: FwFileUploadSize
    /** While the form loads: the label, field and helper as placeholders, nothing to click. */
    skeleton?: boolean
    /** `card` on a card, a panel or a table row. */
    surface?: FwFileUploadSurface
}
