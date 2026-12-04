<template>
    <!-- Marks where the modal is used, so the teleported modal can take the theme (wall) of that place. -->
    <span
        v-if="!inline"
        ref="anchor"
        class="fw-modal-anchor"
        hidden
    ></span>
    <Teleport
        to="body"
        :disabled="inline"
    >
        <div
            v-bind="$attrs"
            ref="root"
            class="modal fw-modal"
            :class="[`fw-modal-${size}`, { 'fade': !inline, 'fw-modal-inline': inline }]"
            :data-theme="theme"
            tabindex="-1"
            :role="inline ? 'dialog' : undefined"
            :aria-labelledby="titleId"
            :aria-describedby="description ? descriptionId : undefined"
            :aria-busy="skeleton || loading ? 'true' : undefined"
        >
            <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable fw-modal-dialog">
                <component
                    :is="as"
                    v-if="rendered"
                    class="modal-content fw-modal-content"
                    v-on="as === 'form' ? { submit: onSubmit } : {}"
                    @keydown="onKeydown"
                >
                    <div class="modal-header fw-modal-header">
                        <div class="fw-modal-heading">
                            <h2
                                :id="titleId"
                                class="modal-title fw-modal-title"
                            >
                                <slot name="title">
                                    <FwSkeleton
                                        v-if="skeleton && !title"
                                        type="heading-md"
                                        width="12rem"
                                    />
                                    <template v-else>
                                        {{ title }}
                                    </template>
                                </slot>
                            </h2>
                            <p
                                v-if="description"
                                :id="descriptionId"
                                class="fw-modal-description"
                            >
                                {{ description }}
                            </p>
                        </div>
                        <FwButton
                            v-if="dismissible"
                            class="fw-modal-close"
                            variant="text"
                            icon-left="x"
                            :aria-label="closeLabel"
                            :disabled="loading"
                            @click="requestClose"
                        />
                    </div>
                    <div
                        ref="body"
                        class="modal-body fw-modal-body"
                        :class="{ 'fw-modal-body-more-above': moreAbove, 'fw-modal-body-more-below': moreBelow }"
                        @scroll.passive="measure"
                    >
                        <FwSkeleton
                            v-if="skeleton"
                            :lines="3"
                        />
                        <slot v-else />
                    </div>
                    <div
                        v-if="!skeleton && (slots['footer-start'] || slots['footer-end'])"
                        class="modal-footer fw-modal-footer"
                    >
                        <div
                            v-if="slots['footer-start']"
                            class="fw-modal-footer-start"
                        >
                            <slot name="footer-start" />
                        </div>
                        <div
                            v-if="slots['footer-end']"
                            class="fw-modal-footer-end"
                        >
                            <slot name="footer-end" />
                        </div>
                    </div>
                </component>
            </div>
        </div>
    </Teleport>
</template>

<script lang="ts" setup>
import { Modal } from 'bootstrap'
import { nextTick, onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from 'vue'
import FwButton from '../FwButton/FwButton.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'

import type { FwModalProps } from './FwModal.types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<FwModalProps>(), {
    as: 'div',
    closeLabel: undefined,
    description: undefined,
    dismissible: true,
    initialFocus: undefined,
    inline: false,
    loading: false,
    size: 'sm',
    skeleton: false,
    title: undefined,
})

/** Open or closed. The modal sets it to `false` itself when the user closes it. */
const open = defineModel<boolean>('open', { default: false })

const emit = defineEmits<{
    /** The user closed it: Escape, the backdrop, the close button or a `data-bs-dismiss="modal"` button. Not when the owner sets `open` to false. */
    close: []
    /** Closed and out of view, after the transition: reset a form here. */
    hidden: []
    /** Open and in view, after the transition. */
    shown: []
    /** `as="form"`: the form was submitted (the page doesn't reload). */
    submit: [event: SubmitEvent]
}>()

const slots = defineSlots<{
    /** The body. It scrolls when the dialog is taller than the screen; the header and footer stay. */
    'default'?(): unknown
    /** The main action(s) on the right, e.g. an FwButton "Opslaan" or a danger "Verwijderen". Stacked on top on a phone. */
    'footer-end'?(): unknown
    /** The way out on the left, e.g. an FwButton accent "Annuleren". */
    'footer-start'?(): unknown
    /** Replaces `title`. */
    'title'?(): unknown
}>()

const id = useId()
const titleId = `fw-modal-${id}-title`
const descriptionId = `fw-modal-${id}-description`

const root = useTemplateRef<HTMLElement>('root')
const anchor = useTemplateRef<HTMLElement>('anchor')
const body = useTemplateRef<HTMLElement>('body')

/** The content is only mounted while the modal is open or closing, so a form inside starts fresh every time. */
const rendered = ref(props.inline || open.value)
const theme = ref<string>()
const moreAbove = ref(false)
const moreBelow = ref(false)

