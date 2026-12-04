<template>
    <span
        class="fw-skeleton"
        :class="[`fw-skeleton-${shape}`, `fw-skeleton-radius-${shownRadius}`, { 'fw-skeleton-shimmer': shape !== 'text' }]"
        :style="style"
        aria-hidden="true"
    >
        <template v-if="shape === 'text'">
            <span
                v-for="n in lineCount"
                :key="n"
                class="fw-skeleton-line"
            ><span class="fw-skeleton-bar fw-skeleton-shimmer"></span></span>
        </template>
    </span>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import type { FwSkeletonProps } from './FwSkeleton.types'

const props = withDefaults(defineProps<FwSkeletonProps>(), {
    height: undefined,
    lines: 1,
    radius: undefined,
    shape: 'text',
    size: undefined,
    type: 'body-md',
    width: undefined,
})

/** A number, also as a string ("64"), is px; anything else is a CSS length. */
function length(value: number | string | undefined): string | undefined {
    if (value === undefined || value === '') return undefined
    return typeof value === 'number' || /^\d+(\.\d+)?$/.test(value) ? `${value}px` : value
}

const lineCount = computed(() => Math.max(1, Math.floor(props.lines)))
const shownRadius = computed(() => props.radius ?? (props.shape === 'text' ? 'sm' : 'md'))

const style = computed(() => {
    if (props.shape === 'circle') {
        return { '--fw-skeleton-size': length(props.size) }
    }
    if (props.shape === 'rect') {
        return { '--fw-skeleton-width': length(props.width), '--fw-skeleton-height': length(props.height) }
    }
    return {
        '--fw-skeleton-width': length(props.width),
        '--fw-skeleton-line': `var(--type-${props.type}-line-height)`,
        '--fw-skeleton-bar': `var(--type-${props.type}-size)`,
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

// A placeholder for content that is still loading. Only visual (aria-hidden): the region that loads sets aria-busy.
.fw-skeleton {
    --fw-skeleton-radius: var(--radius-sm);

    display: block;
    box-sizing: border-box;
    max-width: 100%;
}

.fw-skeleton-radius-none { --fw-skeleton-radius: 0; }
.fw-skeleton-radius-sm { --fw-skeleton-radius: var(--radius-sm); }
.fw-skeleton-radius-md { --fw-skeleton-radius: var(--radius-md); }
.fw-skeleton-radius-pill { --fw-skeleton-radius: var(--radius-pill); }

// Text: each line is the type style's line box, the bar inside it as high as the font size.
.fw-skeleton-text {
    width: var(--fw-skeleton-width, 100%);
}

.fw-skeleton-line {
    display: flex;
    align-items: center;
    height: var(--fw-skeleton-line);

    &:last-child:not(:first-child) {
        width: 60%;
    }
}

.fw-skeleton-bar {
    display: block;
    width: 100%;
    height: var(--fw-skeleton-bar);
}

.fw-skeleton-rect {
    width: var(--fw-skeleton-width, 100%);
    height: var(--fw-skeleton-height, var(--size-control-md));
}

.fw-skeleton-circle {
    --fw-skeleton-radius: var(--radius-circle);

    flex: none;
    width: var(--fw-skeleton-size, var(--size-control-md));
    height: var(--fw-skeleton-size, var(--size-control-md));
}

// The fill and the shimmer band. A surface that doesn't follow the wall sets --fw-skeleton-fill and --fw-skeleton-shine.
.fw-skeleton-shimmer {
    background: linear-gradient(
        110deg,
        var(--fw-skeleton-fill, var(--color-bg-skeleton)) 8%,
        var(--fw-skeleton-shine, var(--color-bg-skeleton-shine)) 18%,
        var(--fw-skeleton-fill, var(--color-bg-skeleton)) 33%
    );
    background-size: 200% 100%;
    border-radius: var(--fw-skeleton-radius);

    // Without motion the shapes are a flat fill.
    @include motion {
        animation: fw-skeleton-shimmer var(--skeleton-shimmer-duration) linear infinite;
    }
}

// High contrast drops the fill: each shape gets an outline instead.
@media (forced-colors: active) {
    .fw-skeleton-shimmer {
        background: transparent;
        border: var(--border-width-1) solid GrayText;
    }
}

@keyframes fw-skeleton-shimmer {
    to {
        background-position-x: -200%;
    }
}
</style>
