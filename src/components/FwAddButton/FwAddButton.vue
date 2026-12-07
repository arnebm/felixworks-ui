<template>
    <div
        v-if="skeleton"
        class="fw-add-button-skeleton"
        aria-busy="true"
    >
        <FwSkeleton
            shape="rect"
            radius="md"
            height="var(--size-control-lg)"
        />
    </div>
    <FwButton
        v-else
        class="fw-add-button"
        variant="outline"
        block
        :type="type"
        :disabled="disabled"
        :loading="loading"
        :loading-label="loadingLabel"
        @click="emit('click', $event)"
    >
        <template #icon-left>
            <FwIcon
                class="fw-add-button-icon"
                :name="icon"
                size="sm"
                weight="bold"
            />
        </template>
        <slot>{{ label }}</slot>
    </FwButton>
</template>

<script lang="ts" setup>
import FwButton from '../FwButton/FwButton.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'

import type { FwAddButtonProps } from './FwAddButton.types'

withDefaults(defineProps<FwAddButtonProps>(), {
    disabled: false,
    icon: 'plus',
    label: '',
    loading: false,
    loadingLabel: '',
    skeleton: false,
    type: 'button',
})

const emit = defineEmits<{
    /** Activated. Not emitted while disabled or loading. */
    click: [event: MouseEvent]
}>()

defineSlots<{
    /** The label. Replaces `label`. */
    'default'?(): unknown
}>()
</script>

<style lang="scss">
@use '../../tokens' as *;

// FwButton outline block, shaped as the "add" row: taller, the label in body type at the start, wrapping next to
// the icon. `.btn.fw-button.fw-add-button` wins over FwButton's own rules whatever the CSS order.
.btn.fw-button.fw-add-button {
    --bs-btn-padding-y: var(--space-3);
    --bs-btn-font-size: var(--type-body-md-size);
    --bs-btn-font-weight: var(--type-body-md-weight);
    --bs-btn-line-height: var(--type-body-md-line-height);

    align-items: flex-start;
    justify-content: flex-start;
    min-height: var(--size-control-lg);
    text-align: start;
    white-space: normal;

    .fw-button-label {
        min-width: 0;
        overflow-wrap: anywhere;
    }
}

// The icon sits on the first line of the label.
.fw-add-button-icon {
    flex: none;
    margin-block: calc((var(--type-body-md-line-height) - var(--size-icon-sm)) / 2);
}

.fw-add-button-skeleton {
    width: 100%;
}
</style>
