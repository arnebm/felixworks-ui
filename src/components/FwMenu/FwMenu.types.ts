import type { FwRouteLocation } from '../../utils/router'
import type { PhosphorIconName } from '../FwIcon/phosphor-icons'

/** A tile or a link in the menu. */
export interface FwMenuItem {
    /** A number or a short mark ("!") in a count dot after the label. Hidden when empty or 0. `'loading'` shows a skeleton dot while the count loads. */
    badge?: number | string
    /** Spoken text of the count dot (translated), e.g. "4 nieuwe sollicitanten". Without it the dot is read as its number. */
    badgeLabel?: string
    /** Dimmed and not clickable, e.g. while it loads. */
    disabled?: boolean
    /** A plain link, such as `/logout`. */
    href?: string
    /** Phosphor icon. */
    icon: PhosphorIconName
    /** Identifies the item in `select`. */
    key: string
    /** Visible label (translated). */
    label: string
    /** Route to go to through vue-router. Wins over `href`. Without `to` and `href` the item is a button that only emits `select`. */
    to?: FwRouteLocation
}

/** A group of links, or the language group. */
export interface FwMenuGroup {
    /** The cell of its row: `start` (left) or `end` (right). When that cell of the row is taken, the group starts a new row. Default: the next cell. */
    column?: 'end' | 'start'
    /** The links. */
    items?: FwMenuItem[]
    /** This is the language group: the `languages` as radios instead of links. */
    languages?: boolean
    /** Group title (translated), e.g. "Beheer". */
    title: string
}

/** A language to choose. */
export interface FwMenuLanguage {
    /** The language's name in that language, e.g. "Nederlands", "English". */
    label: string
    /** The locale, e.g. `nl`. */
    value: string
}

export interface FwMenuProps {
    /** Accessible name of the close button (translated), e.g. "Menu sluiten". */
    closeLabel: string
    /** The groups, in a two-column grid filled row by row. The app passes the groups of the role. */
    groups?: FwMenuGroup[]
    /** The panel in place, open, without backdrop, focus trap or Bootstrap: for docs, previews and Claude designs. */
    inline?: boolean
    /** The options of the language group. */
    languages?: FwMenuLanguage[]
    /** The large shortcuts at the top, one to four; they share the row equally. */
    tiles?: FwMenuItem[]
    /** The heading in the panel ("Menu") and the name of the dialog. */
    title: string
}
