/** horizontal: between stacked blocks; vertical: between items in a row. */
export type FwDividerOrientation = 'horizontal' | 'vertical'

/** The line's colour: default, strong or subtle. */
export type FwDividerTone = 'default' | 'strong' | 'subtle'

/** Space on both sides of the line, across its axis: none, sm (`space-2`), md (`space-4`) or lg (`space-6`). */
export type FwDividerSpacing = 'lg' | 'md' | 'none' | 'sm'

export interface FwDividerProps {
    /** Hides the line from assistive technology. Leave it off when the line separates groups a screen reader user should notice. */
    decorative?: boolean
    /** Vertical only: a fixed height in px instead of stretching to the row. */
    length?: number
    /** horizontal (an `<hr>`, full width) or vertical (stretches to its row, at least 16px). */
    orientation?: FwDividerOrientation
    /** Space on both sides of the line, across its axis. With none the parent's gap sets the rhythm. */
    spacing?: FwDividerSpacing
    /** default: `color-border-default`, cards, lists and popovers. strong: `color-border-default-strong`. subtle: `color-border-default-subtle`. */
    tone?: FwDividerTone
}
