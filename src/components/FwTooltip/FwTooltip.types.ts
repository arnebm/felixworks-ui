/** The icons the built-in trigger offers: `info` for extra information, `question` for help with a term or a rule. */
export type FwTooltipIcon = 'info' | 'question'

/** The side of the trigger the bubble prefers. It flips to the other side when there is no room. */
export type FwTooltipPlacement = 'bottom' | 'top'

/** The icon trigger: `md` a 24px icon, `sm` a 16px icon next to text. The hit area is 32px for both. */
export type FwTooltipSize = 'md' | 'sm'

export interface FwTooltipProps {
    /** Ms before the bubble opens on hover. Focus and a tap open it at once. */
    delay?: number
    /** Renders the built-in round icon button as the trigger. Give it a `label`. Without it, the default slot is the trigger. */
    icon?: FwTooltipIcon
    /** Accessible name of the icon button (translated), such as "Meer informatie". Required with `icon`. */
    label?: string
    /** Keeps the bubble open whatever the pointer and focus do: documentation and onboarding. */
    open?: boolean
    /** Preferred side of the trigger. */
    placement?: FwTooltipPlacement
    /** Size of the icon trigger. */
    size?: FwTooltipSize
    /** The bubble's text (translated): one or two short sentences. The `content` slot replaces it. With `truncate`, defaults to the trigger's own text. */
    text?: string
    /** The default slot is one line of text cut off with an ellipsis, and the bubble opens only while it is actually cut off. */
    truncate?: boolean
}
