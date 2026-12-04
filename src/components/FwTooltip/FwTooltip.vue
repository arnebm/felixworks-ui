<template>
    <span
        ref="root"
        class="fw-tooltip"
        :class="[`fw-tooltip-${size}`, { 'fw-tooltip-icon': icon, 'fw-tooltip-truncate': truncate && !icon }]"
        @pointerenter="onPointerEnter"
        @pointerleave="onPointerLeave"
        @pointerdown="onPointerDown"
        @focusin="onFocusIn"
        @focusout="onFocusOut"
        @click="onClick"
    >
        <button
            v-if="icon"
            ref="button"
            type="button"
            class="fw-tooltip-button"
            :aria-label="label || undefined"
            :aria-describedby="tipId"
        >
            <FwIcon
                class="fw-tooltip-button-icon"
                :name="icon"
                :size="size"
            />
        </button>
        <span
            v-else-if="truncate"
            ref="trigger"
            class="fw-tooltip-trigger fw-tooltip-truncate-text"
            :tabindex="cut ? 0 : undefined"
            :aria-describedby="cut ? tipId : undefined"
        ><slot /></span>
        <span
            v-else
            ref="trigger"
            class="fw-tooltip-trigger"
            :class="{ 'fw-tooltip-trigger-focusable': ownFocus }"
            :tabindex="ownFocus ? 0 : undefined"
            :aria-describedby="ownFocus ? tipId : undefined"
        ><slot /></span>
        <Teleport to="body">
            <Transition name="fw-tooltip">
                <span
                    v-show="visible"
                    :id="tipId"
                    ref="bubble"
                    class="fw-tooltip-bubble"
                    :class="`fw-tooltip-bubble-${side}`"
                    role="tooltip"
                    :data-theme="theme"
                    :style="{ top: `${position.top}px`, left: `${position.left}px`, '--fw-tooltip-arrow-x': `${position.arrow}px` }"
                    @pointerenter="onBubbleEnter"
                    @pointerleave="onPointerLeave"
                >
                    <span class="fw-tooltip-content"><slot name="content">{{ bubbleText }}</slot></span>
                    <span
                        class="fw-tooltip-arrow"
                        aria-hidden="true"
                    ></span>
                </span>
            </Transition>
        </Teleport>
    </span>
</template>

<script lang="ts" setup>
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, useId, useTemplateRef, watch } from 'vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import { isDev } from '../../utils/env'

import type { FwTooltipPlacement, FwTooltipProps } from './FwTooltip.types'

const props = withDefaults(defineProps<FwTooltipProps>(), {
    delay: 120,
    icon: undefined,
    label: '',
    open: false,
    placement: 'top',
    size: 'md',
    text: '',
    truncate: false,
})

defineSlots<{
    /** The trigger: a focusable element (a button, a link), or plain text with `truncate`. Not used with `icon`. */
    'default'?(): unknown
    /** The bubble's content. Replaces `text`. Text only: never links or buttons. */
    'content'?(): unknown
}>()

const EDGE = 16
const ARROW_INSET = 12
const HIDE_GRACE = 100
const TOUCH_WINDOW = 800
const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'

const tipId = `fw-tooltip-${useId()}`
const root = useTemplateRef<HTMLElement>('root')
const button = useTemplateRef<HTMLButtonElement>('button')
const trigger = useTemplateRef<HTMLElement>('trigger')
const bubble = useTemplateRef<HTMLElement>('bubble')

const shown = ref(false)
const cut = ref(false)
const ownFocus = ref(false)
const triggerText = ref('')
const theme = ref<string>()
const side = ref<FwTooltipPlacement>(props.placement)
const position = ref({ top: 0, left: 0, arrow: 0 })

const truncating = computed(() => props.truncate && !props.icon)
const bubbleText = computed(() => props.text || (truncating.value ? triggerText.value : ''))
const visible = computed(() => props.open || (shown.value && (!truncating.value || cut.value)))

let showTimer: ReturnType<typeof setTimeout> | undefined
let hideTimer: ReturnType<typeof setTimeout> | undefined
let touchAt = -Infinity
let focused = false
let described: HTMLElement | null = null
let resizeObserver: ResizeObserver | undefined

function clearTimers() {
    clearTimeout(showTimer)
    clearTimeout(hideTimer)
}

