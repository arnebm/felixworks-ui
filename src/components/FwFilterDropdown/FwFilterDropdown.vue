<template>
    <div
        v-if="skeleton"
        class="fw-filter-dropdown fw-filter-dropdown-skeleton"
        aria-busy="true"
    >
        <FwSkeleton
            shape="rect"
            radius="md"
            width="calc(var(--space-20) * 1.5)"
            height="var(--size-control-md)"
        />
    </div>
    <FwPopover
        v-else
        v-model:open="open"
        class="fw-filter-dropdown"
        :class="[`fw-filter-dropdown-${surface}`, { 'fw-filter-dropdown-active': active, 'fw-filter-dropdown-disabled': disabled }]"
        :aria-label="label"
        :disabled="disabled"
        :placement="align === 'end' ? 'bottom-end' : 'bottom-start'"
    >
        <template #trigger="{ open: isOpen }">
            <FwButton
                class="fw-filter-dropdown-button"
                :variant="variant"
                :disabled="disabled"
            >
                {{ label }}<span
                    v-if="active && activeLabel"
                    class="visually-hidden"
                >, {{ activeLabel }}</span>
                <template #icon-right>
                    <FwIcon
                        class="fw-filter-dropdown-caret"
                        :name="isOpen ? 'caret-up' : 'caret-down'"
                        weight="fill"
                        size="sm"
                    />
                </template>
            </FwButton>
            <span
                v-if="active"
                class="fw-filter-dropdown-dot"
                aria-hidden="true"
            ></span>
        </template>
        <template #default="{ close }">
            <slot :close="close" />
        </template>
    </FwPopover>
</template>

<script lang="ts" setup>
import { onMounted } from 'vue'
import FwButton from '../FwButton/FwButton.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwPopover from '../FwPopover/FwPopover.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'

import type { FwFilterDropdownProps } from './FwFilterDropdown.types'

const props = withDefaults(defineProps<FwFilterDropdownProps>(), {
    active: false,
    activeLabel: undefined,
    align: 'start',
    disabled: false,
    label: undefined,
    skeleton: false,
    surface: 'page',
    variant: 'secondary',
})

defineSlots<{
    /** The filter's own content: fields, a checkbox list, a range. `close` closes the panel and gives the focus back to the button. */
    default?: (props: { close: () => void }) => unknown
}>()

/** Open or closed. Bind it to show the panel open in docs and mockups. */
const open = defineModel<boolean>('open', { default: false })

onMounted(() => {
    if (!isDev() || props.skeleton) return
    if (!props.label) console.warn('[FwFilterDropdown] A label is required: it is the text on the button and the name of the panel.')
    if (props.active && !props.activeLabel) console.warn('[FwFilterDropdown] An active filter needs an activeLabel: the dot alone is not read out.')
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-filter-dropdown {
    --fw-filter-dropdown-ring: var(--color-bg-page);

    &.fw-filter-dropdown-card {
        --fw-filter-dropdown-ring: var(--color-bg-card);
    }
}

.fw-filter-dropdown-skeleton {
    display: inline-flex;
    vertical-align: middle;
}

// The dot sits on the button's top-end corner, ringed in the surface colour so it shows on any button colour.
.fw-filter-dropdown-dot {
    position: absolute;
    top: calc(var(--filter-dropdown-dot-size) / -3);
    right: calc(var(--filter-dropdown-dot-size) / -3);
    box-sizing: content-box;
    width: var(--filter-dropdown-dot-size);
    height: var(--filter-dropdown-dot-size);
    pointer-events: none;
    background: var(--color-text-highlight);
    border: var(--border-width-2) solid var(--fw-filter-dropdown-ring);
    border-radius: var(--radius-circle);

    .fw-filter-dropdown-disabled & {
        opacity: var(--opacity-disabled);
    }
}

[dir='rtl'] .fw-filter-dropdown-dot {
    right: auto;
    left: calc(var(--filter-dropdown-dot-size) / -3);
}

@media (forced-colors: active) {
    .fw-filter-dropdown-dot {
        forced-color-adjust: none;
        background: Highlight;
        border-color: Canvas;
    }
}
</style>
