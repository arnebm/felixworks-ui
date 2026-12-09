/** The kind of message: sets the icon and its colour. */
export type FwNoticeVariant = 'danger' | 'info' | 'success' | 'warning'

/** `page`: on the page or in a modal. `card`: on a card or a panel. */
export type FwNoticeSurface = 'card' | 'page'

export interface FwNoticeProps {
    /** `page` (default): a card-coloured box on the page or in a modal. `card`: a page-coloured box on a card or panel. */
    surface?: FwNoticeSurface
    /** A bold first line (translated) that names the situation, e.g. "Deze uren zijn al gefactureerd". */
    title?: string
    /** `info` (default), `warning`, `success` or `danger`: the icon and its colour. */
    variant?: FwNoticeVariant
}
