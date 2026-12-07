<template>
    <div
        class="fw-accordion"
        :class="{ 'fw-accordion-expanded': expanded }"
        :aria-busy="skeleton || undefined"
    >
        <component
            :is="`h${headingLevel}`"
            class="fw-accordion-heading"
        >
            <span
                v-if="skeleton"
                class="fw-accordion-button fw-accordion-skeleton"
            >
                <FwSkeleton
                    type="heading-sm"
                    width="10em"
                />
                <FwSkeleton
                    shape="rect"
                    :width="24"
                    :height="24"
                    radius="sm"
                />
            </span>
            <button
                v-else
                :id="buttonId"
                type="button"
                class="fw-accordion-button"
                :aria-expanded="expanded"
                :aria-controls="panelId"
                @click="expanded = !expanded"
            >
                <span class="fw-accordion-label">
                    <slot name="label">{{ label }}</slot>
                </span>
                <FwIcon
                    class="fw-accordion-caret"
                    name="caret-down"
                    size="md"
                    weight="bold"
                />
            </button>
        </component>
        <!-- `show` is set once: from then on Bootstrap's Collapse owns the classes of this element. -->
        <div
            :id="panelId"
            ref="panel"
            :class="initialClass"
            role="region"
            :aria-labelledby="skeleton ? undefined : buttonId"
        >
            <div class="fw-accordion-content">
                <slot />
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { Collapse } from 'bootstrap'
import { onBeforeUnmount, onMounted, useId, useTemplateRef, watch } from 'vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'

import type { FwAccordionProps } from './FwAccordion.types'

withDefaults(defineProps<FwAccordionProps>(), {
    headingLevel: 2,
    label: undefined,
    skeleton: false,
})

defineSlots<{
    /** The content. */
    default?(): unknown
    /** Replaces `label`, e.g. a date with a count. */
    label?(): unknown
}>()

/** Open or closed. */
const expanded = defineModel<boolean>('expanded', { default: false })

const id = useId()
const buttonId = `fw-accordion-${id}-button`
const panelId = `fw-accordion-${id}-panel`
const initialClass = ['fw-accordion-panel', 'collapse', { show: expanded.value }]

const panel = useTemplateRef<HTMLElement>('panel')
let collapse: Collapse | undefined

// Bootstrap ignores show() and hide() while it animates; once it is done, catch up with the model.
function sync() {
    const element = panel.value
    if (!collapse || !element || element.classList.contains('collapsing')) return
    const shown = element.classList.contains('show')
    if (expanded.value && !shown) collapse.show()
    else if (!expanded.value && shown) collapse.hide()
}

onMounted(() => {
    const element = panel.value
    if (!element) return
    collapse = Collapse.getOrCreateInstance(element, { toggle: false })
    element.addEventListener('shown.bs.collapse', sync)
    element.addEventListener('hidden.bs.collapse', sync)
})

watch(expanded, sync)

onBeforeUnmount(() => {
    const element = panel.value
    const instance = collapse
    collapse = undefined
    if (!element || !instance) return
    element.removeEventListener('shown.bs.collapse', sync)
    element.removeEventListener('hidden.bs.collapse', sync)
    // Disposed mid-animation, Bootstrap's end-of-animation callback would hit a null element: dispose once it is done.
    if (element.classList.contains('collapsing')) {
        const dispose = () => instance.dispose()
        element.addEventListener('shown.bs.collapse', dispose, { once: true })
        element.addEventListener('hidden.bs.collapse', dispose, { once: true })
    }
    else {
        instance.dispose()
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-accordion-heading {
    margin: 0;
    font: var(--type-heading-sm);
}

// A heading-sized text button that hugs its content. The negative start margin keeps the text on the content edge;
// the hover fill reaches into the gutter.
.fw-accordion-button {
    display: inline-flex;
    gap: var(--space-2);
    align-items: center;
    max-width: calc(100% + var(--space-3));
    min-height: var(--size-control-md);
    margin: 0;
    margin-inline-start: calc(var(--space-3) * -1);
    padding: 0 var(--space-3);
    font: inherit;
    color: var(--color-text-default);
    text-align: start;
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: var(--radius-md);

    @include focus-ring;

    &:hover,
    &:active {
        background: var(--color-bg-default-hover);
    }
}

.fw-accordion-caret {
    flex: none;
    color: var(--color-icon-default);
}

// Turns counter-clockwise when it opens (down, right, up) and back when it closes, as the app's accordion.
.fw-accordion-expanded .fw-accordion-caret {
    transform: rotate(-180deg);
}

.fw-accordion-skeleton {
    cursor: default;

    &:hover {
        background: transparent;
    }
}

.fw-accordion-content {
    padding-block-start: var(--space-3);
}

// The speed of the app's accordion: the caret turns quickly, the content follows with the same curve both ways.
@include motion {
    .fw-accordion-button {
        transition: background-color var(--motion-duration-fast) var(--motion-easing-standard);
    }

    .fw-accordion-caret {
        transition: transform var(--motion-duration-fast) var(--motion-easing-standard);
    }

    .fw-accordion-panel.collapsing {
        transition-timing-function: var(--motion-easing-standard);
        transition-duration: var(--motion-duration-md);
    }
}
</style>
