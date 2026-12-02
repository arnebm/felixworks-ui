<template>
    <div
        class="fw-text-input"
        :class="{
            'fw-text-input-on-card': surface === 'card',
            'is-disabled': disabled,
            'is-error': error,
        }"
    >
        <label v-if="label" :for="inputId" class="fw-text-input-label">
            {{ label }}<span v-if="required" class="fw-text-input-required" aria-hidden="true">*</span>
        </label>
        <div class="fw-text-input-field">
            <FwIcon
                v-if="error"
                class="fw-text-input-icon fw-text-input-icon-error"
                name="warning"
                weight="bold"
                size="sm"
            />
            <FwIcon
                v-else-if="type === 'search'"
                class="fw-text-input-icon"
                name="magnifying-glass"
                size="sm"
            />
            <!-- Other attributes (autocomplete, inputmode, min, max, step, maxlength, name, aria-describedby) go to the input. -->
            <input
                :id="inputId"
                ref="input"
                v-model="model"
                v-bind="$attrs"
                class="fw-text-input-input"
                :type="inputType"
                :placeholder="placeholder || undefined"
                :required="required"
                :disabled="disabled"
                :aria-label="label ? undefined : ariaLabel || undefined"
                :aria-invalid="error ? 'true' : undefined"
            >
            <span v-if="confirmed && !error" class="fw-text-input-confirmed">
                <FwIcon name="check" weight="bold" :size="12" />
            </span>
            <button
                v-if="canClear"
                type="button"
                class="fw-text-input-action"
                :aria-label="clearLabel || undefined"
                @click="clear"
            >
                <FwIcon class="fw-text-input-icon" name="x" size="sm" />
            </button>
            <button
                v-if="type === 'password'"
                type="button"
                class="fw-text-input-action"
                :disabled="disabled"
                :aria-label="(showPassword ? hidePasswordLabel : showPasswordLabel) || undefined"
                :aria-pressed="showPassword ? 'true' : 'false'"
                @click="showPassword = !showPassword"
            >
                <FwIcon class="fw-text-input-icon" :name="showPassword ? 'eye-slash' : 'eye'" size="sm" />
            </button>
        </div>
    </div>
</template>

<script lang="ts" setup>
// Validation (required, e-mail, IBAN, password rules) stays in the app: it sets `error` and `confirmed`.
import { computed, ref, useId, useTemplateRef } from 'vue'
import { FwIcon } from '../FwIcon'

import type { FwTextInputProps } from './FwTextInput.types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<FwTextInputProps>(), {
    ariaLabel: '',
    clearLabel: '',
    confirmed: false,
    disabled: false,
    error: false,
    hidePasswordLabel: '',
    label: '',
    placeholder: '',
    required: false,
    showPasswordLabel: '',
    surface: 'page',
    type: 'text',
})

/** The value. */
const model = defineModel<number | string>({ default: '' })

const input = useTemplateRef<HTMLInputElement>('input')

const autoId = useId()
const inputId = computed(() => props.id || `fw-text-input-${autoId}`)

const showPassword = ref(false)
const inputType = computed(() => (props.type === 'password' && showPassword.value ? 'text' : props.type))
const canClear = computed(() => props.type === 'search' && model.value !== '' && !props.disabled)

function clear() {
    model.value = ''
    input.value?.focus()
}
</script>

<style lang="scss">
// The same field as FwDropdown: fill, 1px line, a 2px focus line and radius-md top corners.
.fw-text-input {
    --fw-text-input-bg: var(--color-bg-field);
    --fw-text-input-line: var(--color-border-field);
    --fw-text-input-hover: var(--color-bg-field-hover);

    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    color: var(--color-text-default);
    font-family: var(--font-sans);

    *,
    *::before,
    *::after {
        box-sizing: border-box;
    }

    &.is-disabled {
        opacity: var(--opacity-disabled);
    }
}

