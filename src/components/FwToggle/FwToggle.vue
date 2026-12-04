<template>
    <div
        class="form-check form-switch fw-toggle"
        :class="[
            `fw-toggle-${layout}`,
            {
                'fw-toggle-on': model,
                'fw-toggle-disabled': disabled,
                'fw-toggle-error': error,
                'fw-toggle-loading': loading,
                'fw-toggle-skeleton': skeleton,
            },
        ]"
        :aria-busy="skeleton ? 'true' : undefined"
    >
        <!-- Loading: the switch and the text lines in their real sizes; nothing to click or focus. -->
        <div
            v-if="skeleton"
            class="fw-toggle-row"
        >
            <span class="fw-toggle-control">
                <FwSkeleton
                    shape="rect"
                    :width="40"
                    :height="24"
                    radius="pill"
                />
            </span>
            <span class="fw-toggle-text">
                <FwSkeleton
                    :type="layout === 'stacked' ? 'label-sm' : 'body-md'"
                    :width="skeletonWidth(label)"
                />
                <FwSkeleton
                    v-if="hasDescription"
                    type="body-sm"
                    width="60%"
                />
            </span>
        </div>
        <div
            v-else
            class="fw-toggle-row"
        >
            <span class="fw-toggle-control">
                <input
                    :id="inputId"
                    ref="input"
                    class="form-check-input fw-toggle-input"
                    type="checkbox"
                    role="switch"
                    :name="name"
                    :checked="model"
                    :disabled="disabled"
                    :aria-label="hasLabel ? undefined : ariaLabel"
                    :aria-describedby="describedBy"
                    :aria-invalid="error ? 'true' : undefined"
                    :aria-busy="loading ? 'true' : undefined"
                    @click="onClick"
                    @change="onChange"
                >
                <span
                    class="fw-toggle-knob"
                    aria-hidden="true"
                >
                    <span
                        v-if="loading"
                        class="fw-toggle-spinner"
                    ></span>
                </span>
            </span>
            <span
                v-if="hasLabel || hasDescription"
                class="fw-toggle-text"
            >
                <label
                    v-if="hasLabel"
                    class="form-check-label fw-toggle-label"
                    :for="inputId"
                ><slot>{{ label }}</slot></label>
                <span
                    v-if="hasDescription"
                    :id="descriptionId"
                    class="fw-toggle-description"
                ><slot name="description">{{ description }}</slot></span>
            </span>
        </div>
        <span
            v-if="loading && loadingLabel && !skeleton"
            class="visually-hidden"
            role="status"
        >{{ loadingLabel }}</span>
        <div
            v-if="hasError && !skeleton"
            :id="errorId"
            class="fw-toggle-error-text"
        >
            <FwIcon
                class="fw-toggle-error-icon"
                name="warning"
                weight="bold"
                size="sm"
            />
            <span>{{ errorText }}</span>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, useId, useTemplateRef } from 'vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'
import { skeletonWidth } from '../../utils/skeleton'

import type { FwToggleProps } from './FwToggle.types'

const props = withDefaults(defineProps<FwToggleProps>(), {
    ariaLabel: undefined,
    description: '',
    disabled: false,
    error: false,
    errorText: '',
    id: undefined,
    label: '',
    layout: 'inline',
    loading: false,
    loadingLabel: '',
    name: undefined,
    skeleton: false,
})

const emit = defineEmits<{
    /** The user switched it: the new state. Not emitted while loading. */
    change: [on: boolean]
}>()

/** On or off. */
const model = defineModel<boolean>({ default: false })

const slots = defineSlots<{
    /** The label. Replaces `label`. */
    'default'?(): unknown
    /** Replaces `description`. */
    'description'?(): unknown
}>()

const generatedId = `fw-toggle-${useId()}`
const inputId = computed(() => props.id ?? generatedId)
const descriptionId = computed(() => `${inputId.value}-description`)
const errorId = computed(() => `${inputId.value}-error`)
const hasLabel = computed(() => Boolean(props.label) || Boolean(slots.default))
const hasDescription = computed(() => Boolean(props.description) || Boolean(slots.description))
const hasError = computed(() => props.error && Boolean(props.errorText))
const describedBy = computed(() => [hasDescription.value && descriptionId.value, hasError.value && errorId.value]
    .filter(Boolean)
    .join(' ') || undefined)

