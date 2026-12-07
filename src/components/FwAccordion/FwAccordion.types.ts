/** The heading level around the button, to fit the page outline. */
export type FwAccordionHeadingLevel = 2 | 3 | 4 | 5 | 6

export interface FwAccordionProps {
    /** The heading level: `2` (default) to `6`. */
    headingLevel?: FwAccordionHeadingLevel
    /** The heading text (translated), e.g. "Dinsdag 10 september". The `label` slot replaces it. */
    label?: string
    /** While the page loads: the heading as placeholder shapes, nothing to click. The content still renders. */
    skeleton?: boolean
}
