import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

import type { Ref } from 'vue'
import type { FwDropdownListPlacement } from '../components/FwDropdownList/FwDropdownList.types'

interface PopupParts {
    /** The field against which the popup opens. */
    anchor: () => Element | null | undefined
    /** The popup panel; its max-height counts when it measures the room. */
    popup: () => HTMLElement | null | undefined
    /** Everything that belongs to the field: a press or focus outside it closes the popup. */
    root: () => HTMLElement | null | undefined
}

/**
 * A popup under a field. Call it in `setup`. While `open` is true, a press outside `root` closes it, and on opening
 * it measures the room: `placement` is `above` when there is no room below and more above. Bind `onFocusout` to the
 * root, so focus leaving the field closes it too.
 */
export function usePopup(open: Ref<boolean>, parts: PopupParts) {
    const placement = ref<FwDropdownListPlacement>('below')

    function place() {
        const anchor = parts.anchor()
        const popup = parts.popup()
        if (!anchor || !popup) return
        const rect = anchor.getBoundingClientRect()
        const height = Math.min(popup.scrollHeight, Number.parseFloat(getComputedStyle(popup).maxHeight) || popup.scrollHeight)
        const below = window.innerHeight - rect.bottom
        placement.value = below < height && rect.top > below ? 'above' : 'below'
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
            void nextTick(place)
            document.addEventListener('pointerdown', onOutside, true)
        }
        else {
            document.removeEventListener('pointerdown', onOutside, true)
        }
    })

    onBeforeUnmount(() => document.removeEventListener('pointerdown', onOutside, true))

    return { onFocusout, placement }
}
