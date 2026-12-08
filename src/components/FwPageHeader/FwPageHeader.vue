<template>
    <header
        class="fw-page-header"
        :aria-busy="skeleton ? 'true' : undefined"
    >
        <template v-if="skeleton">
            <FwSkeleton
                class="fw-page-header-title-skeleton"
                type="heading-sm"
                :width="title ? skeletonWidth(title) : '12rem'"
            />
            <FwSkeleton
                v-if="hasDescription"
                class="fw-page-header-description-skeleton"
                type="body-md"
                :lines="2"
                width="70ch"
            />
            <FwStatsBar
                :stats="details"
                skeleton
            />
        </template>
        <template v-else>
            <component
                :is="`h${headingLevel}`"
                class="fw-page-header-title"
            >
                {{ title }}
            </component>
            <p
                v-if="hasDescription"
                class="fw-page-header-description"
            >
                <slot name="description">
                    {{ description }}
                </slot>
            </p>
            <FwStatsBar
                v-if="details.length"
                :stats="details"
            />
        </template>
    </header>
</template>

<script lang="ts" setup>
import { computed, onMounted } from 'vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import FwStatsBar from '../FwStatsBar/FwStatsBar.vue'
import { isDev } from '../../utils/env'
import { skeletonWidth } from '../../utils/skeleton'

import type { FwPageHeaderProps } from './FwPageHeader.types'

const props = withDefaults(defineProps<FwPageHeaderProps>(), {
    description: undefined,
    details: () => [],
    headingLevel: 1,
    skeleton: false,
    title: undefined,
})

const slots = defineSlots<{
    /** Replaces `description`, for text with a link in it. */
    description?(): unknown
}>()

const hasDescription = computed(() => Boolean(props.description || slots.description))

onMounted(() => {
    if (!isDev()) return
    if (!props.title && !props.skeleton) {
        console.warn('[FwPageHeader] A page header needs a title.')
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-page-header {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
}

.fw-page-header-title {
    margin: 0;
    font: var(--type-heading-sm);
    color: var(--color-text-muted);
}

// The skeleton lines take the font of the text they stand in for, so their `ch` widths match it.
.fw-page-header-title-skeleton {
    font: var(--type-heading-sm);
}

.fw-page-header-description-skeleton {
    font: var(--type-body-md);
}

.fw-page-header-description {
    max-width: 70ch;
    margin: 0;
    font: var(--type-body-md);
    color: var(--color-text-default);
}
</style>
