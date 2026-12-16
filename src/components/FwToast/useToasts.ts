import { computed, ref } from 'vue'

import type { ComputedRef } from 'vue'
import type { FwToastId, FwToastInput, FwToastItem, FwToastQueueOptions } from './FwToast.types'

export interface FwToastQueue {
    /** Removes every toast. */
    clear(): void
    /** Removes one toast. Wire it to FwToastStack's `dismiss`. */
    dismiss(id: FwToastId): void
    /** Adds a toast at the end and returns its id. A toast with the id of one already shown replaces it. */
    show(toast: FwToastInput): FwToastId
    /** The toasts in the order they came in. Pass them to FwToastStack's `toasts`. */
    toasts: ComputedRef<readonly FwToastItem[]>
}

/**
 * A queue of toasts for FwToastStack. Each call makes a new queue, so the app decides where it lives: create one in a
 * module of its own and import it where toasts are shown, with the stack once in the app's root.
 */
export function useToasts(options: FwToastQueueOptions = {}): FwToastQueue {
    const items = ref<FwToastItem[]>([])
    let next = 0

    function dismiss(id: FwToastId) {
        items.value = items.value.filter(toast => toast.id !== id)
    }

    function show(toast: FwToastInput): FwToastId {
        const id = toast.id ?? `fw-toast-${++next}`
        const list = [...items.value.filter(item => item.id !== id), { ...toast, id }]
        items.value = options.max && list.length > options.max ? list.slice(-options.max) : list
        return id
    }

    function clear() {
        items.value = []
    }

    return { clear, dismiss, show, toasts: computed(() => items.value) }
}
