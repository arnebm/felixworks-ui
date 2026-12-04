import type { FwIconWeight } from '../FwIcon/FwIcon.types'
import type { PhosphorIconName } from '../FwIcon/phosphor-icons'

/**
 * The side of the trigger the panel opens on, and how it lines up with the trigger: `-start` with its left edge,
 * `-end` with its right edge (top edge and bottom edge for `left` and `right`), no suffix centred.
 */
export type FwPopoverPlacement =
  | 'bottom'
  | 'bottom-end'
  | 'bottom-start'
  | 'left'
  | 'left-end'
  | 'left-start'
  | 'right'
  | 'right-end'
  | 'right-start'
  | 'top'
  | 'top-end'
  | 'top-start'

/** `click`: the trigger opens and closes it, for menus and small forms. `hover`: pointer and keyboard focus show it, for read-only extra information. */
export type FwPopoverTrigger = 'click' | 'hover'

/** One row of a menu popover. */
export interface FwPopoverItem {
    /** Destructive action (delete, remove): label and icon in the danger colour. */
    danger?: boolean
    /** Small muted line under the label (translated). */
    description?: string
    /** Shown but not available: dimmed, still reachable with the arrow keys, does nothing (`aria-disabled`). */
    disabled?: boolean
    /** Group caption above this row (translated). A heading starts a new group: a divider above it, except at the top. */
    heading?: string
    /** Phosphor icon before the label, 24px. */
    icon?: PhosphorIconName
    /** Weight of the icon: `fill` for status icons. */
    iconWeight?: FwIconWeight
    /** Emitted with `select`. Unique in the list. */
    key: string
    /** Visible label (translated). */
    label: string
    /** A divider above this row, without a heading. */
    separator?: boolean
}

export interface FwPopoverProps {
    /** Accessible name of the panel (translated), e.g. "Acties". Required for `click`: the panel has no visible title. */
    ariaLabel?: string
    /** Show an arrow on the panel edge, pointing at the middle of the trigger. */
    arrow?: boolean
    /** Close after a menu row was chosen, and give the focus back to the trigger. */
    closeOnSelect?: boolean
    /** Never opens; an open panel closes. The trigger itself stays as it is. */
    disabled?: boolean
    /** Rows of a menu (`click` only). Leave it out and use the default slot for free content. */
    items?: FwPopoverItem[]
    /** Where the panel opens. It flips to the other side when there is no room and slides along the screen edge. */
    placement?: FwPopoverPlacement
    /** What opens it: `click` (default) or `hover` (pointer and keyboard focus). */
    trigger?: FwPopoverTrigger
}
