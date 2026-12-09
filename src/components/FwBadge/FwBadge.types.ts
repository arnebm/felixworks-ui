import type { PhosphorIconName } from '../FwIcon/phosphor-icons'

export type FwBadgeTone = 'neutral' | 'info' | 'progress' | 'success' | 'warning' | 'danger' | 'accent' | 'plain'
export type FwBadgeSize = 'md' | 'sm'

export interface FwBadgeProps {
    /** Phosphor icon name before the label, for when the tone needs a second cue (such as `x-circle` on `danger`). Decorative. */
    icon?: PhosphorIconName
    /** Short text (translated), one or two words. Required unless `skeleton` is on. */
    label?: string
    /** `md` is 24px high (`type-body-sm`); `sm` is 20px (`type-caption`) for dense tables and lists. */
    size?: FwBadgeSize
    /** Shows a loading shape the size of the badge instead of the label. */
    skeleton?: boolean
    /** What the badge means. `accent` marks something new or highlighted; `plain` is the card fill, for a badge on a coloured surface. */
    tone?: FwBadgeTone
}
