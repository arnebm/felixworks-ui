<template>
    <component
        :is="href ? 'a' : 'button'"
        class="fw-chip"
        :class="{ 'fw-chip-attention': attention && !skeleton, 'fw-chip-skeleton': skeleton }"
        :type="href ? undefined : 'button'"
        :href="href && !skeleton ? href : undefined"
        :disabled="!href && skeleton ? true : undefined"
        :aria-busy="skeleton ? 'true' : undefined"
    >
        <FwSkeleton
            v-if="skeleton"
            class="fw-chip-skeleton-shape"
            shape="rect"
            height="100%"
            radius="md"
        />
        <template v-else>
            <span
                v-if="icon"
                class="fw-chip-icon"
                aria-hidden="true"
            >
                <FwIcon
                    :name="icon"
                    :weight="attention ? 'fill' : 'regular'"
                    size="sm"
                />
                <span
                    v-if="attention"
                    class="fw-chip-dot"
                ></span>
            </span>
            <span class="fw-chip-label">{{ label }}</span>
            <template v-if="hasCounter">
                <span
                    class="fw-chip-count"
                    :aria-hidden="countLabel ? 'true' : undefined"
                >{{ done }} / {{ total }}</span>
                <span
                    v-if="countLabel"
                    class="visually-hidden"
                >, {{ countLabel }}</span>
            </template>
        </template>
    </component>
</template>

<script lang="ts" setup>
import { computed, watchEffect } from 'vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'

import type { FwChipProps } from './FwChip.types'

const props = withDefaults(defineProps<FwChipProps>(), {
    attention: false,
    countLabel: undefined,
    done: undefined,
    href: undefined,
    icon: undefined,
    label: undefined,
    skeleton: false,
    total: undefined,
})

const hasCounter = computed(() => props.done !== undefined && props.total !== undefined)

watchEffect(() => {
    if (isDev() && !props.skeleton && !props.label) {
        console.warn('[FwChip] label is required: it is the chip\'s text and its accessible name.')
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-chip {
    --fw-chip-bg: var(--chip-bg);
    --fw-chip-fg: var(--color-text-default);
    --fw-chip-icon: var(--color-icon-default);

    display: inline-flex;
    gap: var(--space-2);
    align-items: center;
    box-sizing: border-box;
    height: var(--size-control-sm);
    padding: 0 var(--space-3);
    margin: 0;
    font: var(--type-label-sm);
    color: var(--fw-chip-fg);
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;
    background: var(--fw-chip-bg);
    border: 0;
    border-radius: var(--radius-md);

    @include focus-ring;

    @include motion {
        transition:
            background-color var(--motion-duration-fast) var(--motion-easing-standard),
            color var(--motion-duration-fast) var(--motion-easing-standard);
    }

    // Hover and pressed: the primary button fill, navy with white text on beige (cyan with navy text on blue).
    &:hover,
    &:active {
        --fw-chip-bg: var(--color-bg-action-primary);
        --fw-chip-fg: var(--color-text-action-primary);
        --fw-chip-icon: var(--color-text-action-primary);

        color: var(--fw-chip-fg);
    }

    @include motion {
        &:active {
            transform: translateY(1px);
        }
    }

    @media (forced-colors: active) {
        border: var(--border-width-1) solid ButtonText;
    }
}

.fw-chip-icon {
    position: relative;
    display: inline-flex;
    color: var(--fw-chip-icon);
}

// The accent dot at the icon's top right, with a ring in the chip's fill so it stands off the icon.
.fw-chip-dot {
    position: absolute;
    top: -2px;
    right: -3px;
    width: var(--space-2);
    height: var(--space-2);
    background: var(--color-bg-accent);
    border-radius: var(--radius-pill);
    box-shadow: 0 0 0 2px var(--fw-chip-bg);

    @media (forced-colors: active) {
        background: Highlight;
        forced-color-adjust: none;
    }
}

// Loading: the chip keeps its size and fill; nothing to click.
// Loading: the chip keeps its size (a 7rem label) and the skeleton fills it instead of the chip fill.
.fw-chip-skeleton {
    position: relative;
    width: calc(7rem + 2 * var(--space-3));
    cursor: default;
    background: none;

    &:hover,
    &:active {
        --fw-chip-bg: var(--chip-bg);
        --fw-chip-fg: var(--color-text-default);
        --fw-chip-icon: var(--color-icon-default);

        transform: none;
    }
}

.fw-chip-skeleton-shape {
    position: absolute;
    inset: 0;
}
</style>
