import type { FwStatsBarStat } from '../FwStatsBar/FwStatsBar.types'

/** The heading level of the title: `1` (default) to `3`. The look stays the same. */
export type FwPageHeaderHeadingLevel = 1 | 2 | 3

export interface FwPageHeaderProps {
    /** One or two sentences under the title on what the page is for (translated). The `description` slot replaces it. */
    description?: string
    /** `{ icon, label, value }[]`, shown with FwStatsBar. `label` names the value for a screen reader and in the tooltip; `value` is what the row shows. */
    details?: FwStatsBarStat[]
    /** The heading level of the title: `1` (default) to `3`, for a header inside a page that already has an `<h1>`. The look stays the same. */
    headingLevel?: FwPageHeaderHeadingLevel
    /** Loading: placeholder shapes for the title, the description and the details, nothing to focus. */
    skeleton?: boolean
    /** The page title (translated), rendered as the heading. Required, except while `skeleton` is on. */
    title?: string
}
