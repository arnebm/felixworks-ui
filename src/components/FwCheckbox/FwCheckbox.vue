<template>
    <div
        class="fw-checkbox"
        :class="[
            `fw-checkbox-${variant}`,
            {
                'is-on': shownOn,
                'is-mixed': shownMixed,
                'is-preview': previewTarget !== null,
                'is-disabled': disabled,
                'is-error': error,
                'is-locked': locked,
                'is-loading': loading,
            },
        ]"
    >
        <input
            :id="inputId"
            class="fw-checkbox-input"
            type="checkbox"
            :name="name"
            :value="value"
            :checked="checked"
            :indeterminate="mixed"
            :disabled="disabled"
            :aria-label="ariaLabel"
            :aria-describedby="hasDescription ? descriptionId : undefined"
            :aria-invalid="error ? 'true' : undefined"
            :aria-disabled="blocked ? 'true' : undefined"
            :aria-busy="loading ? 'true' : undefined"
            @click="onClick"
            @change="onChange"
        >
        <label class="fw-checkbox-body" :for="inputId">
            <span class="fw-checkbox-control" aria-hidden="true">
                <span v-if="loading" class="fw-checkbox-spinner"></span>
                <span v-else class="fw-checkbox-box">
                    <FwIcon
                        class="fw-checkbox-mark fw-checkbox-tick"
                        name="check"
                        weight="bold"
                        size="sm"
                    />
                    <FwIcon
                        class="fw-checkbox-mark fw-checkbox-dash"
                        name="minus"
                        weight="bold"
                        size="sm"
                    />
                </span>
            </span>
            <span v-if="label || $slots.default || hasDescription" class="fw-checkbox-text">
                <span class="fw-checkbox-label"><slot>{{ label }}</slot></span>
                <span v-if="hasDescription" :id="descriptionId" class="fw-checkbox-description">
                    <slot name="description">{{ description }}</slot>
                </span>
            </span>
            <span v-if="$slots.aside" class="fw-checkbox-aside"><slot name="aside" /></span>
        </label>
        <span v-if="loading && loadingLabel" class="fw-checkbox-sr" role="status">{{ loadingLabel }}</span>
    </div>
</template>

<script lang="ts" setup>
import { computed, useId, useSlots } from 'vue'
import FwIcon from '../FwIcon/FwIcon.vue'

import type { FwCheckboxModel, FwCheckboxProps } from './FwCheckbox.types'

const props = withDefaults(defineProps<FwCheckboxProps>(), {
    disabled: false,
    error: false,
    indeterminate: false,
    loading: false,
    locked: false,
    preview: false,
    variant: 'default',
})

const emit = defineEmits<{
    (e: 'change', checked: boolean): void
}>()

const model = defineModel<FwCheckboxModel>({ default: false })
const slots = useSlots()

const autoId = useId()
const inputId = computed(() => props.id ?? `fw-checkbox-${autoId}`)
const descriptionId = computed(() => `${inputId.value}-description`)
const hasDescription = computed(() => !!props.description || !!slots.description)

const checked = computed(() => {
    if (props.locked) return true
    if (Array.isArray(model.value)) return props.value !== undefined && model.value.includes(props.value)
    return model.value
})
const mixed = computed(() => props.indeterminate && !props.locked)
const blocked = computed(() => props.locked || props.loading)

const previewTarget = computed<boolean | null>(() => {
    if (!props.preview || props.disabled || props.locked) return null
    return !(checked.value && !mixed.value)
})
const shownOn = computed(() => previewTarget.value ?? (checked.value || mixed.value))
const shownMixed = computed(() => previewTarget.value === null && mixed.value)

function onClick(event: MouseEvent) {
    if (blocked.value) event.preventDefault()
}

function onChange(event: Event) {
    const next = (event.target as HTMLInputElement).checked
    if (Array.isArray(model.value)) {
        const rest = model.value.filter(item => item !== props.value)
        model.value = next && props.value !== undefined ? [...rest, props.value] : rest
    }
    else {
        model.value = next
    }
    emit('change', next)
}
</script>

<style lang="scss">
.fw-checkbox {
    --fw-checkbox-ring: var(--text-muted);
    --fw-checkbox-on-bg: var(--checkbox-on-bg);
    --fw-checkbox-on-fg: var(--checkbox-on-fg);

    position: relative;
    display: inline-flex;
    color: var(--text-default);
    font-family: var(--font-sans);

    &.is-error {
        --fw-checkbox-ring: var(--status-danger);
        --fw-checkbox-on-bg: var(--status-danger);
        --fw-checkbox-on-fg: var(--checkbox-error-fg);
    }

    &.is-locked {
        --fw-checkbox-on-bg: var(--text-muted);
        --fw-checkbox-on-fg: var(--checkbox-locked-fg);
    }

    &.is-disabled {
        opacity: var(--opacity-disabled);
    }
}

.fw-checkbox-input {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: 0;
    overflow: hidden;
    clip-path: inset(50%);
    opacity: 0;
}

.fw-checkbox-body {
    display: flex;
    gap: var(--space-8);
    align-items: flex-start;
    min-height: var(--size-control-md);
    margin: 0;
    padding-block: var(--space-10);
    font-size: var(--font-size-16);
    line-height: var(--line-height-20);
    cursor: pointer;
    user-select: none;

    .fw-checkbox.is-disabled & {
        cursor: not-allowed;
    }

    .fw-checkbox.is-locked & {
        cursor: default;
    }

    .fw-checkbox.is-loading & {
        cursor: progress;
    }
}

