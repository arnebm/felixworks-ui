<template>
    <component
        :is="isNav ? 'nav' : 'div'"
        class="fw-tab-toggle"
        :class="`fw-tab-toggle-${layout}`"
        :aria-label="isNav ? ariaLabel : undefined"
        :aria-busy="skeleton ? 'true' : undefined"
    >
        <!-- Loading: the track with a label bar per tab, in the real height; nothing to click or focus. -->
        <div
            v-if="skeleton"
            class="fw-tab-toggle-list"
        >
            <span
                v-for="n in skeletonCount"
                :key="n"
                class="fw-tab-toggle-tab fw-tab-toggle-skeleton-tab"
            >
                <FwSkeleton
                    type="label-md"
                    :width="layout === 'start' ? '5rem' : '50%'"
                />
            </span>
        </div>
        <div
            v-else
            ref="list"
            class="fw-tab-toggle-list"
            :role="isNav ? undefined : 'tablist'"
            :aria-label="isNav ? undefined : ariaLabel"
            @keydown="onKeydown"
        >
            <component
                :is="isNav ? 'a' : 'button'"
                v-for="option in options"
                :id="tabId(option)"
                :key="option.value"
                ref="tabs"
                class="fw-tab-toggle-tab"
                :class="{ 'fw-tab-toggle-selected': option.value === model, 'fw-tab-toggle-disabled': option.disabled }"
                :type="isNav ? undefined : 'button'"
                :role="isNav ? undefined : 'tab'"
                :aria-selected="isNav ? undefined : String(option.value === model)"
                :aria-controls="isNav ? undefined : option.panelId"
                :tabindex="isNav ? undefined : (option.value === model ? 0 : -1)"
                :disabled="isNav ? undefined : option.disabled"
                :href="isNav && !option.disabled ? hrefFor(option.to) : undefined"
                :aria-current="isNav && option.value === model ? 'page' : undefined"
                :aria-disabled="isNav && option.disabled ? 'true' : undefined"
                @click="onClick(option, $event)"
            >
                {{ option.label }}
            </component>
            <span
                class="fw-tab-toggle-indicator"
                :class="{ 'fw-tab-toggle-indicator-ready': ready, 'fw-tab-toggle-indicator-hidden': !indicator.width }"
                :style="{ transform: `translateX(${indicator.left}px)`, width: `${indicator.width}px` }"
                aria-hidden="true"
            ></span>
        </div>
    </component>
</template>

<script lang="ts" setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, useId, useTemplateRef, watch } from 'vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'
import { useRouterLink } from '../../utils/router'

import type { FwTabToggleOption, FwTabToggleProps, FwTabToggleValue } from './FwTabToggle.types'

const props = withDefaults(defineProps<FwTabToggleProps>(), {
    id: undefined,
    layout: 'fill',
    skeleton: false,
})

/** The selected tab's `value`. With route links, set it from the route. */
const model = defineModel<FwTabToggleValue>()

const { hrefFor, navigate } = useRouterLink()

const generatedId = `fw-tab-toggle-${useId()}`
const skeletonCount = computed(() => props.options.length || 2)
const isNav = computed(() => props.options.some(option => option.to !== undefined))

function tabId(option: FwTabToggleOption): string {
    return `${props.id ?? generatedId}-${option.value}`
}

function select(option: FwTabToggleOption) {
    if (option.disabled) return
    model.value = option.value
}

function onClick(option: FwTabToggleOption, event: MouseEvent) {
    if (option.disabled) {
        event.preventDefault()
        return
    }
    select(option)
    if (isNav.value) navigate(event, option.to)
}

// Tabs: the arrow keys move and select (wrapping around), Home and End go to the ends. Disabled tabs are skipped.
function onKeydown(event: KeyboardEvent) {
    if (isNav.value) return
    const enabled = props.options.filter(option => !option.disabled)
    if (!enabled.length) return
    const current = enabled.findIndex(option => option.value === model.value)
    const keys: Record<string, number> = {
        ArrowRight: (current + 1) % enabled.length,
        ArrowLeft: (current - 1 + enabled.length) % enabled.length,
        Home: 0,
        End: enabled.length - 1,
    }
    const next = keys[event.key]
    if (next === undefined) return
    event.preventDefault()
    select(enabled[next])
    void nextTick(() => selectedTab()?.focus())
}

