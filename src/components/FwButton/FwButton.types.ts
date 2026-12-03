import type { PhosphorIconName } from '../FwIcon/phosphor-icons'

/**
 * - `primary`: the main action of a view, one per view.
 * - `secondary`: a second positive action (Plaatsen).
 * - `tertiary`: neutral actions (Bekijken).
 * - `dark`: export-type actions, on the beige wall.
 * - `accent`: Cancel in modals.
 * - `danger`: destructive actions, confirmed in a modal.
 * - `success`: confirm actions.
 * - `clear`: low emphasis, no fill, in the accent text colour.
 * - `text`: no fill, underlined, in the text colour: inline actions and icon buttons in rows and cards.
 * - `outline`: no fill, a 1px frame in the text colour.
 */
export type FwButtonVariant =
  | 'accent'
  | 'clear'
  | 'danger'
  | 'dark'
  | 'outline'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'tertiary'
  | 'text'

/** `sm` = 32px, `md` = 40px. */
export type FwButtonSize = 'md' | 'sm'

export interface FwButtonProps {
    /** Accessible name (translated). Required for an icon-only button; leave it out when the button has a visible label. */
    ariaLabel?: string
    /** Full width of its container. */
    block?: boolean
    /** Disables the button: greyed out, skipped by Tab, no click. A disabled link loses its `href`. */
    disabled?: boolean
    /** Renders an `<a>` instead of a `<button>`. */
    href?: string
    /** Phosphor icon before the label. */
    iconLeft?: PhosphorIconName
    /** Phosphor icon after the label. */
    iconRight?: PhosphorIconName
    /** Visible label (translated). The default slot replaces it. */
    label?: string
    /** Busy: a centred spinner replaces the content (the width stays), clicks are blocked, focus stays. */
    loading?: boolean
    /** Text read out while loading (translated), e.g. "Bezig met opslaan". */
    loadingLabel?: string
    /** Toggle button: sets `aria-pressed`. Leave it out for a normal button. */
    pressed?: boolean
    /** `rel` of the link. Only with `href`. */
    rel?: string
    /** `sm` = 32px high, `md` = 40px. Use `md` on touch screens. */
    size?: FwButtonSize
    /** `target` of the link. Only with `href`. */
    target?: string
    /** Native button type. Ignored with `href`. */
    type?: 'button' | 'reset' | 'submit'
    /** Look and emphasis. */
    variant?: FwButtonVariant
}
