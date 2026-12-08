import type { PhosphorIconName } from '../FwIcon/phosphor-icons'

/** The heading level of the title, when the empty state stands in for a section. */
export type FwEmptyStateHeadingLevel = 2 | 3 | 4 | 5 | 6

/** card: its own box, for an empty list on the wall. none: no box, inside a card or table that already has one. */
export type FwEmptyStateSurface = 'card' | 'none'

export interface FwEmptyStateProps {
    /** One sentence on why it is empty, or what to do to fill it (translated). The `description` slot replaces it. */
    description?: string
    /** `2` to `6`: the title becomes that heading, when the empty state stands in for a section. Without it the title is a `<p>`. */
    headingLevel?: FwEmptyStateHeadingLevel
    /** Phosphor 2.1 icon name, shown above the title at 24px. Decorative: the title carries the meaning. Leave it out for a quiet state inside a page. */
    icon?: PhosphorIconName
    /** `card` (default): its own box, for an empty list on the wall. `none`: no box, for inside a card or table that already has one. */
    surface?: FwEmptyStateSurface
    /** What is missing, in a few words (translated), e.g. "Nog geen aanwezige medewerkers". */
    title: string
}
