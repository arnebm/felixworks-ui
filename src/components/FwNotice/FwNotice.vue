<template>
    <div
        class="fw-notice"
        :class="[`fw-notice-${variant}`, { 'fw-notice-card': surface === 'card' }]"
        role="note"
    >
        <FwIcon
            class="fw-notice-icon"
            :name="icons[variant]"
            size="md"
        />
        <div class="fw-notice-body">
            <span
                v-if="title"
                class="fw-notice-title"
            >{{ title }}</span>
            <span class="fw-notice-text">
                <slot />
            </span>
            <div
                v-if="slots.action"
                class="fw-notice-action"
            >
                <slot name="action" />
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import FwIcon from '../FwIcon/FwIcon.vue'

import type { PhosphorIconName } from '../FwIcon/phosphor-icons'
import type { FwNoticeProps, FwNoticeVariant } from './FwNotice.types'

withDefaults(defineProps<FwNoticeProps>(), {
    surface: 'page',
    title: '',
    variant: 'info',
})

const slots = defineSlots<{
    /** One follow-up action under the text, usually an FwButton `text` ("Markeer als afgehandeld"). */
    action?(): unknown
    /** The text (translated); it may hold a link. */
    default?(): unknown
}>()

// The shape tells the variant apart as well as the colour.
const icons: Record<FwNoticeVariant, PhosphorIconName> = {
    danger: 'warning-circle',
    info: 'info',
    success: 'check-circle',
    warning: 'warning',
}
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-notice {
    display: flex;
    gap: var(--space-3);
    align-items: flex-start;
    padding: var(--space-4);
    color: var(--color-text-default);
    background: var(--color-bg-card);
    border-radius: var(--radius-md);
}

.fw-notice-card {
    background: var(--color-bg-page);
}

.fw-notice-icon {
    flex: none;
}

.fw-notice-info .fw-notice-icon {
    color: var(--color-icon-info);
}

.fw-notice-warning .fw-notice-icon {
    color: var(--color-icon-warning);
}

.fw-notice-success .fw-notice-icon {
    color: var(--color-icon-success);
}

.fw-notice-danger .fw-notice-icon {
    color: var(--color-icon-danger);
}

.fw-notice-body {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
}

.fw-notice-title {
    font: var(--type-label-md);
}

.fw-notice-text {
    font: var(--type-body-md);
}

.fw-notice-action {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    margin-top: var(--space-1);
}

// High contrast drops the fill: a real border, the icon in the text colour.
@media (forced-colors: active) {
    .fw-notice {
        border: var(--border-width-1) solid CanvasText;
    }

    .fw-notice-icon {
        color: CanvasText;
    }
}
</style>
