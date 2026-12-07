/** Which edge of the button the panel lines up with: `start` (default) or `end`, for a filter at the end of a toolbar. */
export type FwFilterDropdownAlign = 'end' | 'start'

/** page: on the wall and in modals. card: on a card or a panel; the ring around the dot takes the card colour. */
export type FwFilterDropdownSurface = 'card' | 'page'

/** `secondary` (default) on the light walls; `tertiary` reads better in a dark toolbar. */
export type FwFilterDropdownVariant = 'secondary' | 'tertiary'

export interface FwFilterDropdownProps {
    /** A filter is applied: shows the dot on the button. */
    active?: boolean
    /** Read out after the label while `active` (translated), e.g. "Filter actief". */
    activeLabel?: string
    /** Which edge of the button the panel lines up with. */
    align?: FwFilterDropdownAlign
    /** The button can't be used and the panel never opens. */
    disabled?: boolean
    /** Text on the button (translated), e.g. "Uurtarief". Also the name of the panel. Optional only while `skeleton`. */
    label?: string
    /** Loading: a skeleton in the button's size. Nothing to click or focus. */
    skeleton?: boolean
    /** page (default) or card. */
    surface?: FwFilterDropdownSurface
    /** The button's variant. */
    variant?: FwFilterDropdownVariant
}