const input = useTemplateRef<HTMLInputElement>('input')

function onClick(event: MouseEvent) {
    // A checkbox flips before its change event, so a click while saving is cancelled here.
    if (props.loading) event.preventDefault()
}

function onChange(event: Event) {
    const next = (event.target as HTMLInputElement).checked
    model.value = next
    emit('change', next)
    // When the owner keeps the value (it saves first, or refuses), the switch goes back to the value it is given.
    void nextTick(() => {
        if (input.value) input.value.checked = model.value
    })
}

onMounted(() => {
    if (isDev() && !props.skeleton && !hasLabel.value && !props.ariaLabel) {
        console.warn('[FwToggle] A toggle without a label needs an aria-label.')
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

// `.form-check.form-switch.fw-toggle`: Bootstrap's .form-check, .form-switch and .form-check-input set the same
// properties, so this has to win whatever the CSS order.
.form-check.form-switch.fw-toggle {
    --fw-toggle-ring: var(--color-border-field-strong);
    --fw-toggle-knob: var(--color-bg-muted-strong);
    --fw-toggle-fill: var(--color-bg-accent-selected);
    --fw-toggle-nudge: 0px;

    display: inline-flex;
    flex-direction: column;
    align-items: flex-start;
    min-height: 0;
    margin: 0;
    padding: 0;
    font: var(--type-body-md);
    color: var(--color-text-default);

    &.fw-toggle-error:not(.fw-toggle-on) {
        --fw-toggle-ring: var(--color-border-danger-strong);
        --fw-toggle-knob: var(--color-icon-danger);
    }

    // On and error: the track fills red, the knob stays white.
    &.fw-toggle-error {
        --fw-toggle-fill: var(--color-bg-action-danger);
    }

    &.fw-toggle-disabled {
        opacity: var(--opacity-disabled);
    }

    &.fw-toggle-between {
        display: flex;
        width: 100%;
    }
}

.fw-toggle-row {
    position: relative;
    display: flex;
    gap: var(--space-2);
    align-items: flex-start;
    min-height: var(--size-control-md);
    padding: var(--space-2) 0;
    cursor: pointer;

    .fw-toggle-disabled & {
        cursor: not-allowed;
    }

    .fw-toggle-loading & {
        cursor: progress;
    }

    .fw-toggle-skeleton & {
        cursor: default;
    }

    .fw-toggle-between & {
        justify-content: space-between;
        width: 100%;
    }

    .fw-toggle-stacked & {
        flex-direction: column;
        gap: var(--space-1);
        min-height: 0;
        padding: 0 0 var(--space-2);
    }
}

// The switch goes after the text in the between and stacked layouts.
.fw-toggle-between .fw-toggle-control,
.fw-toggle-stacked .fw-toggle-control {
    order: 2;
}

.fw-toggle-control {
    position: relative;
    display: flex;
    flex: none;
}

// The track: 40 × 24px, a ring when off, filled when on. The knob is drawn on top of it.
.form-check.form-switch.fw-toggle .fw-toggle-input {
    --bs-form-switch-bg: none;

    position: relative;
    z-index: 1;
    float: none;
    box-sizing: border-box;
    width: var(--size-control-md);
    height: var(--size-icon-md);
    margin: 0;
    background-color: transparent;
    background-image: none;
    border: var(--border-width-2) solid var(--fw-toggle-ring);
    border-radius: var(--radius-pill);
    box-shadow: none;
    opacity: 1;
    cursor: inherit;

    @include focus-ring;

    // Bootstrap fades a disabled input itself; the whole toggle is faded instead.
    &:disabled {
        opacity: 1;
    }
}

.fw-toggle-knob {
    position: absolute;
    top: var(--space-1);
    left: var(--space-1);
    z-index: 2;
    display: grid;
    place-items: center;
    width: var(--size-icon-sm);
    height: var(--size-icon-sm);
    background: var(--fw-toggle-knob);
    border-radius: var(--radius-circle);
    pointer-events: none;
    transform: translateX(var(--fw-toggle-nudge));
}

.form-check.form-switch.fw-toggle.fw-toggle-on {
    --fw-toggle-ring: var(--fw-toggle-fill);

    .fw-toggle-input {
        background-color: var(--fw-toggle-fill);
    }

    .fw-toggle-knob {
        background: var(--color-icon-default-on-inverse);
        transform: translateX(calc(var(--space-4) + var(--fw-toggle-nudge)));
    }
}

// Hover and pressed: the knob nudges 2px towards the other side; an off ring darkens.
.fw-toggle:not(.fw-toggle-disabled, .fw-toggle-loading) .fw-toggle-row:hover {
    --fw-toggle-nudge: var(--space-0-5);
}

.fw-toggle:not(.fw-toggle-disabled, .fw-toggle-loading, .fw-toggle-on, .fw-toggle-error) .fw-toggle-row:hover {
    --fw-toggle-ring: var(--color-border-field-strong-hover);
}

.fw-toggle.fw-toggle-on:not(.fw-toggle-disabled, .fw-toggle-loading) .fw-toggle-row:hover {
    --fw-toggle-nudge: calc(var(--space-0-5) * -1);
}

// The label covers the row, so the whole row is the target. The input stays above it.
.form-check.fw-toggle .fw-toggle-label {
    cursor: inherit;
    opacity: 1;

    &::after {
        position: absolute;
        inset: 0;
        content: '';
    }

    .fw-toggle-stacked & {
        font: var(--type-label-sm);
    }
}

.fw-toggle-text {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
}

.fw-toggle-description {
    font: var(--type-body-sm);
    color: var(--color-text-muted);
}

// The spinner sits in the knob, in the colour of the track behind it.
.fw-toggle-spinner {
    box-sizing: border-box;
    width: calc(var(--size-icon-sm) - var(--space-1));
    height: calc(var(--size-icon-sm) - var(--space-1));
    border: var(--border-width-2) solid var(--color-bg-page);
    border-top-color: transparent;
    border-radius: var(--radius-circle);

    .fw-toggle-on & {
        border-color: var(--fw-toggle-fill);
        border-top-color: transparent;
    }

    // Without motion the spinner stands still: aria-busy and the cursor still say it is busy.
    @include motion {
        animation: fw-toggle-spin calc(var(--motion-duration-slow) * 1.5) linear infinite;
    }
}

.fw-toggle-error-text {
    display: flex;
    gap: var(--space-1);
    align-items: flex-start;
    margin-bottom: var(--space-2);
    font: var(--type-body-sm);
    color: var(--color-text-danger);
}

.fw-toggle-error-icon {
    flex: none;
    margin-top: calc((var(--type-body-sm-line-height) - var(--size-icon-sm)) / 2);
    color: var(--color-icon-danger);
}

@include motion {
    .form-check.form-switch.fw-toggle .fw-toggle-input {
        transition:
            background-color var(--motion-duration-fast) var(--motion-easing-standard),
            border-color var(--motion-duration-fast) var(--motion-easing-standard);
    }

    .fw-toggle-knob {
        transition:
            transform var(--motion-duration-fast) var(--motion-easing-enter),
            background-color var(--motion-duration-fast) var(--motion-easing-standard);
    }
}

// High contrast drops backgrounds: the track keeps a real border, on is a Highlight track with a HighlightText knob.
@media (forced-colors: active) {
    .form-check.form-switch.fw-toggle .fw-toggle-input {
        forced-color-adjust: none;
        background-color: Canvas;
        border-color: CanvasText;
    }

    .fw-toggle-knob {
        forced-color-adjust: none;
        background: CanvasText;
    }

    .form-check.form-switch.fw-toggle.fw-toggle-on {
        .fw-toggle-input {
            background-color: Highlight;
            border-color: Highlight;
        }

        .fw-toggle-knob {
            background: HighlightText;
        }
    }

    .form-check.form-switch.fw-toggle.fw-toggle-disabled {
        .fw-toggle-input {
            border-color: GrayText;
        }

        .fw-toggle-knob {
            background: GrayText;
        }
    }

    .form-check.form-switch.fw-toggle.fw-toggle-disabled.fw-toggle-on .fw-toggle-input {
        background-color: GrayText;
    }
}

@keyframes fw-toggle-spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