// On a white card: beige fill and a lighter line.
.fw-text-input-on-card {
    --fw-text-input-bg: var(--color-bg-field-on-card);
    --fw-text-input-line: var(--color-border-field-on-card);
    --fw-text-input-hover: var(--color-bg-field-hover-on-card);
}

.fw-text-input-label {
    font: var(--text-type-label-sm);
}

.fw-text-input-required {
    margin-left: var(--space-1);
}

.fw-text-input-field {
    position: relative;
    display: flex;
    gap: var(--space-2);
    align-items: center;
    min-height: var(--input-height);
    padding: 0 var(--space-3);
    border-bottom: 1px solid var(--fw-text-input-line);
    border-radius: var(--radius-md) var(--radius-md) 0 0;
    background: var(--fw-text-input-bg);
    cursor: text;

    .fw-text-input:not(.is-disabled) &:hover:not(:focus-within) {
        background: var(--fw-text-input-hover);
    }

    // The hover and focus line: 2px in color-border-focus, grown from the left. Red and always shown with an error.
    &::after {
        position: absolute;
        right: 0;
        bottom: -1px;
        left: 0;
        height: 2px;
        background: var(--color-border-focus);
        content: '';
        transform: scaleX(0);
        transform-origin: left center;
        pointer-events: none;
    }

    .fw-text-input:not(.is-disabled) &:hover::after,
    &:focus-within::after,
    .is-error > &::after {
        transform: scaleX(1);
    }

    .is-error > &::after {
        background: var(--color-border-error);
    }
}

.fw-text-input-input {
    flex: 1 1 auto;
    align-self: stretch;
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--color-text-default);
    font: var(--text-type-body-sm);

    &::placeholder {
        color: var(--color-text-placeholder);
        opacity: 1;
    }

    &::-webkit-search-cancel-button,
    &::-webkit-search-decoration {
        appearance: none;
    }

    &:disabled {
        cursor: not-allowed;
    }
}

.fw-text-input-icon-error {
    color: var(--color-icon-error);
}

.fw-text-input-confirmed {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--color-bg-success);
    color: var(--color-icon-on-success);
}

// Clear and show-password buttons: icon only, in color-text-secondary.
.fw-text-input-action {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    margin: 0 calc(var(--space-2) * -1) 0 0;
    padding: var(--space-2);
    border: 0;
    border-radius: var(--radius-md);
    background: transparent;
    color: var(--color-text-secondary);
    cursor: pointer;

    &:hover:not(:disabled) {
        color: var(--color-text-default);
    }

    &:focus-visible {
        outline: 2px solid var(--color-border-focus);
        outline-offset: -2px;
    }

    &:disabled {
        cursor: not-allowed;
    }
}

@keyframes fw-text-input-shake {
    0%,
    100% {
        transform: translateX(0);
    }

    25% {
        transform: translateX(-4px);
    }

    75% {
        transform: translateX(4px);
    }
}

@media (prefers-reduced-motion: no-preference) {
    .fw-text-input-field {
        transition: background-color 120ms ease;

        // Shrinks back to the left more slowly than it grows.
        &::after {
            transition: transform 250ms cubic-bezier(0.4, 0, 0.2, 1);
        }

        .fw-text-input:not(.is-disabled) &:hover::after,
        &:focus-within::after,
        .is-error > &::after {
            transition: transform 200ms cubic-bezier(0.2, 0, 0, 1);
        }

        // Shakes once when the error appears.
        .is-error > & {
            animation: fw-text-input-shake 300ms ease-in-out;
        }
    }
}

// High contrast: the line and fills vanish, so the field gets a real border and focus a Highlight outline.
@media (forced-colors: active) {
    .fw-text-input-field {
        border: 1px solid CanvasText;
        border-radius: var(--radius-md);

        &::after {
            display: none;
        }

        &:focus-within {
            outline: 2px solid Highlight;
            outline-offset: 1px;
        }

        .is-error > & {
            border-width: 2px;
        }
    }

    .fw-text-input-confirmed {
        border: 1px solid CanvasText;
    }
}
</style>
