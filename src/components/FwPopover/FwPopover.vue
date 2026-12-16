<template>
    <div
        ref="root"
        class="fw-popover"
        :class="{ 'fw-popover-inline': inline }"
        @keydown.esc="onEscape"
        @focusin="onFocusIn"
        @focusout="onFocusOut"
        @pointerenter="onPointerEnter"
        @pointerleave="onPointerLeave"
    >
        <span
            v-if="!inline"
            ref="triggerEl"
            class="fw-popover-trigger"
            @click="onTriggerClick"
            @pointerdown="onTriggerPointerDown"
        >
            <slot
                name="trigger"
                :open="isOpen"
            />
        </span>
        <!-- A hover panel stays in the DOM while closed, so the trigger's aria-describedby always points at it. -->
        <div
            v-if="isOpen || isHover"
            v-show="isOpen"
            :id="panelId"
            ref="panel"
            class="fw-popover-panel popover"
            :class="[
                `fw-popover-${side}`,
                `bs-popover-${bootstrapSide[side]}`,
                { 'fw-popover-menu': isMenu, 'fw-popover-form-panel': isForm, 'fw-popover-with-arrow': arrow },
            ]"
            :role="role"
            :aria-label="isHover || isForm ? undefined : ariaLabel"
            :aria-labelledby="isForm ? titleId : undefined"
            :aria-describedby="isForm && description ? descriptionId : undefined"
            :tabindex="isHover ? undefined : -1"
            :style="inline ? undefined : panelStyle"
            @keydown="onPanelKeydown"
        >
            <span
                v-if="arrow && !inline"
                ref="arrowEl"
                class="fw-popover-arrow popover-arrow"
                :style="arrowStyle"
                aria-hidden="true"
            ></span>
            <div class="fw-popover-content">
                <template v-if="isMenu">
                    <template
                        v-for="(group, groupIndex) in groups"
                        :key="group.items[0].key"
                    >
                        <hr
                            v-if="groupIndex > 0"
                            class="fw-popover-divider"
                        >
                        <div
                            class="fw-popover-group"
                            :role="group.heading ? 'group' : 'none'"
                            :aria-label="group.heading"
                        >
                            <div
                                v-if="group.heading"
                                class="fw-popover-heading"
                                aria-hidden="true"
                            >
                                {{ group.heading }}
                            </div>
                            <button
                                v-for="item in group.items"
                                :key="item.key"
                                type="button"
                                role="menuitem"
                                tabindex="-1"
                                class="fw-popover-item"
                                :class="{ 'fw-popover-item-danger': item.danger, 'fw-popover-item-disabled': item.disabled }"
                                :aria-disabled="item.disabled ? 'true' : undefined"
                                @click="choose(item)"
                            >
                                <FwIcon
                                    v-if="item.icon"
                                    class="fw-popover-icon"
                                    :name="item.icon"
                                    :weight="item.iconWeight ?? 'regular'"
                                    size="md"
                                />
                                <span class="fw-popover-text">
                                    <span class="fw-popover-label">{{ item.label }}</span>
                                    <span
                                        v-if="item.description"
                                        class="fw-popover-description"
                                    >{{ item.description }}</span>
                                </span>
                            </button>
                        </div>
                    </template>
                </template>
                <form
                    v-else-if="isForm"
                    class="fw-popover-form"
                    novalidate
                    @submit.prevent="emit('submit')"
                >
                    <div class="fw-popover-form-header">
                        <p
                            :id="titleId"
                            class="fw-popover-form-title"
                        >
                            {{ title }}
                        </p>
                        <p
                            v-if="description"
                            :id="descriptionId"
                            class="fw-popover-form-description"
                        >
                            {{ description }}
                        </p>
                    </div>
                    <div
                        v-if="$slots.default"
                        class="fw-popover-form-fields"
                    >
                        <slot :close="closeAndReturn" />
                    </div>
                    <div
                        v-if="$slots.actions"
                        class="fw-popover-form-actions"
                    >
                        <slot
                            name="actions"
                            :close="closeAndReturn"
                        />
                    </div>
                </form>
                <slot
                    v-else
                    :close="closeAndReturn"
                />
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { arrow as arrowMiddleware, autoUpdate, computePosition, flip, offset, shift } from '@floating-ui/dom'
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, useId, useTemplateRef, watch } from 'vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import { isDev } from '../../utils/env'

