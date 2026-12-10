<template>
    <!-- Always in the page, so the change from nothing to "3 geselecteerd" is announced when the bar appears. -->
    <span
        class="fw-action-bar-status visually-hidden"
        role="status"
    >{{ shown ? label : '' }}</span>
    <Transition name="fw-action-bar">
        <section
            v-if="shown"
            v-bind="$attrs"
            class="fw-action-bar"
            :class="{ 'fw-action-bar-inline': inline }"
            :aria-label="ariaLabel || undefined"
            :aria-labelledby="ariaLabel ? undefined : labelId"
        >
            <div class="fw-action-bar-selection">
                <div class="fw-action-bar-text">
                    <span
                        :id="labelId"
                        class="fw-action-bar-label"
                    >{{ label }}</span>
                    <span
                        v-if="description"
                        class="fw-action-bar-description"
                    >{{ description }}</span>
                </div>
                <FwButton
                    class="fw-action-bar-clear"
                    variant="text"
                    :label="clearLabel"
                    @click="emit('clear', $event)"
                />
            </div>
            <div
                v-if="hasActions"
                class="fw-action-bar-actions"
            >
                <slot name="actions" />
                <FwButton
                    v-if="primaryLabel"
                    class="fw-action-bar-primary"
                    variant="primary"
                    :label="primaryLabel"
                    :icon-left="primaryIcon"
                    :disabled="primaryDisabled"
                    :loading="primaryLoading"
                    :loading-label="primaryLoadingLabel"
                    @click="emit('primary', $event)"
                />
            </div>
        </section>
    </Transition>
</template>

<script lang="ts" setup>
import { computed, onMounted, useId } from 'vue'
import FwButton from '../FwButton/FwButton.vue'
import { isDev } from '../../utils/env'

import type { FwActionBarProps } from './FwActionBar.types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<FwActionBarProps>(), {
    ariaLabel: undefined,
    description: '',
    inline: false,
    primaryDisabled: false,
    primaryIcon: undefined,
    primaryLabel: '',
    primaryLoading: false,
    primaryLoadingLabel: '',
})

const emit = defineEmits<{
    /** The clear button was clicked. The app empties the selection (and moves focus back to the list). */
    clear: [event: MouseEvent]
    /** The primary action was clicked. Not emitted while it is disabled or loading. */
    primary: [event: MouseEvent]
}>()

const slots = defineSlots<{
    /** The app's own buttons, before the primary action: FwButton `tertiary`, or a button that opens a menu of actions. */
    'actions'?(): unknown
}>()

const labelId = `fw-action-bar-${useId()}`
const shown = computed(() => props.count > 0)
const hasActions = computed(() => Boolean(props.primaryLabel) || Boolean(slots.actions))

onMounted(() => {
    if (!isDev()) return
    if (!props.label) console.warn('[FwActionBar] An action bar needs a label, e.g. "3 medewerkers geselecteerd".')
    if (!props.clearLabel) console.warn('[FwActionBar] An action bar needs a clearLabel for its clear button.')
    if (!hasActions.value) console.warn('[FwActionBar] An action bar without primaryLabel or an actions slot has nothing to do.')
})
</script>

<style lang="scss">
@use '../../tokens' as *;

// Floats at the bottom centre of the screen on the card surface, raised by the floating shadow on all four sides.
.fw-action-bar {
    position: fixed;
    inset-inline: 0;
    bottom: calc(var(--action-bar-offset) + env(safe-area-inset-bottom, 0px));
    z-index: var(--action-bar-z-index);
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4) var(--space-6);
    align-items: center;
    justify-content: space-between;
    box-sizing: border-box;
    width: min(var(--action-bar-max-width), calc(100% - 2 * var(--space-4)));
    margin-inline: auto;
    padding: var(--space-4) var(--space-6);
    font-family: var(--font-sans);
    color: var(--color-text-default);
    background: var(--color-bg-card);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-floating);

    &.fw-action-bar-inline {
        position: relative;
        inset: auto;
        z-index: auto;
        width: 100%;
        margin-inline: 0;
    }
}

// Wrapping happens between groups first, then inside a group, and only last inside the label: each group and the
// text keep their content width (up to the full width of the bar), so a too-narrow row wraps the next part under it.
.fw-action-bar-selection {
    display: flex;
    flex: 1 1 auto;
    flex-wrap: wrap;
    gap: var(--space-4) var(--space-6);
    align-items: center;
    min-width: min(100%, max-content);
}

.fw-action-bar-text {
    display: flex;
    flex: 0 1 auto;
    flex-direction: column;
    min-width: min(100%, max-content);
}

.fw-action-bar-label {
    font: var(--type-label-md);
}

.fw-action-bar-description {
    font: var(--type-body-sm);
    color: var(--color-text-muted);
}

.fw-action-bar-clear {
    flex: none;
}

// When the two groups don't fit side by side, the actions wrap under the selection and stay on the right.
.fw-action-bar-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    align-items: center;
    justify-content: flex-end;
    min-width: min(100%, max-content);
    margin-inline-start: auto;
}

// Slides up and fades in; leaves quicker, down again. Without motion it just appears.
@include motion {
    .fw-action-bar-enter-active {
        transition:
            opacity var(--motion-duration-md) var(--motion-easing-enter),
            transform var(--motion-duration-md) var(--motion-easing-enter);
    }

    .fw-action-bar-leave-active {
        transition:
            opacity var(--motion-duration-fast) var(--motion-easing-exit),
            transform var(--motion-duration-fast) var(--motion-easing-exit);
    }

    .fw-action-bar-enter-from,
    .fw-action-bar-leave-to {
        opacity: 0;
        transform: translateY(var(--space-3));
    }
}

// High contrast drops the shadow and the fill: the bar keeps an outline, so it doesn't melt into the page.
@media (forced-colors: active) {
    .fw-action-bar {
        outline: var(--border-width-1) solid CanvasText;
    }
}
</style>
