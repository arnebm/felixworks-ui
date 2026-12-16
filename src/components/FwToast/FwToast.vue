<template>
    <div
        ref="root"
        class="toast show fw-toast"
        :class="[`fw-toast-${variant}`, { 'fw-toast-paused': paused }]"
        :role="live ? (variant === 'danger' ? 'alert' : 'status') : undefined"
        :aria-live="live ? (variant === 'danger' ? 'assertive' : 'polite') : undefined"
        :aria-atomic="live ? 'true' : undefined"
        :style="timed ? { '--fw-toast-duration': `${duration}ms` } : undefined"
        @mouseenter="hovered = true"
        @mouseleave="hovered = false"
        @focusin="focused = true"
        @focusout="onFocusout"
        @keydown.esc="close('close')"
    >
        <FwIcon
            class="fw-toast-icon"
            :name="icons[variant]"
        />
        <div class="fw-toast-text">
            <div
                v-if="title"
                class="fw-toast-title"
            >
                {{ title }}
            </div>
            <div class="fw-toast-message">
                <slot>{{ message }}</slot>
            </div>
        </div>
        <FwButton
            v-if="actionLabel"
            class="fw-toast-button fw-toast-action"
            variant="text"
            size="sm"
            :label="actionLabel"
            :to="actionTo"
            @click="onAction"
        />
        <FwButton
            class="fw-toast-button fw-toast-close"
            variant="text"
            size="sm"
            :aria-label="closeLabel"
            @click="close('close')"
        >
            <template #icon-left>
                <FwIcon name="x" />
            </template>
        </FwButton>
        <span
            v-if="timed"
            :key="run"
            class="fw-toast-timer"
            aria-hidden="true"
        ></span>
    </div>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import FwButton from '../FwButton/FwButton.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import { isDev } from '../../utils/env'

import type { FwToastCloseReason, FwToastProps, FwToastVariant } from './FwToast.types'
import type { PhosphorIconName } from '../FwIcon/phosphor-icons'

const props = withDefaults(defineProps<FwToastProps>(), {
    actionLabel: undefined,
    actionTo: undefined,
    duration: 5000,
    live: true,
    message: '',
    title: undefined,
    variant: 'success',
})

const emit = defineEmits<{
    /** The action button was used. The toast then closes with reason `action`. */
    action: [event: MouseEvent]
    /** The toast wants to go: remove it. `timeout` when its time ran out, `close` for the button or Escape, `action` after the action. */
    close: [reason: FwToastCloseReason]
}>()

const slots = defineSlots<{
    /** The message. Replaces `message`. */
    'default'?(): unknown
}>()

const icons: Record<FwToastVariant, PhosphorIconName> = {
    danger: 'warning-circle',
    info: 'info',
    success: 'check-circle',
    warning: 'warning',
}

// The countdown. Hover and keyboard focus stop it and it goes on with the time that was left (WCAG 2.2.1).
// A toast with an action never closes by itself: the action needs all the time someone wants.
const timed = computed(() => props.duration > 0 && !props.actionLabel)
const hovered = ref(false)
const focused = ref(false)
const paused = computed(() => hovered.value || focused.value)
const run = ref(0)
let remaining = 0
let startedAt = 0
let timer: ReturnType<typeof setTimeout> | undefined

function start() {
    if (!timed.value || paused.value || timer !== undefined) return
    startedAt = Date.now()
    timer = setTimeout(() => {
        timer = undefined
        close('timeout')
    }, remaining)
}

function stop() {
    if (timer === undefined) return
    clearTimeout(timer)
    timer = undefined
    remaining = Math.max(0, remaining - (Date.now() - startedAt))
}

function reset() {
    stop()
    remaining = props.duration
    run.value++
    start()
}

function close(reason: FwToastCloseReason) {
    stop()
    emit('close', reason)
}

function onAction(event: MouseEvent) {
    emit('action', event)
    close('action')
}

const root = useTemplateRef<HTMLElement>('root')

function onFocusout(event: FocusEvent) {
    focused.value = Boolean(root.value?.contains(event.relatedTarget as Node | null))
}

watch(paused, isPaused => (isPaused ? stop() : start()))
watch(() => [props.duration, props.actionLabel], reset)