import type { FwPopoverItem, FwPopoverProps } from './FwPopover.types'

type Side = 'bottom' | 'left' | 'right' | 'top'

const props = withDefaults(defineProps<FwPopoverProps>(), {
    arrow: false,
    ariaLabel: undefined,
    closeOnSelect: true,
    disabled: false,
    inline: false,
    items: () => [],
    placement: 'bottom-start',
    trigger: 'click',
})

const emit = defineEmits<{
    /** A menu row was chosen: its `key`. Not emitted for disabled rows. */
    select: [key: string]
    /** Form layout: the submit button or Enter in a field. The panel stays open: close it with `v-model:open` once saved. */
    submit: []
}>()

defineSlots<{
    /** The element that opens the panel, usually an FwButton. It must contain a focusable element. */
    trigger?: (props: { open: boolean }) => unknown
    /**
     * Free content, used when there are no `items`; with `title`, the form's fields. `close` closes the panel and gives
     * the focus back to the trigger.
     */
    default?: (props: { close: () => void }) => unknown
    /** Form layout: the buttons at the bottom, Annuleren first (calls `close`), then the primary action as `type="submit"`. */
    actions?: (props: { close: () => void }) => unknown
}>()

/** Open or closed. */
const open = defineModel<boolean>('open', { default: false })

const root = useTemplateRef<HTMLElement>('root')
const triggerEl = useTemplateRef<HTMLElement>('triggerEl')
const panel = useTemplateRef<HTMLElement>('panel')

const panelId = `fw-popover-${useId()}`
const titleId = `${panelId}-title`
const descriptionId = `${panelId}-description`
const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
const bootstrapSide: Record<Side, string> = { top: 'top', bottom: 'bottom', left: 'start', right: 'end' }

const isHover = computed(() => props.trigger === 'hover')
const isOpen = computed(() => props.inline || (open.value && !props.disabled))
const isMenu = computed(() => !isHover.value && props.items.length > 0)
const isForm = computed(() => !isHover.value && !isMenu.value && !!props.title)
const role = computed(() => (isHover.value ? 'tooltip' : isMenu.value ? 'menu' : 'dialog'))

// A heading or a separator starts a new group; groups are split by a divider.
const groups = computed(() => {
    const result: { heading?: string, items: FwPopoverItem[] }[] = []
    props.items.forEach((item, index) => {
        if (index === 0 || item.heading || item.separator) result.push({ heading: item.heading, items: [] })
        result[result.length - 1].items.push(item)
    })
    return result
})

// --- Opening and closing ------------------------------------------------------------------------

function setOpen(value: boolean) {
    if (value && props.disabled) return
    if (open.value !== value) open.value = value
}

function triggerTarget(): HTMLElement | null {
    return triggerEl.value?.querySelector<HTMLElement>(FOCUSABLE) ?? null
}

function closeAndReturn() {
    setOpen(false)
    triggerTarget()?.focus()
}

function onTriggerClick(event: MouseEvent) {
    if (isHover.value || props.disabled) return
    if ((event.target as Element).closest('[disabled], [aria-disabled="true"]')) return
    setOpen(!open.value)
}

// Touch has no hover: a tap shows or hides a hover panel.
function onTriggerPointerDown(event: PointerEvent) {
    if (isHover.value && event.pointerType === 'touch') setOpen(!open.value)
}

let closeTimer: ReturnType<typeof setTimeout> | undefined

function cancelClose() {
    clearTimeout(closeTimer)
    closeTimer = undefined
}

function onPointerEnter(event: PointerEvent) {
    if (!isHover.value || event.pointerType === 'touch') return
    cancelClose()
    setOpen(true)
}

// The pointer may cross the gap from the trigger to the panel (WCAG 1.4.13, hoverable): close a moment later.
function onPointerLeave(event: PointerEvent) {
    if (!isHover.value || event.pointerType === 'touch') return
    cancelClose()
    closeTimer = setTimeout(() => setOpen(false), tokenMs('--motion-duration-fast'))
}

function onFocusIn(event: FocusEvent) {
    if (isHover.value && triggerEl.value?.contains(event.target as Node)) setOpen(true)
}

// Focus that leaves the component (Tab past the panel, a click elsewhere) closes it.
function onFocusOut(event: FocusEvent) {
    const next = event.relatedTarget as Node | null
    if (open.value && next && !root.value?.contains(next)) setOpen(false)
}

