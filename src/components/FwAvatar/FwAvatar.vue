<template>
    <span
        class="fw-avatar"
        :class="[`fw-avatar-${size}`, { 'fw-avatar-loaded': showPhoto && loaded, 'fw-avatar-skeleton': skeleton }]"
        :role="label ? 'img' : undefined"
        :aria-label="label || undefined"
        :aria-hidden="label ? undefined : 'true'"
        :aria-busy="skeleton ? 'true' : undefined"
    >
        <FwSkeleton
            v-if="skeleton"
            class="fw-avatar-skeleton-shape"
            shape="rect"
            height="100%"
            radius="none"
        />
        <span
            v-else-if="shownInitials"
            class="fw-avatar-initials"
        >{{ shownInitials }}</span>
        <img
            v-if="showPhoto && !skeleton"
            class="fw-avatar-img"
            :src="src"
            alt=""
            @load="loaded = true"
            @error="failed = true"
        >
    </span>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'

import type { FwAvatarProps } from './FwAvatar.types'

const props = withDefaults(defineProps<FwAvatarProps>(), {
    initials: '',
    label: '',
    name: '',
    size: 'md',
    skeleton: false,
    src: '',
})

const loaded = ref(false)
const failed = ref(false)
watch(() => props.src, () => {
    loaded.value = false
    failed.value = false
})

const showPhoto = computed(() => Boolean(props.src) && !failed.value)

/** The first letter of the first and the last word: "Jan de Vries" is JV, "Sanne" is S. */
function initialsOf(name: string): string {
    const letters = name
        .split(/\s+/)
        .map(word => word.match(/\p{L}/u)?.[0])
        .filter((letter): letter is string => Boolean(letter))
    if (!letters.length) return ''
    const first = letters[0]
    const last = letters.length > 1 ? letters[letters.length - 1] : ''
    return `${first}${last}`.toLocaleUpperCase()
}

const shownInitials = computed(() => (props.initials ? props.initials.slice(0, 2) : initialsOf(props.name)))
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-avatar {
    --fw-avatar-size: var(--size-control-lg);

    position: relative;
    display: inline-grid;
    flex: none;
    place-items: center;
    width: var(--fw-avatar-size);
    height: var(--fw-avatar-size);
    overflow: hidden;
    font: var(--type-label-md);
    color: var(--color-text-action-accent);
    vertical-align: middle;
    background: var(--color-bg-accent);
    border-radius: var(--radius-sm);
}

.fw-avatar-sm {
    --fw-avatar-size: var(--size-control-sm);

    font: var(--type-label-sm);
}

.fw-avatar-lg,
.fw-avatar-xl {
    border-radius: var(--radius-md);
}

.fw-avatar-lg {
    --fw-avatar-size: var(--avatar-size-lg);

    font: var(--type-heading-sm);
    font-weight: var(--font-weight-medium);
}

.fw-avatar-xl {
    --fw-avatar-size: var(--avatar-size-xl);

    font: var(--type-heading-lg);
    font-weight: var(--font-weight-medium);
}

// Loading: the skeleton fills the square instead of the accent fill.
.fw-avatar-skeleton {
    background: none;
}

.fw-avatar-skeleton-shape {
    position: absolute;
    inset: 0;
}

.fw-avatar-initials {
    user-select: none;
}

// The photo covers the initials once it has loaded, so nothing jumps while it loads.
.fw-avatar-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;

    .fw-avatar-loaded & {
        opacity: 1;
    }
}

@include motion {
    .fw-avatar-img {
        transition: opacity var(--motion-duration-fast) var(--motion-easing-standard);
    }
}

// High contrast drops the fill: the square keeps a border and the initials stay readable.
@media (forced-colors: active) {
    .fw-avatar {
        color: CanvasText;
        border: var(--border-width-1) solid CanvasText;
    }
}
</style>
