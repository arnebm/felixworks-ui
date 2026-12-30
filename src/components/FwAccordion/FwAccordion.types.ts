/** The heading level around the button, to fit the page outline. */
export type FwAccordionHeadingLevel = 2 | 3 | 4 | 5 | 6

/** md: a section or a day. sm: a group inside one, such as a status group in a day. */
export type FwAccordionSize = 'md' | 'sm'

export interface FwAccordionProps {
    /** The heading level: `2` (default) to `6`. */
    headingLevel?: FwAccordionHeadingLevel
    /** The heading text (translated), e.g. "Dinsdag 10 september". The `label` slot replaces it. */
    label?: string
    /** `md` (default): a section or a day. `sm`: a group inside one, such as a status group in a day. */
    size?: FwAccordionSize
    /** While the page loads: the heading as placeholder shapes, nothing to click. The content still renders. */
    skeleton?: boolean
}
