import type { FwRouteLocation } from '../../utils/router'

/**
 * The status, shown by the edge, the icon and the countdown line:
 * - `success`: something was saved or done (check-circle).
 * - `danger`: something failed (warning-circle). Announced at once (`role="alert"`).
 * - `info`: neutral news (info).
 * - `warning`: done, but look at something (warning).
 */
export type FwToastVariant = 'danger' | 'info' | 'success' | 'warning'

/** Why a toast closed: its time ran out, the close button or Escape, or the action button. */
export type FwToastCloseReason = 'action' | 'close' | 'timeout'

/** The `id` of a toast in a stack. */
export type FwToastId = number | string

export interface FwToastProps {
    /** Label of the action button (translated), e.g. "Bekijken" or "Ongedaan maken". A toast with an action never closes by itself. */
    actionLabel?: string
    /** Route the action button goes to, like FwButton `to`. Without it the action only emits `action`. */
    actionTo?: FwRouteLocation
    /** Accessible name of the close button (translated), e.g. "Sluiten". */
    closeLabel: string
    /** Milliseconds until it closes by itself; the countdown line shows what is left. Hover and focus pause it. `0` keeps it until it is closed. Ignored with an action. */
    duration?: number
    /** The toast is its own live region: `role="status"`, or `role="alert"` for `danger`. FwToastStack turns it off: it announces through regions that exist before the toast. */
    live?: boolean
    /** The message (translated). The default slot replaces it. */
    message?: string
    /** A short heading above the message (translated). */
    title?: string
    /** success (default), danger, info or warning. */
    variant?: FwToastVariant
}

/** One toast in FwToastStack: the FwToast props it passes on, plus an `id`. */
export interface FwToastItem {
    /** See FwToast `actionLabel`. */
    actionLabel?: string
    /** See FwToast `actionTo`. */
    actionTo?: FwRouteLocation
    /** See FwToast `duration`; 5000 when left out. */
    duration?: number
    /** Unique within the stack; `dismiss` and `action` return it. */
    id: FwToastId
    /** The message (translated). */
    message: string
    /** See FwToast `title`. */
    title?: string
    /** See FwToast `variant`. */
    variant?: FwToastVariant
}

/** bottom: centred at the bottom, the newest lowest. top: centred at the top, the newest highest. */
export type FwToastStackPosition = 'bottom' | 'top'

export interface FwToastStackProps {
    /** Name of the region that holds the toasts (translated), e.g. "Meldingen". */
    ariaLabel: string
    /** Accessible name of every close button (translated), e.g. "Sluiten". */
    closeLabel: string
    /** In place instead of fixed to the screen: for documentation and previews. */
    inline?: boolean
    /** bottom (default) or top. */
    position?: FwToastStackPosition
    /** The toasts in the order they came in. Remove one on `dismiss`; `useToasts()` does that for you. */
    toasts: readonly FwToastItem[]
}

/** A toast to show with `useToasts().show()`: an FwToastItem whose `id` is made for you when left out. */
export type FwToastInput = Omit<FwToastItem, 'id'> & { id?: FwToastId }

export interface FwToastQueueOptions {
    /** The most toasts at once; a new one pushes out the oldest. No limit when left out. */
    max?: number
}