.fw-checkbox-control {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;
    width: 20px;
    height: 20px;

    &::before {
        position: absolute;
        inset: -10px;
        border-radius: var(--radius-pill);
        background: var(--text-default);
        content: '';
        opacity: 0;
    }
}

.fw-checkbox-box {
    position: relative;
    box-sizing: border-box;
    width: 20px;
    height: 20px;
    border: 2px solid var(--fw-checkbox-ring);
    border-radius: var(--radius-sm);
    background: transparent;

    .fw-checkbox.is-on & {
        border-color: var(--fw-checkbox-on-bg);
        background: var(--fw-checkbox-on-bg);
    }

    .fw-checkbox.is-preview & {
        border-color: var(--fw-checkbox-on-bg);
        background: transparent;
    }
}

.fw-checkbox-mark {
    position: absolute;
    top: 50%;
    left: 50%;
    color: var(--fw-checkbox-on-fg);
    clip-path: inset(0 100% 0 0);
    transform: translate(-50%, -50%);

    .fw-checkbox.is-preview & {
        color: var(--fw-checkbox-on-bg);
    }

    .fw-checkbox.is-on:not(.is-mixed) &.fw-checkbox-tick,
    .fw-checkbox.is-mixed &.fw-checkbox-dash {
        clip-path: inset(0);
    }
}

.fw-checkbox-spinner {
    box-sizing: border-box;
    width: var(--size-icon-sm);
    height: var(--size-icon-sm);
    border: 2px solid var(--text-default);
    border-top-color: transparent;
    border-radius: var(--radius-pill);
    animation: fw-checkbox-spin 2s linear infinite;
}

.fw-checkbox:not(.is-disabled, .is-locked, .is-loading) .fw-checkbox-body:hover .fw-checkbox-control::before {
    opacity: var(--opacity-hover);
}

.fw-checkbox:not(.is-disabled, .is-locked, .is-loading) .fw-checkbox-body:active .fw-checkbox-control::before {
    opacity: var(--opacity-pressed);
}

.fw-checkbox:not(.is-disabled, .is-on, .is-error) .fw-checkbox-body:hover .fw-checkbox-box {
    border-color: var(--text-default);
}

.fw-checkbox-text {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    min-width: 0;
}

.fw-checkbox-description {
    color: var(--text-muted);
    font-size: var(--font-size-14);
    line-height: var(--line-height-16);
}

.fw-checkbox-aside {
    flex: none;
    margin-inline-start: auto;
    padding-inline-start: var(--space-16);
    white-space: nowrap;
}

.fw-checkbox-input:focus-visible + .fw-checkbox-body .fw-checkbox-control {
    border-radius: var(--radius-sm);
    outline: 2px solid var(--focus-ring);
    outline-offset: 2px;
}

.fw-checkbox-card {
    display: flex;

    .fw-checkbox-body {
        box-sizing: border-box;
        flex: 1 1 auto;
        min-height: var(--size-control-lg);
        padding: var(--space-16);
        border: 1px solid var(--field-line);
        border-radius: var(--radius-md);
        background: var(--surface-card);
    }

    .fw-checkbox-label {
        font-weight: var(--font-weight-medium);
    }

    .fw-checkbox-control::before {
        display: none;
    }

    &:not(.is-disabled, .is-locked, .is-loading) .fw-checkbox-body:hover {
        background: color-mix(in srgb, var(--text-default) calc(var(--opacity-hover) * 100%), var(--surface-card));
    }

    &:not(.is-disabled, .is-locked, .is-loading) .fw-checkbox-body:active {
        background: color-mix(in srgb, var(--text-default) calc(var(--opacity-pressed) * 100%), var(--surface-card));
    }

    &:not(.is-disabled, .is-locked, .is-loading, .is-on, .is-error) .fw-checkbox-body:hover {
        border-color: var(--text-default);
    }

    &.is-on:not(.is-preview) .fw-checkbox-body {
        border-color: var(--fw-checkbox-on-bg);
        box-shadow: inset 0 0 0 1px var(--fw-checkbox-on-bg);
    }

    &.is-error .fw-checkbox-body {
        border-color: var(--status-danger);
    }

    .fw-checkbox-input:focus-visible + .fw-checkbox-body {
        outline: 2px solid var(--focus-ring);
        outline-offset: 2px;
    }

    .fw-checkbox-input:focus-visible + .fw-checkbox-body .fw-checkbox-control {
        outline: 0;
    }
}

.fw-checkbox-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
}

@keyframes fw-checkbox-spin {
    to {
        transform: rotate(360deg);
    }
}

@media (prefers-reduced-motion: no-preference) {
    .fw-checkbox-control::before {
        transition: opacity 120ms ease-out;
    }

    .fw-checkbox-box {
        transition: background-color 120ms ease-in, border-color 120ms ease-in;

        .fw-checkbox.is-on & {
            transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
        }
    }

    .fw-checkbox-mark {
        transition: clip-path 100ms ease-in;

        .fw-checkbox.is-on:not(.is-mixed) &.fw-checkbox-tick,
        .fw-checkbox.is-mixed &.fw-checkbox-dash {
            transition: clip-path 200ms cubic-bezier(0.2, 0, 0, 1) 40ms;
        }
    }

    .fw-checkbox-card .fw-checkbox-body {
        transition: background-color 120ms ease-out, border-color 120ms ease-out, box-shadow 120ms ease-out;
    }

    .fw-checkbox-spinner {
        animation-duration: 700ms;
    }
}

@media (forced-colors: active) {
    .fw-checkbox-box {
        border-color: CanvasText;

        .fw-checkbox.is-on & {
            border-color: Highlight;
            background: Highlight;
        }
    }

    .fw-checkbox-mark {
        color: HighlightText;
    }
}
</style>
