import type { FwRouteLocation } from '../../utils/router'
import type { PhosphorIconName } from '../FwIcon/phosphor-icons'

export type FwNavbarValue = number | string

export interface FwNavbarItem {
    /** Link without the router (another app, a download). `to` wins over it. */
    href?: string
    /** Phosphor icon before the label. */
    icon?: PhosphorIconName
    /** The visible label (translated). */
    label: string
    /** Route of the item: a link that navigates through vue-router. Without `to` and `href` the item is a button that only sets `v-model`. */
    to?: FwRouteLocation
    /** What `v-model` becomes when the item is chosen; the item whose value is `v-model` is the current page. */
    value: FwNavbarValue
}

export interface FwNavbarProps {
    /** The name of the navigation landmark (translated), e.g. "Hoofdmenu". Required: there can be more than one nav on a page. */
    ariaLabel: string
    /** The main links. On a narrow bar (under 62rem) they fold into a panel under the bar, opened with the menu button. */
    items?: FwNavbarItem[]
    /** Without `items`: the id of the app's own menu that the menu button opens (`aria-controls`). */
    menuControls?: string
    /** The label of the menu button (translated), e.g. "Menu". Shows the menu button; with `items` it shows only on a narrow bar. */
    menuLabel?: string
    /** Loading: skeleton shapes for the items, the title and the user, nothing to click. The logo stays. */
    skeleton?: boolean
    /** The page title in the middle of the bar (translated). The `title` slot replaces it. */
    title?: string
    /** A second line under the user's name: the company or the role. */
    userDetail?: string
    /** The signed-in user's name. Shows the user at the end of the bar, with an avatar; with the `user-menu` slot it opens that menu. */
    userName?: string
    /** Photo URL for the user's avatar. Without one the avatar shows the initials. */
    userSrc?: string
}
