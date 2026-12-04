import type { FwRouteLocation } from '../../utils/router'

export type FwTabToggleValue = number | string

/** fill: equal-width tabs over the full width. start: content-width tabs packed left; it scrolls sideways when too narrow. */
export type FwTabToggleLayout = 'fill' | 'start'

export interface FwTabToggleOption {
    /** Greyed out and skipped by the arrow keys. */
    disabled?: boolean
    /** The visible label (translated). */
    label: string
    /** The id of the tab's `role="tabpanel"` element (`aria-controls`). Tabs only. */
    panelId?: string
    /** Route of the tab. When an option has `to`, the bar is a nav of links instead of tabs. */
    to?: FwRouteLocation
    /** What `v-model` becomes when the tab is chosen. */
    value: FwTabToggleValue
}

export interface FwTabToggleProps {
    /** The name of the tab list or nav (translated). Required: the tabs have no visible heading. */
    ariaLabel: string
    /** Base for the tab ids: a tab is `{id}-{value}`, so a panel can use `aria-labelledby`. Generated when left out. */
    id?: string
    /** fill (default) or start. */
    layout?: FwTabToggleLayout
    /** The tabs, in order. */
    options: FwTabToggleOption[]
    /** Loading: the track with a skeleton bar per tab (per option, or 2 without options), no tabs to click. */
    skeleton?: boolean
}