onMounted(() => {
    reset()
    if (isDev() && !props.closeLabel) {
        console.warn('[FwToast] The close button needs a closeLabel.')
    }
    if (isDev() && !props.message && !slots.default) {
        console.warn('[FwToast] A toast needs a message.')
    }
})

onBeforeUnmount(stop)
</script>

<style lang="scss">
@use '../../tokens' as *;

// `.toast.fw-toast`: Bootstrap's .toast sets the same variables, so this has to win whatever the CSS order.
.toast.fw-toast {
    --bs-toast-max-width: var(--toast-width);
    --bs-toast-bg: var(--color-bg-inverse);
    --bs-toast-color: var(--color-text-default-on-inverse);
    --bs-toast-border-width: 0;
    --bs-toast-border-radius: var(--radius-sm) var(--radius-md) var(--radius-md) var(--radius-sm);
    --bs-toast-box-shadow: none;
    --bs-toast-font-size: var(--type-body-md-size);

    // The status colour: the edge, the icon and the countdown line.
    --fw-toast-status: var(--color-bg-success);

    position: relative;
    display: flex;
    gap: var(--space-2);
    align-items: flex-start;
    min-height: var(--size-control-lg);
    padding: var(--space-2) var(--space-2) var(--space-2) calc(var(--toast-edge-width) + var(--space-4));
    overflow: hidden;
    font: var(--type-body-md);

    &::before {
        position: absolute;
        inset: 0 auto 0 0;
        width: var(--toast-edge-width);
        content: '';
        background: var(--fw-toast-status);
    }

    &.fw-toast-danger {
        --fw-toast-status: var(--color-bg-danger);
    }

    &.fw-toast-info {
        --fw-toast-status: var(--color-bg-info);
    }

    &.fw-toast-warning {
        --fw-toast-status: var(--color-bg-warning);
    }
}

// 24px icon, centred on the first line of text (and on the 32px buttons).
.fw-toast-icon {
    margin-block: var(--space-1);
    color: var(--fw-toast-status);
}

.fw-toast-text {
    flex: 1 1 auto;
    min-width: 0;
    padding-block: var(--space-1-5);
    overflow-wrap: anywhere;
}

.fw-toast-title {
    font: var(--type-label-md);
}

// FwButton `text` in the toast's text colour: no hover fill on the dark toast, a 1px frame instead (as in the app),
// and the focus ring for dark surfaces. Five classes, so it wins over FwButton's variants whatever the CSS order.
.toast.fw-toast .btn.fw-button.fw-toast-button {
    --bs-btn-color: var(--color-text-default-on-inverse);
    --bs-btn-hover-color: var(--color-text-default-on-inverse);
    --bs-btn-active-color: var(--color-text-default-on-inverse);
    --bs-btn-hover-bg: transparent;
    --bs-btn-active-bg: transparent;
    --bs-btn-hover-border-color: currentcolor;
    --bs-btn-active-border-color: currentcolor;

    flex: none;

    // The text variant drops its height next to copy; here the action lines up with the 32px close button.
    min-height: var(--size-control-sm);

    @include focus-ring($color: var(--color-border-default-focus-on-inverse));
}

// The countdown line runs out from right to left. Without motion it isn't drawn; the time still runs and pauses.
.fw-toast-timer {
    position: absolute;
    inset: auto 0 0;
    display: none;
    height: var(--toast-edge-width);
    pointer-events: none;
    background: var(--fw-toast-status);
    transform-origin: left;
}

@include motion {
    .fw-toast-timer {
        display: block;
        animation: fw-toast-countdown var(--fw-toast-duration) linear forwards;

        .fw-toast-paused & {
            animation-play-state: paused;
        }
    }
}

@keyframes fw-toast-countdown {
    from {
        transform: scaleX(1);
    }

    to {
        transform: scaleX(0);
    }
}

// High contrast drops the fill: a frame around the toast, the edge and the line in the text colour.
@media (forced-colors: active) {
    .toast.fw-toast {
        --bs-toast-border-width: var(--border-width-1);
        --bs-toast-border-color: CanvasText;

        &::before {
            forced-color-adjust: none;
            background: CanvasText;
        }
    }

    .fw-toast-timer {
        forced-color-adjust: none;
        background: CanvasText;
    }
}
</style>
