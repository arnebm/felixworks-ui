import type { FwRouteLocation } from '../FwButton/FwButton.types'

export interface FwBackLinkProps {
    /** A plain link. Without `to` or `href` it is a button that emits `click`. */
    href?: string
    /** The visible label (translated). Make it explicit: "Terug naar planning", not "Terug". */
    label: string
    /** Route to go back to. With vue-router in the app it navigates through the router. */
    to?: FwRouteLocation
}