let instance: Modal | undefined
/** Bootstrap's state: from `show.bs.modal` until `hidden.bs.modal`. */
let shown = false
let unmounting = false
let opener: HTMLElement | null = null

function requestClose() {
    if (props.loading) return
    emit('close')
    open.value = false
}

async function show() {
    if (!instance) return
    opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    // Teleported to the body, the modal leaves the wall it was used on: it takes that wall's theme along.
    theme.value = anchor.value?.closest<HTMLElement>('[data-theme]')?.dataset.theme
    rendered.value = true
    await nextTick()
    instance.show()
}

// Bootstrap runs with a static backdrop and no keyboard option, so it never closes on its own: Escape and a click on
// the backdrop come here, and the modal decides (closes when dismissible and not loading, else the bounce).
function onHidePrevented(event: Event) {
    if (!props.dismissible || props.loading) return
    event.preventDefault()
    requestClose()
}

// A `data-bs-dismiss="modal"` button inside closes through Bootstrap directly: keep v-model in step.
function onHide(event: Event) {
    if (unmounting || !open.value) return
    if (props.loading) {
        event.preventDefault()
        return
    }
    emit('close')
    open.value = false
}

function onShow() {
    shown = true
}

function onShown() {
    measure()
    const target = props.initialFocus ? root.value?.querySelector<HTMLElement>(props.initialFocus) : null
    target?.focus()
    emit('shown')
    // Closed again while it was opening.
    if (!open.value) instance?.hide()
}

function onHidden() {
    shown = false
    rendered.value = false
    if (unmounting) return
    // Focus goes back to what opened it, if that is still on the page.
    if (opener?.isConnected) opener.focus()
    opener = null
    emit('hidden')
    // Opened again while it was closing.
    if (open.value) void show()
}

// Escape that something inside already used (a select closing its list) doesn't close the modal.
function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && event.defaultPrevented) event.stopPropagation()
}

function onSubmit(event: Event) {
    event.preventDefault()
    emit('submit', event as SubmitEvent)
}

// A line under the header and above the footer while the body has more to scroll to on that side.
function measure() {
    const el = body.value
    if (!el) return
    moreAbove.value = el.scrollTop > 0
    moreBelow.value = Math.ceil(el.scrollTop + el.clientHeight) < el.scrollHeight
}

let observer: ResizeObserver | undefined

watch(body, (el) => {
    observer?.disconnect()
    if (el && observer) {
        observer.observe(el)
        if (el.firstElementChild) observer.observe(el.firstElementChild)
    }
})

watch(open, (value) => {
    if (props.inline) return
    if (value) void show()
    else instance?.hide()
})

const listeners: [string, (event: Event) => void][] = [
    ['hidePrevented.bs.modal', onHidePrevented],
    ['hide.bs.modal', onHide],
    ['show.bs.modal', onShow],
    ['shown.bs.modal', onShown],
    ['hidden.bs.modal', onHidden],
]

onMounted(() => {
    if (isDev() && !props.title && !slots.title && !props.skeleton) {
        console.warn('[FwModal] A modal needs a title: it is the name of the dialog.')
    }
    if (isDev() && props.dismissible && !props.closeLabel) {
        console.warn('[FwModal] A dismissible modal needs a closeLabel for its close button.')
    }
    if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(measure)
        if (body.value) observer.observe(body.value)
    }
    if (props.inline || !root.value) return
    instance = Modal.getOrCreateInstance(root.value, { backdrop: 'static', focus: true, keyboard: false })
    for (const [name, listener] of listeners) root.value.addEventListener(name, listener)
    if (open.value) void show()
})

