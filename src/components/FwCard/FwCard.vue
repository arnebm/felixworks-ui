<template>
    <div
        class="fw-card"
        :class="{ 'fw-card-disabled': disabled }"
        :aria-busy="skeleton ? 'true' : undefined"
    >
        <div
            v-if="hasHeader"
            class="fw-card-header"
        >
            <FwSkeleton
                v-if="skeleton"
                class="fw-card-title-skeleton"
                type="heading-sm"
                width="10rem"
            />
            <component
                :is="titleTag"
                v-else-if="hasTitle"
                class="fw-card-title"
            >
                <slot name="title">
                    {{ title }}
                </slot>
            </component>
            <div
                v-if="slots.actions && !skeleton"
                class="fw-card-actions"
            >
                <slot name="actions" />
            </div>
        </div>
        <FwDivider
            v-if="divided && hasHeader && slots.default"
            class="fw-card-divider"
        />
        <div
            v-if="slots.default"
            class="fw-card-body"
        >
            <slot />
        </div>
    </div>
</template>

<script lang="ts" setup>
import { computed, watchEffect } from 'vue'
import FwDivider from '../FwDivider/FwDivider.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'

import type { FwCardProps } from './FwCard.types'

const props = withDefaults(defineProps<FwCardProps>(), {
    disabled: false,
    divided: false,
    headingLevel: 2,
    skeleton: false,
    title: undefined,
})

const slots = defineSlots<{
    /** Icon buttons on the right of the header: pencil, trash. */
    actions?(): unknown
    /** The body. Its children stack with `space-4` between them; put an FwDivider between sections. */
    default?(): unknown
    /** In place of the `title` prop, for a title with more than text in it. */
    title?(): unknown
}>()

const validHeadingLevels = [2, 3, 4, 5, 6]

const hasTitle = computed(() => Boolean(slots.title || props.title))

const hasHeader = computed(() => props.skeleton || hasTitle.value || Boolean(slots.actions))

const titleTag = computed(() => `h${validHeadingLevels.includes(props.headingLevel) ? props.headingLevel : 2}`)

watchEffect(() => {
    if (isDev() && !validHeadingLevels.includes(props.headingLevel)) {
        console.warn(`[FwCard] headingLevel must be 2 to 6, got ${String(props.headingLevel)}. The title is an <h2> instead.`)
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-card {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    box-sizing: border-box;
    width: 100%;
    padding: var(--space-8) var(--space-6);
    color: var(--color-text-default);
    background: var(--color-bg-card);
    border-radius: var(--radius-lg);
}

.fw-card-disabled {
    background: var(--color-bg-muted);
}

.fw-card-header {
    display: flex;
    gap: var(--space-4);
    align-items: center;
    justify-content: space-between;
    min-width: 0;
}

.fw-card-title {
    min-width: 0;
    margin: 0;
    font: var(--type-heading-sm);
    color: var(--color-text-default);
    overflow-wrap: anywhere;
}

.fw-card-title-skeleton {
    flex: none;
}

.fw-card-actions {
    display: flex;
    flex: none;
    gap: var(--space-2);
    align-items: center;
    margin-inline-start: auto;
}

.fw-card-body {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    min-width: 0;
}

@media (forced-colors: active) {
    .fw-card {
        border: var(--border-width-1) solid CanvasText;
    }
}
</style>