// The underline: one indicator under the selected tab, slid there with a transition once it is first placed.
const list = useTemplateRef<HTMLElement>('list')
const tabs = useTemplateRef<HTMLElement[]>('tabs')
const indicator = reactive({ left: 0, width: 0 })
const ready = ref(false)

function selectedTab(): HTMLElement | undefined {
    const index = props.options.findIndex(option => option.value === model.value)
    return index < 0 ? undefined : tabs.value?.[index]
}

function place() {
    const tab = selectedTab()
    indicator.left = tab?.offsetLeft ?? 0
    indicator.width = tab?.offsetWidth ?? 0
}

let observer: ResizeObserver | undefined

onMounted(() => {
    place()
    requestAnimationFrame(() => {
        ready.value = true
    })
    if (typeof ResizeObserver !== 'undefined' && list.value) {
        observer = new ResizeObserver(place)
        observer.observe(list.value)
    }
    if (isDev() && !props.ariaLabel) {
        console.warn('[FwTabToggle] A tab toggle needs an aria-label.')
    }
})

onBeforeUnmount(() => observer?.disconnect())

watch([model, () => props.options], () => {
    void nextTick(() => {
        place()
        selectedTab()?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
    })
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-tab-toggle {
    display: block;
    min-width: 0;
}

// The track is an inset shadow, so it spans the visible width while the start layout scrolls. The tabs end above it,
// so a focus ring inside a tab never covers the underline.
.fw-tab-toggle-list {
    position: relative;
    display: flex;
    padding-bottom: var(--border-width-2);
    box-shadow: inset 0 calc(var(--border-width-2) * -1) 0 var(--color-border-default);

    .fw-tab-toggle-start & {
        gap: var(--space-8);
        overflow-x: auto;
        scrollbar-width: none;

        &::-webkit-scrollbar {
            display: none;
        }
    }
}

.fw-tab-toggle-tab {
    display: flex;
    flex: 1 1 0;
    align-items: center;
    justify-content: center;
    min-width: 0;
    min-height: var(--size-control-md);
    padding: var(--space-2);
    margin: 0;
    font: var(--type-label-md);
    color: var(--color-text-muted);
    text-align: center;
    text-decoration: none;
    cursor: pointer;
    background: none;
    border: 0;
    border-radius: var(--radius-sm) var(--radius-sm) 0 0;

    // Inside: the scrolling list would clip a ring outside the tab.
    @include focus-ring($offset: calc(var(--focus-ring-width) * -1));

    .fw-tab-toggle-start & {
        flex: none;
        padding-inline: 0;
        white-space: nowrap;
    }

    &:hover,
    &.fw-tab-toggle-selected {
        color: var(--color-text-default);
    }

    &.fw-tab-toggle-skeleton-tab {
        cursor: default;

        .fw-tab-toggle-start & {
            padding-inline: 0;
        }
    }

    &.fw-tab-toggle-disabled {
        cursor: not-allowed;
        opacity: var(--opacity-disabled);

        &:hover {
            color: var(--color-text-muted);
        }
    }
}

.fw-tab-toggle-indicator {
    position: absolute;
    bottom: 0;
    left: 0;
    height: var(--border-width-2);
    pointer-events: none;
    background: var(--color-border-accent-selected);

    &.fw-tab-toggle-indicator-hidden {
        visibility: hidden;
    }
}

@include motion {
    .fw-tab-toggle-indicator-ready {
        transition:
            transform var(--motion-duration-md) var(--motion-easing-standard),
            width var(--motion-duration-md) var(--motion-easing-standard);
    }

    .fw-tab-toggle-tab {
        transition: color var(--motion-duration-fast) var(--motion-easing-standard);
    }
}

// High contrast drops shadows and fills: a real track line, and a 3px Highlight underline.
@media (forced-colors: active) {
    .fw-tab-toggle-list {
        border-bottom: var(--border-width-2) solid CanvasText;
    }

    .fw-tab-toggle-indicator {
        height: calc(var(--border-width-2) + var(--border-width-1));
        forced-color-adjust: none;
        background: Highlight;
    }
}
</style>
