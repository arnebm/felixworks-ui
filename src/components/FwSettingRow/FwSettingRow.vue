<template>
    <div
        class="fw-setting-row"
        :class="`fw-setting-row-${variant}`"
        :aria-busy="skeleton ? 'true' : undefined"
    >
        <div class="fw-setting-row-line">
            <template v-if="variant === 'title'">
                <FwSkeleton
                    v-if="skeleton"
                    type="label-md"
                    width="8rem"
                />
                <component
                    :is="headingTag"
                    v-else
                    class="fw-setting-row-heading"
                >
                    {{ label }}
                </component>
                <FwButton
                    v-if="actionLabel && !skeleton"
                    class="fw-setting-row-action"
                    variant="clear"
                    size="sm"
                    :icon-left="actionIcon"
                    :aria-label="actionLabel"
                    @click="emit('action')"
                />
            </template>
            <template v-else>
                <span class="fw-setting-row-label">{{ label }}<span class="visually-hidden">: </span></span>
                <span
                    class="fw-setting-row-value"
                    :class="{ 'fw-setting-row-empty': isEmpty && !skeleton }"
                >
                    <FwSkeleton
                        v-if="skeleton"
                        class="fw-setting-row-skeleton"
                        type="body-md"
                        width="8rem"
                    />
                    <slot v-else>{{ isEmpty ? emptyValue : value }}</slot>
                </span>
            </template>
        </div>
        <p
            v-if="(slots.note || note) && !skeleton"
            class="fw-setting-row-note"
        >
            <slot name="note">
                {{ note }}
            </slot>
        </p>
    </div>
</template>

<script lang="ts" setup>
import { computed, watchEffect } from 'vue'
import FwButton from '../FwButton/FwButton.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'

import type { FwSettingRowProps } from './FwSettingRow.types'

const props = withDefaults(defineProps<FwSettingRowProps>(), {
    actionIcon: 'pencil-simple',
    actionLabel: undefined,
    emptyValue: '-',
    headingLevel: 3,
    note: undefined,
    skeleton: false,
    value: undefined,
    variant: 'row',
})

const emit = defineEmits<{
    /** `title`: the action button was pressed. */
    action: []
}>()

const slots = defineSlots<{
    /** The value as a component: a text button, a badge, a link. */
    default?(): unknown
    /** In place of the `note` prop. */
    note?(): unknown
}>()

const validHeadingLevels = [2, 3, 4, 5, 6]

const headingTag = computed(() => `h${validHeadingLevels.includes(props.headingLevel) ? props.headingLevel : 3}`)

const isEmpty = computed(() => !slots.default && (props.value === undefined || props.value === null || props.value === ''))

watchEffect(() => {
    if (isDev() && !validHeadingLevels.includes(props.headingLevel)) {
        console.warn(`[FwSettingRow] headingLevel must be 2 to 6, got ${String(props.headingLevel)}. The title is an <h3> instead.`)
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-setting-row {
    min-width: 0;
}

.fw-setting-row-line {
    display: flex;
    gap: var(--space-4);
    align-items: flex-start;
    justify-content: space-between;
}

.fw-setting-row-title .fw-setting-row-line {
    align-items: center;
}

.fw-setting-row-label {
    flex: 0 1 auto;
    max-width: 50%;
    font: var(--type-body-md);
    color: var(--color-text-muted);
    overflow-wrap: anywhere;
}

.fw-setting-row-value {
    display: flex;
    flex: 1 1 0;
    justify-content: flex-end;
    min-width: 0;
    font: var(--type-body-md);
    color: var(--color-text-default);
    text-align: end;
    overflow-wrap: anywhere;
}

.fw-setting-row-empty {
    color: var(--color-text-muted);
}

.fw-setting-row-heading {
    min-width: 0;
    margin: 0;
    font: var(--type-label-md);
    color: var(--color-text-default);
    overflow-wrap: anywhere;
}

.fw-setting-row-action {
    flex: none;
    margin-inline-start: auto;
}

.fw-setting-row-note {
    margin: var(--space-1) 0 0;
    font: var(--type-body-sm);
    font-style: italic;
    color: var(--color-text-muted);
}
</style>
