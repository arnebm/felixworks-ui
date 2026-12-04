/** `sm` 400px (default): confirmations, short forms. `md` 540px: forms. `lg` 800px: wide forms, two columns. `xl` 1200px: overviews. */
export type FwModalSize = 'lg' | 'md' | 'sm' | 'xl'

/** The element of the dialog box: `form` makes header, body and footer one form, so a submit button in the footer submits it. */
export type FwModalTag = 'div' | 'form'

export interface FwModalProps {
    /** `div` (default) or `form`: with `form`, a `type="submit"` button in the footer submits it and the modal emits `submit`. */
    as?: FwModalTag
    /** The name of the close button (translated), e.g. "Sluiten". Required while the modal is `dismissible`. */
    closeLabel?: string
    /** A line under the title (translated), read out with it (`aria-describedby`). */
    description?: string
    /** Escape, a click on the backdrop and the close button close it (default). Off for a choice the user has to make in the footer: no close button, and the dialog gives a small bounce instead. */
    dismissible?: boolean
    /** CSS selector of the element inside that gets focus when it opens, e.g. the first field or the Cancel button of a danger confirm. Default: the dialog itself. */
    initialFocus?: string
    /** Renders the dialog box in place, open, without backdrop, focus trap or Bootstrap: for docs, previews and designs. */
    inline?: boolean
    /** Busy saving: Escape, the backdrop and the close button don't close it, and the dialog says `aria-busy`. Put `loading` on the footer button too. */
    loading?: boolean
    /** Width: `sm` 400px (default), `md` 540px, `lg` 800px, `xl` 1200px. Never wider than the screen. */
    size?: FwModalSize
    /** The content loads while it is open: skeleton lines in the body (and the title, without one), no footer. The close button stays. */
    skeleton?: boolean
    /** The title (translated), the dialog's name. The `title` slot replaces it. */
    title?: string
}
