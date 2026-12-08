import { autoUpdate, computePosition, flip, offset, shift } from '@floating-ui/dom'
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

import type { Ref } from 'vue'
import type { FwDropdownListPlacement } from '../components/FwDropdownList/FwDropdownList.types'

interface PopupParts {
    /** The edge of the field the popup lines up with: `start` (default) or `end`. */
    align?: () => 'end' | 'start'
    /** The field against which the popup opens. */
    anchor: () => Element | null | undefined
    /** The gap between the field and the popup, as a CSS custom property holding a length (a token such as `--space-1`). None by default. */
    gap?: string
    /** The popup panel: the element that is positioned. Its rendered size, max-height included, decides the side. */
    popup: () => HTMLElement | null | undefined
    /** Everything that belongs to the field: a press or focus outside it closes the popup. */
    root: () => HTMLElement | null | undefined
}

/** A length token in px: `0.25rem` → 4 (at a 16px root), `8px` → 8. */
function tokenPx(el: Element, name: string): number {
    const value = getComputedStyle(el).getPropertyValue(name).trim()
    const size = Number.parseFloat(value) || 0
    return value.endsWith('rem') ? size * (Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) : size
}

/**
 * A popup under a field, placed with Floating UI. Call it in `setup`. While `open` is true the popup is
 * `position: fixed` against the field, so no `overflow: hidden` around the field clips it: below the field, or above
 * when there is no room below and more above (`placement`), slid along the screen edge (`space-2` from it), and
 * following the field while anything scrolls or resizes. It sets `--fw-popup-anchor-width` on the popup (the field's
 * width) for popups as wide as their field. A press outside `root` closes it; bind `onFocusout` to the root, so focus
 * leaving the field closes it too.
 *
 * The popup stays where it is in the DOM (not moved to `<body>`), so the wall's `data-theme` and the field's surface
 * still apply to it.
 */
export function usePopup(open: Ref<boolean>, parts: PopupParts) {
    const placement = ref<FwDropdownListPlacement>('below')
    let stopUpdates: (() => void) | undefined

    async function place() {
        const anchor = parts.anchor()
        const popup = parts.popup()
        if (!anchor || !popup || !open.value) return
        const align = parts.align?.() ?? 'start'
        const { x, y, placement: side } = await computePosition(anchor, popup, {
            strategy: 'fixed',
            placement: `bottom-${align}`,
            middleware: [
                offset(parts.gap ? tokenPx(popup, parts.gap) : 0),
                flip({ crossAxis: false, fallbackPlacements: [`top-${align}`] }),
                shift({ padding: tokenPx(popup, '--space-2') }),
            ],
        })
        if (!open.value) return
        // Over the stylesheet's `position: absolute` under the field, which holds until the first placement.
        Object.assign(popup.style, {
            position: 'fixed',
            inset: `${y}px auto auto ${x}px`,
        })
        popup.style.setProperty('--fw-popup-anchor-width', `${anchor.getBoundingClientRect().width}px`)
        placement.value = side.startsWith('top') ? 'above' : 'below'
    }

    function start() {
        const anchor = parts.anchor()
        const popup = parts.popup()
        if (!anchor || !popup) return
        stopUpdates = autoUpdate(anchor, popup, () => void place())
    }

    function stop() {
        stopUpdates?.()
        stopUpdates = undefined
    }

    function onOutside(event: PointerEvent) {
        if (!parts.root()?.contains(event.target as Node)) open.value = false
    }

    function onFocusout(event: FocusEvent) {
        const next = event.relatedTarget as Node | null
        if (open.value && !(next && parts.root()?.contains(next))) open.value = false
    }

    watch(open, (isOpen) => {
        if (isOpen) {
            void nextTick(start)
            document.addEventListener('pointerdown', onOutside, true)
        }
        else {
            stop()
            document.removeEventListener('pointerdown', onOutside, true)
        }
    }, { immediate: true })

    onBeforeUnmount(() => {
        stop()
        document.removeEventListener('pointerdown', onOutside, true)
    })

    return { onFocusout, placement }
}
