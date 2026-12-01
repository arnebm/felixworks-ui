<template>
    <i
        class="fw-icon"
        :class="[weightClass, `ph-${name}`]"
        :style="{ fontSize }"
        :role="label ? 'img' : undefined"
        :aria-label="label || undefined"
        :aria-hidden="label ? undefined : 'true'"
    ></i>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import type { FwIconProps } from './FwIcon.types'

const props = withDefaults(defineProps<FwIconProps>(), {
    label: '',
    size: 'md',
    weight: 'regular',
})

const weightClass = computed(() => (props.weight === 'regular' ? 'ph' : `ph-${props.weight}`))

const fontSize = computed(() => {
    if (props.size === 'sm') return 'var(--size-icon-sm, 16px)'
    if (props.size === 'md') return 'var(--size-icon-md, 24px)'
    return `${props.size}px`
})
</script>

<style lang="scss">
.fw-icon {
    display: inline-block;
    flex: none;
    color: inherit;
    line-height: 1;
}
</style>
