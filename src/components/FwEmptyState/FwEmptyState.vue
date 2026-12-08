<template>
    <div
        class="fw-empty-state"
        :class="`fw-empty-state-surface-${surface}`"
    >
        <FwIcon
            v-if="icon"
            class="fw-empty-state-icon"
            :name="icon"
            size="md"
        />
        <component
            :is="titleTag"
            class="fw-empty-state-title"
        >
            {{ title }}
        </component>
        <p
            v-if="slots.description || description"
            class="fw-empty-state-description"
        >
            <slot name="description">
                {{ description }}
            </slot>
        </p>
        <div
            v-if="slots.actions"
            class="fw-empty-state-actions"
        >
            <slot name="actions" />
        </div>
    </div>
</template>

<script lang="ts" setup>
import { computed, watchEffect } from 'vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import { isDev } from '../../utils/env'

import type { FwEmptyStateProps } from './FwEmptyState.types'

const props = withDefaults(defineProps<FwEmptyStateProps>(), {
    description: undefined,
    headingLevel: undefined,
    icon: undefined,
    surface: 'card',
})

const slots = defineSlots<{
    /** Actions that fix the empty state: one or two FwButtons. */
    actions?(): unknown
    /** In place of the `description` prop, for text with a link in it. */
    description?(): unknown
}>()

const validHeadingLevels = [2, 3, 4, 5, 6]

const isValidHeadingLevel = computed(() => props.headingLevel !== undefined && validHeadingLevels.includes(props.headingLevel))

const titleTag = computed(() => (isValidHeadingLevel.value ? `h${props.headingLevel}` : 'p'))

watchEffect(() => {
    if (isDev() && props.headingLevel !== undefined && !isValidHeadingLevel.value) {
        console.warn(`[FwEmptyState] headingLevel must be 2 to 6, got ${String(props.headingLevel)}. The title is a <p> instead.`)
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-empty-state {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    align-items: center;
    box-sizing: border-box;
    width: 100%;
    text-align: center;
}

.fw-empty-state-surface-card {
    padding: var(--space-12) var(--space-6);
    background: var(--color-bg-card);
    border: var(--border-width-1) solid var(--color-border-default);
    border-radius: var(--radius-md);
}

.fw-empty-state-surface-none {
    padding: var(--space-8) 0;
}

.fw-empty-state-icon {
    color: var(--color-icon-default);
}

.fw-empty-state-title {
    max-width: 50ch;
    margin: 0;
    font: var(--type-label-md);
    color: var(--color-text-default);
}

.fw-empty-state-description {
    max-width: 50ch;
    margin: 0;
    font: var(--type-body-sm);
    color: var(--color-text-muted);
}

.fw-empty-state-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    justify-content: center;
    margin-top: var(--space-2);
}

@media (forced-colors: active) {
    .fw-empty-state-surface-card {
        border-color: CanvasText;
    }
}
</style>
