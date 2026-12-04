import type { FwRouteLocation } from '../../utils/router'

export interface FwBackLinkProps {
    /** A plain link. Without `to` or `href` it is a button that emits `click`. */
    href?: string
    /** The visible label (translated). Make it explicit: "Terug naar planning", not "Terug". */
    label: string
    /** Loading: the arrow and the label as skeletons, in the same flush 40px row. */
    skeleton?: boolean
    /** Route to go back to. With vue-router in the app it navigates through the router. */
    to?: FwRouteLocation
}