onBeforeUnmount(() => {
    observer?.disconnect()
    const el = root.value
    const modal = instance
    if (!el || !modal) return
    unmounting = true
    for (const [name, listener] of listeners) {
        if (name !== 'hidden.bs.modal') el.removeEventListener(name, listener)
    }
    // Unmounted while open (a route change): let Bootstrap hide it first, so the backdrop goes and the page scrolls again.
    if (shown) {
        el.addEventListener('hidden.bs.modal', () => modal.dispose(), { once: true })
        modal.hide()
    }
    else {
        modal.dispose()
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

// The modal is Bootstrap's: its `.modal-*` classes, restyled through its variables. `.modal.fw-modal` wins over
// Bootstrap's own `.modal` rules (which also set these variables) whatever the CSS order.
.modal.fw-modal {
    --bs-modal-width: var(--modal-width-sm);
    --bs-modal-margin: var(--space-4);
    --bs-modal-padding: var(--space-6);
    --bs-modal-color: var(--color-text-default);
    --bs-modal-bg: var(--color-bg-page);
    --bs-modal-border-width: 0;
    --bs-modal-border-radius: var(--radius-2xl);
    --bs-modal-inner-border-radius: var(--radius-2xl);
    --bs-modal-box-shadow: none;
    --bs-modal-header-padding: var(--bs-modal-padding) var(--bs-modal-padding) 0;
    --bs-modal-header-border-width: 0;
    --bs-modal-title-line-height: var(--type-heading-md-line-height);
    --bs-modal-footer-gap: var(--space-4);
    --bs-modal-footer-border-width: 0;

    // The space between the header, the body and the footer.
    --fw-modal-gap: var(--space-4);

    font: var(--type-body-md);

    // Bootstrap's sm breakpoint, where its dialog stops filling the width. The layout tokens are not in yet.
    @media (min-width: 576px) {
        --bs-modal-margin: var(--space-8);
        --bs-modal-padding: var(--space-8);
        --fw-modal-gap: var(--space-6);
    }

    &.fw-modal-md {
        --bs-modal-width: var(--modal-width-md);
    }

    &.fw-modal-lg {
        --bs-modal-width: var(--modal-width-lg);
    }

    &.fw-modal-xl {
        --bs-modal-width: var(--modal-width-xl);
    }

    // Opening: the backdrop and the modal fade in, the dialog rises a little. Without motion it just appears.
    &.fade {
        transition: none;

        @include motion {
            transition: opacity var(--motion-duration-fast) var(--motion-easing-standard);
        }

        .fw-modal-dialog {
            transform: translateY(var(--space-2));
            transition: none;

            @include motion {
                transition: transform var(--motion-duration-md) var(--motion-easing-exit);
            }
        }
    }

    &.show .fw-modal-dialog {
        transform: none;

        @include motion {
            transition-timing-function: var(--motion-easing-enter);
        }
    }

    // Not dismissible: Escape or the backdrop give a small bounce instead of closing.
    &.modal-static .fw-modal-dialog {
        transform: scale(1.02);
    }

    @media (forced-colors: active) {
        // The fill vanishes against the backdrop: the dialog gets a frame.
        --bs-modal-border-width: var(--border-width-1);
        --bs-modal-border-color: CanvasText;
    }
}

// Docs, previews and designs: the dialog box in place, open, no backdrop.
.modal.fw-modal.fw-modal-inline {
    --bs-modal-margin: 0;

    position: relative;
    z-index: auto;
    display: block;
    width: auto;
    height: auto;
    overflow: visible;
}

.fw-modal-anchor {
    display: none;
}

.fw-modal .fw-modal-header {
    gap: var(--space-4);
    align-items: flex-start;
}

.fw-modal-heading {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
}

.fw-modal .fw-modal-title {
    margin: 0;
    font: var(--type-heading-md);
    color: var(--color-text-accent);
    overflow-wrap: anywhere;
}

.fw-modal-description {
    margin: 0;
    font: var(--type-body-sm);
    color: var(--color-text-muted);
}

// 40px to hit, but the icon sits on the content edge and on the title's first line.
.btn.fw-button.fw-modal-close {
    flex: none;
    margin-top: calc((var(--type-heading-md-line-height) - var(--size-control-md)) / 2);
    margin-inline-end: calc((var(--size-icon-md) - var(--size-control-md)) / 2);
}

.fw-modal .fw-modal-body {
    padding: var(--fw-modal-gap) var(--bs-modal-padding);

    &:last-child {
        padding-bottom: var(--bs-modal-padding);
    }

    &.fw-modal-body-more-above {
        box-shadow: inset 0 var(--border-width-1) 0 var(--color-border-default);
    }

    &.fw-modal-body-more-below {
        box-shadow: inset 0 calc(var(--border-width-1) * -1) 0 var(--color-border-default);
    }

    &.fw-modal-body-more-above.fw-modal-body-more-below {
        box-shadow:
            inset 0 var(--border-width-1) 0 var(--color-border-default),
            inset 0 calc(var(--border-width-1) * -1) 0 var(--color-border-default);
    }
}

.fw-modal-inline .fw-modal-body {
    overflow: visible;
}

// The way out on the left, the main action on the right.
.fw-modal .fw-modal-footer {
    flex-wrap: wrap;
    gap: var(--bs-modal-footer-gap);
    justify-content: space-between;
    padding: 0 var(--bs-modal-padding) var(--bs-modal-padding);

    > .fw-modal-footer-start,
    > .fw-modal-footer-end {
        display: flex;
        flex-wrap: wrap;
        gap: var(--bs-modal-footer-gap);
        align-items: center;
        margin: 0;
    }

    > .fw-modal-footer-end {
        margin-inline-start: auto;
    }

    // Phone: full-width buttons, stacked, the main action on top.
    @media (max-width: 575.98px) {
        flex-direction: column-reverse;
        align-items: stretch;

        > .fw-modal-footer-start,
        > .fw-modal-footer-end {
            flex-direction: column-reverse;
            align-items: stretch;
            margin: 0;
        }

        .fw-button {
            width: 100%;
        }
    }
}
</style>
