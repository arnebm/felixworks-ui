<template>
    <div
        class="fw-stats-bar"
        :aria-busy="skeleton ? 'true' : undefined"
    >
        <template v-if="skeleton">
            <FwSkeleton
                v-if="title"
                class="fw-stats-bar-title-skeleton"
                type="body-md"
                :width="skeletonWidth(title)"
            />
            <span class="fw-stats-bar-list">
                <span
                    v-for="(width, index) in skeletonWidths"
                    :key="index"
                    class="fw-stats-bar-stat"
                >
                    <FwSkeleton
                        class="fw-stats-bar-stat-skeleton"
                        type="body-md"
                        :width="width"
                    />
                </span>
            </span>
        </template>
        <template v-else>
            <span
                v-if="title"
                class="fw-stats-bar-title"
            >{{ title }}</span>
            <ul
                v-if="stats.length"
                class="fw-stats-bar-list"
                role="list"
            >
                <li
                    v-for="(stat, index) in stats"
                    :key="`${index}-${stat.label}`"
                    class="fw-stats-bar-stat"
                >
                    <FwTooltip
                        class="fw-stats-bar-tooltip"
                        :text="stat.label"
                        placement="bottom"
                    >
                        <FwIcon
                            class="fw-stats-bar-icon"
                            :name="stat.icon"
                            size="md"
                            :label="stat.label"
                        />
                    </FwTooltip>
                    <span class="fw-stats-bar-value">{{ stat.value }}</span>
                </li>
            </ul>
        </template>
    </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import FwTooltip from '../FwTooltip/FwTooltip.vue'
import { skeletonWidth } from '../../utils/skeleton'

import type { FwStatsBarProps } from './FwStatsBar.types'

const props = withDefaults(defineProps<FwStatsBarProps>(), {
    skeleton: false,
    stats: () => [],
    title: '',
})

const DEFAULT_VALUE = '0000'

const skeletonWidths = computed(() => {
    const values = props.stats.length ? props.stats.map(stat => String(stat.value)) : Array<string>(3).fill(DEFAULT_VALUE)
    return values.map(value => `calc(var(--size-icon-md) + var(--space-2) + ${skeletonWidth(value || DEFAULT_VALUE)})`)
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-stats-bar {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
    align-items: center;
    font: var(--type-body-md);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-default);
}

.fw-stats-bar-title {
    min-width: 0;
}

.fw-stats-bar-list {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
    align-items: center;
    margin: 0;
    padding: 0;
    list-style: none;
}

.fw-stats-bar-stat {
    display: inline-flex;
    gap: var(--space-2);
    align-items: center;
    min-height: var(--size-icon-md);
    white-space: nowrap;
}
</style>
