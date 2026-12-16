/** The heading level of the title: 2 to 6. */
export type FwCardHeadingLevel = 2 | 3 | 4 | 5 | 6

export interface FwCardProps {
    /** The grey look of a card whose content no longer applies, like a closed event. Only the look: disable the controls inside yourself and say why in the content. */
    disabled?: boolean
    /** A line (FwDivider) between the header and the body. */
    divided?: boolean
    /** The heading the title is, 2 to 6, so the page's outline stays right. Default 2. */
    headingLevel?: FwCardHeadingLevel
    /** Loading: the title becomes a skeleton line and the actions are hidden. The body stays; its content shows its own skeleton. */
    skeleton?: boolean
    /** The card's title (translated). The `title` slot replaces it. Leave both out, and the `actions` slot, for a card without a header. */
    title?: string
}
