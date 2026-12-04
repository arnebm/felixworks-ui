<template>
    <FwField
        class="fw-input"
        :class="[
            attrs.class,
            {
                'fw-field-control-lg': size === 'lg',
                'fw-field-control-card': surface === 'card',
                'fw-field-control-invalid': error,
                'fw-input-round': round,
                'fw-input-multiline': multiline,
            },
        ]"
        :style="attrs.style"
        :control-id="controlId"
        :label="label"
        :required="required"
        :optional-label="optionalLabel"
        :helper-text="helperText"
        :error="error"
        :error-text="errorText"
        :skeleton="skeleton"
    >
        <template #skeleton>
            <FwSkeleton
                :class="{ 'fw-field-control-skeleton': !round }"
                shape="rect"
                :radius="round ? 'pill' : 'md'"
                :height="skeletonHeight"
            />
        </template>
        <template #default="{ describedBy }">
            <div
                class="fw-input-control fw-field-control"
                :class="{
                    'fw-field-control-round': round,
                    'fw-field-control-disabled': disabled,
                }"
                @click="onControlClick"
            >
                <textarea
                    v-if="multiline"
                    :id="controlId"
                    ref="control"
                    class="fw-input-field fw-field-control-input"
                    :rows="rows"
                    v-bind="fieldAttrs(describedBy)"
                    :value="modelValue ?? ''"
                    @input="onInput"
                    @change="onChange"
                    @focus="emit('focus', $event)"
                    @blur="emit('blur', $event)"
                ></textarea>
                <template v-else>
                    <FwIcon
                        v-if="leftIcon"
                        class="fw-input-icon fw-field-control-icon fw-field-control-lead"
                        :name="leftIcon"
                        size="sm"
                    />
                    <span
                        v-if="prefix"
                        class="fw-input-affix fw-field-control-lead"
                        aria-hidden="true"
                    >{{ prefix }}</span>
                    <input
                        :id="controlId"
                        ref="control"
                        class="fw-input-field fw-field-control-input"
                        :type="nativeType"
                        :inputmode="type === 'decimal' ? 'decimal' : undefined"
                        :min="type === 'number' ? min : undefined"
                        :max="type === 'number' ? max : undefined"
                        v-bind="fieldAttrs(describedBy)"
                        :value="modelValue ?? ''"
                        @input="onInput"
                        @change="onChange"
                        @focus="emit('focus', $event)"
                        @blur="emit('blur', $event)"
                    >
                    <span
                        v-if="suffix"
                        class="fw-input-affix"
                        aria-hidden="true"
                    >{{ suffix }}</span>
                    <FwIcon
                        v-if="confirmed"
                        class="fw-input-confirmed"
                        name="check-circle"
                        weight="fill"
                        size="sm"
                        :label="confirmedLabel"
                    />
                    <button
                        v-if="showClear"
                        class="fw-input-clear fw-field-control-button"
                        type="button"
                        :aria-label="clearLabel"
                        @click="clear"
                    >
                        <FwIcon
                            name="x"
                            size="sm"
                        />
                    </button>
                    <button
                        v-if="type === 'password'"
                        class="fw-input-reveal fw-field-control-button"
                        type="button"
                        :aria-label="passwordShown ? hidePasswordLabel : showPasswordLabel"
                        :disabled="disabled"
                        @click="passwordShown = !passwordShown"
                    >
                        <FwIcon
                            :name="passwordShown ? 'eye-slash' : 'eye'"
                            size="sm"
                        />
                    </button>
                    <FwIcon
                        v-if="iconRight"
                        class="fw-input-icon fw-field-control-icon"
                        :name="iconRight"
                        :weight="iconRight === 'caret-down' ? 'fill' : 'regular'"
                        size="sm"
                    />
                </template>
            </div>
        </template>
    </FwField>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, useAttrs, useId, useTemplateRef } from 'vue'
import FwField from '../FwField/FwField.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'

import type { PhosphorIconName } from '../FwIcon/phosphor-icons'
import type { FwInputProps, FwInputValue } from './FwInput.types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<FwInputProps>(), {
    ariaLabel: undefined,
    clearLabel: '',
    confirmed: false,
    confirmedLabel: '',
    disabled: false,
    error: false,
    errorText: '',
    helperText: '',
    hidePasswordLabel: '',
    iconLeft: undefined,
    iconRight: undefined,
    id: undefined,
    label: '',
    max: undefined,
    min: undefined,
    multiline: false,
    optionalLabel: '',
    placeholder: '',
    prefix: '',
    readonly: false,
    required: false,
    rows: 3,
    showPasswordLabel: '',
    size: 'md',
    skeleton: false,
    suffix: '',
    surface: 'page',
    type: 'text',
    variant: 'underline',
})

const emit = defineEmits<{
    /** The input lost focus. */
    blur: [event: FocusEvent]
    /** The user committed a value (native `change`): after `min` and `max` are applied. */
    change: [value: FwInputValue]
    /** search: the clear button emptied the field. */
    clear: []
    /** The input got focus. */
    focus: [event: FocusEvent]
}>()

