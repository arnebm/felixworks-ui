<template>
    <span
        class="fw-badge"
        :class="[`fw-badge-${tone}`, { 'fw-badge-sm': size === 'sm', 'fw-badge-skeleton': skeleton }]"
        :aria-busy="skeleton ? 'true' : undefined"
    >
        <FwSkeleton
            v-if="skeleton"
            class="fw-badge-skeleton-shape"
            shape="rect"
            height="100%"
            radius="md"
        />
        <template v-else>
            <FwIcon
                v-if="icon"
                class="fw-badge-icon"
                :name="icon"
                :size="size === 'sm' ? 12 : 'sm'"
            />
            <span class="fw-badge-label">{{ label }}</span>
        </template>
    </span>
</template>

<script lang="ts" setup>
import { watchEffect } from 'vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'

import type { FwBadgeProps } from './FwBadge.types'

const props = withDefaults(defineProps<FwBadgeProps>(), {
    icon: undefined,
    label: undefined,
    size: 'md',
    skeleton: false,
    tone: 'neutral',
})

watchEffect(() => {
    if (isDev() && !props.skeleton && !props.label) {
        console.warn('[FwBadge] label is required: it is the badge\'s text.')
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-badge {
    --fw-badge-bg: var(--color-bg-muted);
    --fw-badge-fg: var(--color-text-default);

    display: inline-flex;
    gap: var(--space-1);
    align-items: center;
    justify-content: center;
    box-sizing: border-box;

    // A single digit (a counter) stays at least as wide as it is high.
    min-width: calc(var(--type-body-sm-line-height) + 2 * var(--space-0-5));
    max-width: 100%;
    padding: var(--space-0-5) var(--space-2);
    border-radius: var(--radius-md);
    background: var(--fw-badge-bg);
    color: var(--fw-badge-fg);
    font: var(--type-body-sm);
    vertical-align: middle;
    white-space: nowrap;
}

.fw-badge-sm {
    gap: var(--space-0-5);
    min-width: calc(var(--type-caption-line-height) + 2 * var(--space-0-5));
    padding: var(--space-0-5) var(--space-1-5);
    font: var(--type-caption);
}

.fw-badge-label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
}

.fw-badge-info { --fw-badge-bg: var(--color-bg-info-subtle); }
.fw-badge-progress { --fw-badge-bg: var(--color-bg-progress-subtle); }
.fw-badge-success { --fw-badge-bg: var(--color-bg-success-subtle); }

.fw-badge-warning {
    --fw-badge-bg: var(--color-bg-warning-subtle);
    --fw-badge-fg: var(--color-text-warning);
}

.fw-badge-danger { --fw-badge-bg: var(--color-bg-danger-subtle); }
.fw-badge-plain { --fw-badge-bg: var(--color-bg-card); }

.fw-badge-accent {
    --fw-badge-bg: var(--color-bg-accent);
    --fw-badge-fg: var(--color-text-action-accent);
}

.fw-badge-skeleton {
    position: relative;
    width: calc(4rem + 2 * var(--space-2));
    background: none;

    /* Keeps the line height of the label, so the skeleton is as high as the badge. */
    &::before {
        content: '\200b';
    }
}

.fw-badge-sm.fw-badge-skeleton {
    width: calc(4rem + 2 * var(--space-1-5));
}

.fw-badge-skeleton-shape {
    position: absolute;
    inset: 0;
}

@media (forced-colors: active) {
    .fw-badge {
        border: 1px solid CanvasText;
    }
}
</style>