// Esc closes the panel only: it stops here, so a modal around it stays open.
function onEscape(event: KeyboardEvent) {
    if (!isOpen.value) return
    event.preventDefault()
    event.stopPropagation()
    if (isHover.value) setOpen(false)
    else closeAndReturn()
}

function onOutsidePointerDown(event: Event) {
    if (root.value && !root.value.contains(event.target as Node)) setOpen(false)
}

function choose(item: FwPopoverItem) {
    if (item.disabled) return
    emit('select', item.key)
    if (props.closeOnSelect) closeAndReturn()
}

// Menu: Up and Down move over the rows (wrapping), Home and End go to the ends. Tab leaves the menu and closes it.
function onPanelKeydown(event: KeyboardEvent) {
    if (!isMenu.value) return
    if (event.key === 'Tab') {
        setOpen(false)
        return
    }
    const rows = [...(panel.value?.querySelectorAll<HTMLElement>('.fw-popover-item') ?? [])]
    const current = rows.indexOf(document.activeElement as HTMLElement)
    const keys: Record<string, number> = {
        ArrowDown: (current + 1) % rows.length,
        ArrowUp: current < 0 ? rows.length - 1 : (current - 1 + rows.length) % rows.length,
        Home: 0,
        End: rows.length - 1,
    }
    const next = keys[event.key]
    if (next === undefined || !rows.length) return
    event.preventDefault()
    rows[next].focus()
}

function focusInside() {
    const el = panel.value
    if (!el || isHover.value) return
    const target = isMenu.value
        ? el.querySelector<HTMLElement>('.fw-popover-item:not([aria-disabled="true"])')
        : el.querySelector<HTMLElement>(`[autofocus], ${FOCUSABLE}`)
    ;(target ?? el).focus()
}

// --- Position -----------------------------------------------------------------------------------

const arrowEl = useTemplateRef<HTMLElement>('arrowEl')
const side = ref<Side>('bottom')
const position = ref({ x: 0, y: 0 })
const arrowPosition = ref<{ x?: number, y?: number }>({})

const panelStyle = computed(() => ({ left: `${position.value.x}px`, top: `${position.value.y}px` }))
const arrowStyle = computed(() => (side.value === 'top' || side.value === 'bottom'
    ? { left: `${arrowPosition.value.x ?? 0}px` }
    : { top: `${arrowPosition.value.y ?? 0}px` }))

/** A token in px: `0.5rem` against the root font size, `8px` as it is. 0 when it isn't set (tests). */
function tokenPx(name: string): number {
    const el = panel.value ?? root.value
    if (!el) return 0
    const value = getComputedStyle(el).getPropertyValue(name).trim()
    const number = parseFloat(value) || 0
    return value.endsWith('rem') ? number * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) : number
}

function tokenMs(name: string): number {
    const value = root.value ? getComputedStyle(root.value).getPropertyValue(name).trim() : ''
    const number = parseFloat(value) || 0
    return value.endsWith('ms') ? number : number * 1000
}

/**
 * Floating UI places the panel `position: fixed` against the trigger, so no table, card or scroll container around
 * the trigger clips it: the preferred side, flipped when that side has no room and the other has more, slid along
 * the screen edge (`space-2` from it), the arrow at the middle of the trigger and `radius-md` away from the corners.
 * It accounts for a transformed ancestor, which moves the origin of "fixed".
 */
async function place() {
    const el = panel.value
    const anchor = triggerEl.value
    if (!el || !anchor || !isOpen.value) return
    const edge = tokenPx('--space-2')
    const { x, y, placement, middlewareData } = await computePosition(anchor, el, {
        strategy: 'fixed',
        placement: props.placement,
        middleware: [
            offset(edge + (props.arrow ? tokenPx('--popover-arrow-height') : 0)),
            flip({ crossAxis: false, padding: edge }),
            shift({ padding: edge }),
            ...(props.arrow && arrowEl.value ? [arrowMiddleware({ element: arrowEl.value, padding: tokenPx('--radius-md') })] : []),
        ],
    })
    if (!isOpen.value) return
    side.value = placement.split('-')[0] as Side
    position.value = { x, y }
    arrowPosition.value = middlewareData.arrow ?? {}
}

let stopUpdates: (() => void) | undefined

