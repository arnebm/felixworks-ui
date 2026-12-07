import type { FwRouteLocation } from '../../utils/router'

/** A cell of the row: a page number or an ellipsis. */
export type FwPaginationItem = { key: string, type: 'gap' } | { page: number, type: 'page' }

export interface FwPaginationProps {
    /** Accessible name of the nav (translated), e.g. "Paginering". Only without a visible `label`. */
    ariaLabel?: string
    /** Nothing responds: the whole row faded and out of the Tab order. */
    disabled?: boolean
    /** Text when `total` is 0 (translated), e.g. "Geen resultaten". Without it (and the `empty` slot) nothing renders. */
    emptyLabel?: string
    /** Loading the page failed: a warning, `errorLabel` and the retry button replace the results text. The numbers stay usable. */
    error?: boolean
    /** Error message (translated), e.g. "Laden mislukt.". */
    errorLabel?: string
    /** Show no numbers while everything fits on one page; the results text stays. */
    hideSinglePage?: boolean
    /** Label above the row (translated), e.g. "Medewerkers". Also the name of the nav. */
    label?: string
    /** The next page is loading: the numbers keep their place but ignore clicks, a spinner and `loadingLabel` replace the results text. */
    loading?: boolean
    /** Text shown and read out while loading (translated), e.g. "Resultaten laden". */
    loadingLabel?: string
    /** Accessible name of the next arrow (translated), e.g. "Volgende pagina". */
    nextLabel: string
    /** Full name of a page with `{page}` (translated), e.g. "Pagina {page}". Without it the number is read. */
    pageLabel?: string
    /** Results per page: Laravel's `per_page`. */
    pageSize?: number
    /** The pages as links: the route (or URL) of a page. A plain click goes through the router and sets the v-model; a middle click opens a tab. */
    pageTo?: (page: number) => FwRouteLocation
    /** Accessible name of the previous arrow (translated), e.g. "Vorige pagina". */
    prevLabel: string
    /** Results text with `{from}`, `{to}` and `{total}` (translated), e.g. "Resultaten: {from}-{to} van {total}". Without it there is none. */
    resultsLabel?: string
    /** Text of the retry button next to the error (translated), e.g. "Opnieuw proberen". It emits `retry`. Without it there is no button. */
    retryLabel?: string
    /** Page numbers on each side of the current page. The first and last page always show. */
    siblings?: number
    /** Loading: skeleton cells in the row's height and a line for the results text; nothing to click or focus. */
    skeleton?: boolean
    /** The number of results: Laravel's `total`. Optional while `skeleton` is on. */
    total?: number
}
