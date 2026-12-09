import type { FwRouteLocation } from '../../utils/router'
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
 * - `subtle`: beige on a card (a raised blue on Blue), the primary colours on hover: a small action that opens something of the card.
 */
export type FwButtonVariant =
  | 'accent'
  | 'clear'
  | 'danger'
  | 'dark'
  | 'outline'
  | 'primary'
  | 'secondary'
  | 'subtle'
  | 'success'
  | 'tertiary'
  | 'text'

/** Colour of a pressed icon-only toggle. */
export type FwButtonPressedTone = 'danger'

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
    /** An accent dot on the left icon, which switches to its fill weight: something on the other side needs attention. Needs `iconLeft`. */
    indicator?: boolean
    /** What the dot means (translated), read after the label, e.g. "5 van 8 ingeschreven". The dot itself is not read out. */
    indicatorLabel?: string
    /** Visible label (translated). The default slot replaces it. */
    label?: string
    /** Busy: a centred spinner replaces the content (the width stays), clicks are blocked, focus stays. */
    loading?: boolean
    /** Text read out while loading (translated), e.g. "Bezig met opslaan". */
    loadingLabel?: string
    /** Toggle button: sets `aria-pressed`. Leave it out for a normal button. With a label it shows the pressed fill; icon-only it has no pressed fill and its icon turns to the fill weight while pressed. */
    pressed?: boolean
    /** Colour of an icon-only toggle's icon while pressed: `danger` for a favourite heart. Leave it out to keep the variant's colour. */
    pressedTone?: FwButtonPressedTone
    /** `rel` of the link. Only with `href`. */
    rel?: string
    /** `sm` = 32px high, `md` = 40px. Use `md` on touch screens. */
    size?: FwButtonSize
    /** `target` of the link. Only with `href`. */
    target?: string
    /** Route to go to: with vue-router in the app it renders a link that navigates through the router (no page load, middle-click still opens a tab). Without the router a string `to` is a plain `href`. Wins over `href`. */
    to?: FwRouteLocation
    /** Native button type. Ignored with `href` or `to`. */
    type?: 'button' | 'reset' | 'submit'
    /** Look and emphasis. */
    variant?: FwButtonVariant
}