// While open: the outside press, and a new place() whenever anything scrolls, resizes or moves the trigger.
function listen(on: boolean) {
    stopUpdates?.()
    stopUpdates = undefined
    document[on ? 'addEventListener' : 'removeEventListener']('pointerdown', onOutsidePointerDown, true)
    if (on && panel.value && triggerEl.value) stopUpdates = autoUpdate(triggerEl.value, panel.value, () => void place())
}

// --- ARIA on the trigger ------------------------------------------------------------------------

let wired: HTMLElement | null = null

function unwire(el: HTMLElement) {
    el.removeAttribute('aria-haspopup')
    el.removeAttribute('aria-expanded')
    el.removeAttribute('aria-controls')
    const described = (el.getAttribute('aria-describedby') ?? '').split(' ').filter(id => id && id !== panelId)
    if (described.length) el.setAttribute('aria-describedby', described.join(' '))
    else el.removeAttribute('aria-describedby')
}

/** The first focusable element in the trigger slot gets the popup's ARIA: expanded and controls, or describedby. */
function syncAria() {
    const el = triggerTarget()
    if (wired && wired !== el) unwire(wired)
    wired = el
    if (!el) return
    unwire(el)
    if (props.disabled) return
    if (isHover.value) {
        el.setAttribute('aria-describedby', [el.getAttribute('aria-describedby'), panelId].filter(Boolean).join(' '))
        return
    }
    el.setAttribute('aria-haspopup', isMenu.value ? 'menu' : 'dialog')
    el.setAttribute('aria-expanded', String(isOpen.value))
    if (isOpen.value) el.setAttribute('aria-controls', panelId)
}

// The app closes the panel itself (v-model:open after a submit): if the focus was inside, give it back to the trigger
// instead of losing it to the page. Checked before the panel leaves the DOM.
watch(isOpen, (value) => {
    if (value || !panel.value?.contains(document.activeElement)) return
    void nextTick(() => {
        if (document.activeElement === document.body || !document.activeElement) triggerTarget()?.focus()
    })
}, { flush: 'sync' })

watch(isOpen, async (value) => {
    syncAria()
    if (!value) {
        listen(false)
        cancelClose()
        return
    }
    if (props.inline) return
    await nextTick()
    listen(true)
    await place()
    focusInside()
}, { flush: 'post' })

watch(() => [props.disabled, props.trigger, isMenu.value], syncAria, { flush: 'post' })
onUpdated(syncAria)

onMounted(() => {
    syncAria()
    if (isOpen.value && !props.inline) {
        listen(true)
        void place()
    }
    if (!isDev()) return
    if (!props.inline && !triggerTarget()) console.warn('[FwPopover] The trigger slot needs a focusable element (a button or a link).')
    if (!isHover.value && !props.ariaLabel && !props.title) console.warn('[FwPopover] A click popover needs an aria-label or a title: its panel has no visible name.')
    if (props.title && (isHover.value || props.items.length)) console.warn('[FwPopover] title (the form layout) needs trigger="click" and no items.')
    if (isHover.value && props.items.length) console.warn('[FwPopover] Menu items need trigger="click"; a hover panel shows read-only content.')
})

