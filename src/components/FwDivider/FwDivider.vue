<template>
    <hr
        v-if="orientation === 'horizontal'"
        :class="classes"
        :role="decorative ? 'presentation' : undefined"
        :aria-hidden="decorative ? 'true' : undefined"
    >
    <span
        v-else
        :class="classes"
        :style="lengthStyle"
        :role="decorative ? 'presentation' : 'separator'"
        :aria-orientation="decorative ? undefined : 'vertical'"
        :aria-hidden="decorative ? 'true' : undefined"
    ></span>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import type { FwDividerProps } from './FwDivider.types'

const props = withDefaults(defineProps<FwDividerProps>(), {
    decorative: false,
    length: undefined,
    orientation: 'horizontal',
    spacing: 'none',
    tone: 'default',
})

const classes = computed(() => [
    'fw-divider',
    `fw-divider-${props.orientation}`,
    `fw-divider-tone-${props.tone}`,
    `fw-divider-spacing-${props.spacing}`,
    { 'fw-divider-fixed': props.orientation === 'vertical' && props.length !== undefined },
])

const lengthStyle = computed(() => (props.length === undefined ? undefined : { '--fw-divider-length': `${props.length}px` }))
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-divider {
    --fw-divider-color: var(--color-border-default);
    --fw-divider-space: 0;

    flex: none;
    box-sizing: border-box;
    margin: 0;
    color: inherit;
    border: 0;
    opacity: 1;
}

.fw-divider-tone-strong { --fw-divider-color: var(--color-border-default-strong); }
.fw-divider-tone-subtle { --fw-divider-color: var(--color-border-default-subtle); }

.fw-divider-spacing-sm { --fw-divider-space: var(--space-2); }
.fw-divider-spacing-md { --fw-divider-space: var(--space-4); }
.fw-divider-spacing-lg { --fw-divider-space: var(--space-6); }

.fw-divider-horizontal {
    width: 100%;
    height: 0;
    margin-block: var(--fw-divider-space);
    border-top: var(--border-width-1) solid var(--fw-divider-color);
}

.fw-divider-vertical {
    display: inline-block;
    align-self: stretch;
    width: 0;
    min-height: var(--space-4);
    margin-inline: var(--fw-divider-space);
    vertical-align: middle;
    border-left: var(--border-width-1) solid var(--fw-divider-color);
}

.fw-divider-fixed {
    align-self: auto;
    height: var(--fw-divider-length);
    min-height: 0;
}

@media (forced-colors: active) {
    .fw-divider {
        --fw-divider-color: CanvasText;
    }
}
</style>