function measure() {
    if (!truncating.value || !trigger.value) return
    cut.value = trigger.value.scrollWidth > trigger.value.clientWidth
    triggerText.value = trigger.value.textContent?.trim() ?? ''
}

function show(now: boolean) {
    clearTimers()
    measure()
    if (now || props.delay <= 0) shown.value = true
    else showTimer = setTimeout(() => (shown.value = true), props.delay)
}

function hide() {
    clearTimers()
    shown.value = false
}

function recentTouch() {
    return performance.now() - touchAt < TOUCH_WINDOW
}

function onPointerDown(event: PointerEvent) {
    touchAt = event.pointerType === 'touch' ? performance.now() : -Infinity
}

function onPointerEnter(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    show(false)
}

function onBubbleEnter(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    clearTimeout(hideTimer)
}

function onPointerLeave(event: PointerEvent) {
    if (event.pointerType === 'touch' || focused) return
    clearTimeout(showTimer)
    hideTimer = setTimeout(hide, HIDE_GRACE)
}

function onFocusIn() {
    focused = true
    if (recentTouch()) return
    show(true)
}

function onFocusOut(event: FocusEvent) {
    if (root.value?.contains(event.relatedTarget as Node | null)) return
    focused = false
    hide()
}

function onClick() {
    if (!recentTouch()) return
    if (shown.value) hide()
    else show(true)
}

function onDocumentKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !shown.value) return
    event.stopPropagation()
    hide()
}

function onDocumentPointerDown(event: PointerEvent) {
    const target = event.target as Node
    if (root.value?.contains(target) || bubble.value?.contains(target)) return
    hide()
}

function anchor(): HTMLElement | null {
    return button.value ?? root.value
}

function place() {
    const target = anchor()
    const el = bubble.value
    if (!target || !el) return
    const rect = target.getBoundingClientRect()
    const width = el.offsetWidth
    const height = el.offsetHeight
    const viewWidth = document.documentElement.clientWidth || window.innerWidth
    const viewHeight = window.innerHeight
    const above = rect.top
    const below = viewHeight - rect.bottom
    let next = props.placement
    if (next === 'top' && above - height < EDGE && below > above) next = 'bottom'
    else if (next === 'bottom' && below - height < EDGE && above > below) next = 'top'
    const center = rect.left + rect.width / 2
    const left = Math.min(Math.max(center - width / 2, EDGE), Math.max(EDGE, viewWidth - EDGE - width))
    side.value = next
    position.value = {
        top: next === 'top' ? rect.top - height : rect.bottom,
        left,
        arrow: Math.min(Math.max(center - left, ARROW_INSET), Math.max(ARROW_INSET, width - ARROW_INSET)),
    }
}

function follow() {
    if (visible.value) place()
}

function listen(on: boolean) {
    if (on) {
        document.addEventListener('keydown', onDocumentKeydown, true)
        document.addEventListener('pointerdown', onDocumentPointerDown, true)
        window.addEventListener('scroll', follow, true)
        window.addEventListener('resize', follow)
        return
    }
    document.removeEventListener('keydown', onDocumentKeydown, true)
    document.removeEventListener('pointerdown', onDocumentPointerDown, true)
    window.removeEventListener('scroll', follow, true)
    window.removeEventListener('resize', follow)
}

function describe() {
    if (props.icon || truncating.value || !trigger.value) {
        undescribe()
        ownFocus.value = false
        return
    }
    const focusable = trigger.value.querySelector<HTMLElement>(FOCUSABLE)
    if (focusable !== described) undescribe()
    if (focusable) {
        const ids = (focusable.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean)
        if (!ids.includes(tipId)) focusable.setAttribute('aria-describedby', [...ids, tipId].join(' '))
        described = focusable
    }
    ownFocus.value = !focusable
}