onBeforeUnmount(() => {
    listen(false)
    cancelClose()
    if (wired) unwire(wired)
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-popover {
    position: relative;
    display: inline-flex;
    vertical-align: middle;
}

.fw-popover-trigger {
    display: inline-flex;
}

// Bootstrap's .popover (its z-index layer, above a modal and under a tooltip, and its arrow), restyled through its
// variables. The page wall's card surface: white on Beige and Coperama, deep blue on Blue. Left and top come from place().
.fw-popover-panel {
    --bs-popover-max-width: min(var(--popover-max-width), calc(100vw - var(--space-4)));
    --bs-popover-font-size: var(--type-body-md-size);
    --bs-popover-bg: var(--color-bg-card);
    --bs-popover-border-width: calc(var(--border-width-1) * 0);
    --bs-popover-border-color: transparent;
    --bs-popover-border-radius: var(--radius-md);
    --bs-popover-inner-border-radius: var(--radius-md);
    --bs-popover-arrow-width: var(--popover-arrow-width);
    --bs-popover-arrow-height: var(--popover-arrow-height);
    --bs-popover-arrow-border: var(--color-bg-card);

    position: fixed;
    top: 0;
    left: 0;
    box-sizing: border-box;
    color: var(--color-text-default);
    box-shadow: var(--shadow-floating);

    // Focused only by script, when there is nothing inside to focus.
    &:focus {
        outline: none;
    }

    &.fw-popover-menu {
        min-width: min(var(--popover-min-width), calc(100vw - var(--space-4)));
    }

    // The form layout has one width, so every Acties form lines up.
    &.fw-popover-form-panel {
        --bs-popover-max-width: none;

        width: min(var(--popover-form-width), calc(100vw - var(--space-4)));
    }
}

.fw-popover-arrow {
    position: absolute;
}

// The content scrolls, not the panel, so the arrow outside the panel's edge isn't clipped.
.fw-popover-content {
    box-sizing: border-box;
    max-height: calc(100vh - var(--space-8));
    padding: var(--space-4);
    overflow-y: auto;
    overscroll-behavior: contain;
    font: var(--type-body-md);
    color: var(--color-text-default);
    border-radius: inherit;

    .fw-popover-menu & {
        padding: var(--space-2);
    }

    .fw-popover-form-panel & {
        padding: var(--space-6);
    }
}

.fw-popover-form {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    margin: 0;
}

.fw-popover-form-header {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
}

.fw-popover-form-title {
    margin: 0;
    font: var(--type-label-md);
    color: var(--color-text-default);
}

.fw-popover-form-description {
    margin: 0;
    font: var(--type-body-sm);
    color: var(--color-text-muted);
}

.fw-popover-form-fields {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
}

.fw-popover-form-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    justify-content: flex-end;
}

.fw-popover-divider {
    margin: var(--space-1) 0;
    color: inherit;
    border: 0;
    border-top: var(--border-width-1) solid var(--color-border-default);
    opacity: 1;
}

.fw-popover-heading {
    padding: var(--space-2) var(--space-3) var(--space-1);
    font: var(--type-label-sm);
    color: var(--color-text-muted);
}

.fw-popover-item {
    display: flex;
    gap: var(--space-3);
    align-items: center;
    box-sizing: border-box;
    width: 100%;
    min-height: var(--size-control-md);
    padding: var(--space-2) var(--space-3);
    margin: 0;
    font: var(--type-body-md);
    color: var(--color-text-default);
    text-align: start;
    cursor: pointer;
    background: none;
    border: 0;
    border-radius: var(--radius-sm);

    // Inside the row: the scrolling content would clip a ring outside it.
    @include focus-ring($offset: calc(var(--focus-ring-width) * -1));

    &:hover {
        background: var(--color-bg-default-hover);
    }

    // A destructive row: label and icon in the lighter red (red-500, as the icon), a red tint on hover.
    // Under AA for text (3.51:1 on white, 2.76:1 on the tint): a design choice, see the README.
    &.fw-popover-item-danger {
        color: var(--color-icon-danger);

        .fw-popover-icon {
            color: var(--color-icon-danger);
        }

        &:hover {
            background: var(--color-bg-danger-subtle);
        }
    }

    &.fw-popover-item-disabled {
        cursor: not-allowed;
        opacity: var(--opacity-disabled);

        &:hover {
            background: none;
        }
    }
}

.fw-popover-icon {
    flex: none;
    color: var(--color-icon-default);
}

.fw-popover-text {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
}

.fw-popover-description {
    font: var(--type-body-sm);
    color: var(--color-text-muted);
}

@include motion {
    .fw-popover-panel {
        animation: fw-popover-in var(--motion-duration-fast) var(--motion-easing-enter);
    }

    .fw-popover-item {
        transition: background-color var(--motion-duration-fast) var(--motion-easing-standard);
    }
}

// High contrast drops the shadow and the fills: a real border, the hovered row in Highlight, no arrow.
@media (forced-colors: active) {
    .fw-popover-panel {
        border: var(--border-width-1) solid CanvasText;
    }

    .fw-popover-arrow {
        display: none;
    }

    .fw-popover-item:hover:not(.fw-popover-item-disabled) {
        forced-color-adjust: none;
        color: HighlightText;
        background: Highlight;

        .fw-popover-icon {
            color: HighlightText;
        }
    }

    .fw-popover-item.fw-popover-item-disabled {
        color: GrayText;
    }
}

@keyframes fw-popover-in {
    from {
        opacity: 0;
    }
}

// Inline: the panel in the flow, open, for docs, previews and designs.
.fw-popover-inline {
    display: block;

    .fw-popover-panel {
        position: relative;
        inset: auto;
    }
}
</style>
