<template>
    <section
        class="toast-container fw-toast-stack"
        :class="[`fw-toast-stack-${position}`, { 'fw-toast-stack-inline': inline }]"
        :aria-label="ariaLabel"
    >
        <TransitionGroup
            ref="list"
            tag="ol"
            name="fw-toast-stack"
            class="fw-toast-stack-list"
        >
            <li
                v-for="toast in ordered"
                :key="toast.id"
                class="fw-toast-stack-item"
                :data-fw-toast-id="toast.id"
            >
                <div class="fw-toast-stack-inner">
                    <FwToast
                        :action-label="toast.actionLabel"
                        :action-to="toast.actionTo"
                        :close-label="closeLabel"
                        :duration="toast.duration ?? 5000"
                        :live="false"
                        :message="toast.message"
                        :title="toast.title"
                        :variant="toast.variant"
                        @action="emit('action', toast.id)"
                        @close="emit('dismiss', toast.id, $event)"
                    />
                </div>
            </li>
        </TransitionGroup>
        <!-- Announcements: two live regions that exist before any toast, so adding one is read out. -->
        <div
            class="visually-hidden"
            role="status"
            aria-live="polite"
        >
            <p
                v-for="toast in polite"
                :key="toast.id"
            >
                <span v-if="toast.title">{{ toast.title }}: </span>{{ toast.message }}
            </p>
        </div>
        <div
            class="visually-hidden"
            role="alert"
            aria-live="assertive"
        >
            <p
                v-for="toast in assertive"
                :key="toast.id"
            >
                <span v-if="toast.title">{{ toast.title }}: </span>{{ toast.message }}
            </p>
        </div>
    </section>
</template>

<script lang="ts" setup>
import { computed, nextTick, useTemplateRef, watch } from 'vue'
import FwToast from './FwToast.vue'

import type { FwToastCloseReason, FwToastId, FwToastStackProps } from './FwToast.types'

const props = withDefaults(defineProps<FwToastStackProps>(), {
    inline: false,
    position: 'bottom',
})

const emit = defineEmits<{
    /** The action button of a toast was used. `dismiss` follows. */
    action: [id: FwToastId]
    /** A toast wants to go: remove it from `toasts`. */
    dismiss: [id: FwToastId, reason: FwToastCloseReason]
}>()

// The newest sits nearest the edge of the screen: last at the bottom, first at the top.
const ordered = computed(() => (props.position === 'top' ? [...props.toasts].reverse() : props.toasts))
const polite = computed(() => props.toasts.filter(toast => toast.variant !== 'danger'))
const assertive = computed(() => props.toasts.filter(toast => toast.variant === 'danger'))

// When the toast that has focus goes, focus moves to the newest toast that is left instead of falling to the page.
const list = useTemplateRef<{ $el: HTMLElement }>('list')

watch(
    () => props.toasts.map(toast => String(toast.id)),
    (ids) => {
        const active = document.activeElement
        const item = active instanceof HTMLElement ? active.closest<HTMLElement>('.fw-toast-stack-item') : null
        if (!item || !list.value?.$el.contains(item) || ids.includes(item.dataset.fwToastId ?? '')) return
        void nextTick(() => {
            const newest = ids[ids.length - 1]
            const target = list.value?.$el.querySelector<HTMLElement>(`[data-fw-toast-id="${CSS.escape(newest ?? '')}"] .fw-toast-close`)
            target?.focus()
        })
    },
    { flush: 'pre' },
)
</script>

<style lang="scss">
@use '../../tokens' as *;

// On Bootstrap's .toast-container (its z-index), fixed to the screen and centred.
.toast-container.fw-toast-stack {
    --bs-toast-spacing: 0;

    position: fixed;
    left: 50%;
    width: var(--toast-width);
    max-width: calc(100vw - var(--space-4) * 2);
    transform: translateX(-50%);
}

.fw-toast-stack-bottom {
    bottom: calc(var(--space-6) + env(safe-area-inset-bottom, 0px));
}

.fw-toast-stack-top {
    top: calc(var(--space-6) + env(safe-area-inset-top, 0px));
}

.toast-container.fw-toast-stack-inline {
    position: relative;
    inset: auto;
    z-index: auto;
    max-width: 100%;
    transform: none;
}

.fw-toast-stack-list {
    display: flex;
    flex-direction: column;
    padding: 0;
    margin: 0;
    list-style: none;
}

// Each toast sits in a row that grows from 0 to its height, so the others slide aside instead of jumping.
.fw-toast-stack-item {
    display: grid;
    grid-template-rows: 1fr;
    pointer-events: auto;
}

.fw-toast-stack-inner {
    min-height: 0;

    .fw-toast-stack-bottom & {
        padding-top: var(--space-2);
    }

    .fw-toast-stack-top & {
        padding-bottom: var(--space-2);
    }
}

@include motion {
    .fw-toast-stack-enter-active,
    .fw-toast-stack-leave-active {
        transition:
            grid-template-rows var(--motion-duration-md) var(--motion-easing-enter),
            opacity var(--motion-duration-md) var(--motion-easing-standard),
            transform var(--motion-duration-md) var(--motion-easing-enter);

        .fw-toast-stack-inner {
            overflow: hidden;
        }
    }

    .fw-toast-stack-leave-active {
        transition-timing-function: var(--motion-easing-exit);
        transition-duration: var(--motion-duration-fast);
    }

    .fw-toast-stack-enter-from,
    .fw-toast-stack-leave-to {
        grid-template-rows: 0fr;
        opacity: 0;
    }

    .fw-toast-stack-bottom .fw-toast-stack-enter-from {
        transform: translateY(var(--space-4));
    }

    .fw-toast-stack-top .fw-toast-stack-enter-from {
        transform: translateY(calc(var(--space-4) * -1));
    }
}
</style>