function undescribe() {
    if (!described) return
    const ids = (described.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(id => id && id !== tipId)
    if (ids.length) described.setAttribute('aria-describedby', ids.join(' '))
    else described.removeAttribute('aria-describedby')
    described = null
}

watch(visible, async (on) => {
    listen(on)
    if (!on) return
    theme.value = root.value?.closest<HTMLElement>('[data-theme]')?.dataset.theme
    await nextTick()
    place()
}, { flush: 'post' })

watch(() => props.placement, follow)

onMounted(() => {
    describe()
    measure()
    if (truncating.value && trigger.value && typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(measure)
        resizeObserver.observe(trigger.value)
    }
    if (visible.value) {
        listen(true)
        theme.value = root.value?.closest<HTMLElement>('[data-theme]')?.dataset.theme
        void nextTick(place)
    }
    if (isDev() && props.icon && !props.label) {
        console.warn('[FwTooltip] An icon trigger needs a label: its accessible name.')
    }
})

onUpdated(describe)

onBeforeUnmount(() => {
    clearTimers()
    listen(false)
    undescribe()
    resizeObserver?.disconnect()
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-tooltip {
    --fw-tooltip-footprint: var(--size-icon-md);

    display: inline-flex;
    vertical-align: middle;

    &.fw-tooltip-sm {
        --fw-tooltip-footprint: var(--size-icon-sm);
    }

    &.fw-tooltip-truncate {
        display: block;
        min-width: 0;
        max-width: 100%;
    }
}

.fw-tooltip-trigger {
    display: inline-flex;
}

.fw-tooltip-trigger-focusable {
    border-radius: var(--radius-sm);

    @include focus-ring;
}

.fw-tooltip-truncate-text {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    border-radius: var(--radius-sm);

    @include focus-ring;
}

.fw-tooltip-button {
    display: inline-grid;
    flex: none;
    place-items: center;
    width: var(--size-control-sm);
    height: var(--size-control-sm);
    margin: calc((var(--size-control-sm) - var(--fw-tooltip-footprint)) / -2);
    padding: 0;
    color: var(--color-text-muted);
    background: transparent;
    border: 0;
    border-radius: var(--radius-circle);
    cursor: pointer;

    &:hover {
        color: var(--color-text-default);
        background: var(--color-bg-default-hover);
    }

    &:focus-visible {
        color: var(--color-text-default);
    }

    @include focus-ring;
}

.fw-tooltip-bubble {
    position: fixed;
    z-index: var(--tooltip-z-index);
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    width: max-content;
    max-width: min(var(--tooltip-max-width), calc(100vw - 2 * var(--space-4)));
    pointer-events: auto;

    &.fw-tooltip-bubble-bottom {
        flex-direction: column-reverse;
    }
}

.fw-tooltip-content {
    padding: var(--space-4);
    font: var(--type-body-md);
    color: var(--color-text-default-on-inverse);
    text-align: start;
    overflow-wrap: break-word;
    background: var(--color-bg-inverse);
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-tooltip);
}

.fw-tooltip-arrow {
    flex: none;
    width: var(--space-3);
    height: var(--space-2);
    margin-top: calc(var(--border-width-1) * -1);
    background: var(--color-bg-inverse);
    clip-path: polygon(0 0, 100% 0, 50% 100%);
    transform: translateX(calc(var(--fw-tooltip-arrow-x, 50%) - 50%));

    .fw-tooltip-bubble-bottom & {
        margin: 0 0 calc(var(--border-width-1) * -1);
        clip-path: polygon(50% 0, 100% 100%, 0 100%);
    }
}

@include motion {
    .fw-tooltip-button {
        transition:
            background-color var(--motion-duration-fast) var(--motion-easing-standard),
            color var(--motion-duration-fast) var(--motion-easing-standard);
    }

    .fw-tooltip-button-icon {
        transition: transform var(--motion-duration-fast) var(--motion-easing-enter);
    }

    .fw-tooltip-button:hover .fw-tooltip-button-icon {
        transform: scale(1.14);
    }

    .fw-tooltip-button:active .fw-tooltip-button-icon {
        transform: scale(0.94);
    }

    .fw-tooltip-enter-active {
        transition:
            opacity var(--motion-duration-fast) var(--motion-easing-enter),
            translate var(--motion-duration-fast) var(--motion-easing-enter);
    }

    .fw-tooltip-leave-active {
        transition: opacity var(--motion-duration-fast) var(--motion-easing-exit);
    }

    .fw-tooltip-enter-from {
        opacity: 0;
        translate: 0 var(--space-1);

        &.fw-tooltip-bubble-bottom {
            translate: 0 calc(var(--space-1) * -1);
        }
    }

    .fw-tooltip-leave-to {
        opacity: 0;
    }
}

@media (forced-colors: active) {
    .fw-tooltip-content {
        border: var(--border-width-1) solid CanvasText;
    }

    .fw-tooltip-arrow {
        forced-color-adjust: none;
        background: CanvasText;
    }
}
</style>