/** The value: a string, or for `type="number"` a number (an empty string while the field is empty). */
const model = defineModel<FwInputValue>({ default: '' })

const attrs = useAttrs()
const generatedId = `fw-input-${useId()}`
const controlId = computed(() => props.id ?? generatedId)
const control = useTemplateRef<HTMLInputElement | HTMLTextAreaElement>('control')
const passwordShown = ref(false)

const round = computed(() => props.variant === 'round')
const leftIcon = computed<PhosphorIconName | undefined>(() => props.iconLeft ?? (props.type === 'search' ? 'magnifying-glass' : undefined))
const nativeType = computed(() => {
    if (props.type === 'decimal') return 'text'
    if (props.type === 'password' && passwordShown.value) return 'text'
    return props.type
})
const showClear = computed(() => props.type === 'search' && model.value !== '' && !props.disabled && !props.readonly)

const skeletonHeight = computed(() => {
    if (props.multiline) return `calc(${props.rows} * var(--type-body-md-line-height) + 2 * var(--space-2-5))`
    return props.size === 'lg' ? 'var(--size-control-lg)' : 'var(--size-control-md)'
})

function fieldAttrs(describedBy: string | undefined) {
    const rest = Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'class' && key !== 'style'))
    return {
        ...rest,
        placeholder: props.placeholder || undefined,
        required: props.required,
        disabled: props.disabled,
        readonly: props.readonly,
        'aria-label': props.label ? undefined : props.ariaLabel,
        'aria-invalid': props.error ? 'true' as const : undefined,
        'aria-describedby': describedBy,
    }
}

function cleanDecimal(text: string): string {
    const negative = text.trimStart().startsWith('-')
    let separator = false
    let digits = ''
    for (const char of text) {
        if (char >= '0' && char <= '9') digits += char
        else if ((char === ',' || char === '.') && !separator) {
            separator = true
            digits += char
        }
    }
    return (negative ? '-' : '') + digits
}

function toNumber(text: string): FwInputValue {
    if (text.trim() === '') return ''
    const value = Number(text)
    return Number.isNaN(value) ? '' : value
}

function clamp(value: FwInputValue): FwInputValue {
    if (typeof value !== 'number') return value
    if (props.min !== undefined && value < props.min) return props.min
    if (props.max !== undefined && value > props.max) return props.max
    return value
}

function onInput(event: Event) {
    const element = event.target as HTMLInputElement | HTMLTextAreaElement
    if (props.type === 'decimal' && !props.multiline) {
        const cleaned = cleanDecimal(element.value)
        if (cleaned !== element.value) element.value = cleaned
        model.value = cleaned
    }
    else if (props.type === 'number' && !props.multiline) model.value = toNumber(element.value)
    else model.value = element.value
}

function onChange(event: Event) {
    const element = event.target as HTMLInputElement | HTMLTextAreaElement
    let value: FwInputValue = element.value
    if (props.type === 'number' && !props.multiline) {
        value = clamp(toNumber(element.value))
        element.value = String(value)
        model.value = value
    }
    else if (props.type === 'decimal' && !props.multiline) value = cleanDecimal(element.value)
    emit('change', value)
}

function focus() {
    control.value?.focus()
}

function clear() {
    model.value = ''
    emit('clear')
    focus()
}

function onControlClick(event: MouseEvent) {
    if (props.disabled) return
    const target = event.target as Element
    if (!target.closest('button, input, textarea')) focus()
}

defineExpose({ focus })

onMounted(() => {
    if (props.skeleton) return
    if (isDev() && !props.label && !props.ariaLabel && !attrs['aria-labelledby']) {
        console.warn('[FwInput] An input without a label needs an aria-label.')
    }
    if (isDev() && props.type === 'search' && !props.clearLabel) {
        console.warn('[FwInput] A search input needs a clear-label for its clear button.')
    }
    if (isDev() && props.type === 'password' && (!props.showPasswordLabel || !props.hidePasswordLabel)) {
        console.warn('[FwInput] A password input needs a show-password-label and a hide-password-label.')
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-input-control {
    cursor: text;
}

.fw-input-field {
    &::-webkit-search-cancel-button,
    &::-webkit-search-decoration,
    &::-webkit-inner-spin-button,
    &::-webkit-outer-spin-button {
        margin: 0;
        appearance: none;
    }

    &[type='number'] {
        appearance: textfield;
    }
}

.fw-input-affix {
    flex: none;
    font: var(--type-body-md);
    color: var(--color-text-default);
}

.fw-input-confirmed {
    color: var(--color-icon-success);
}

.fw-input-multiline .fw-field-control {
    align-items: stretch;
    padding-inline-end: 0;
}

.fw-input-multiline .fw-field-control-input {
    display: block;
    min-height: var(--fw-field-control-height, var(--size-control-md));
    padding: var(--space-2-5) var(--space-3);
    resize: vertical;
}
</style>
