<template>
    <div
        class="form-check fw-radio"
        :class="[
            `fw-radio-${kind}`,
            {
                'fw-radio-checked': checked,
                'fw-radio-disabled': isDisabled,
                'fw-radio-error': isInvalid,
                'fw-radio-skeleton': isSkeleton,
            },
        ]"
        :aria-busy="isSkeleton ? 'true' : undefined"
    >
        <!-- Loading: a ring and the text lines in their real sizes; nothing to click or focus. -->
        <template v-if="isSkeleton">
            <span class="fw-radio-control">
                <FwSkeleton
                    shape="circle"
                    :size="20"
                />
            </span>
            <span class="fw-radio-text">
                <FwSkeleton
                    :type="kind === 'card' ? 'label-md' : 'body-md'"
                    :width="skeletonWidth(label)"
                />
                <FwSkeleton
                    v-if="hasDescription"
                    type="body-sm"
                    width="60%"
                />
            </span>
        </template>
        <template v-else>
            <span class="fw-radio-control">
                <input
                    :id="inputId"
                    ref="input"
                    class="form-check-input fw-radio-input"
                    type="radio"
                    :name="radioName"
                    :value="value"
                    :checked="checked"
                    :disabled="isDisabled"
                    :required="group?.required || undefined"
                    :aria-label="ariaLabel"
                    :aria-describedby="describedBy"
                    :aria-invalid="isInvalid ? 'true' : undefined"
                    @change="onChange"
                >
                <span
                    class="fw-radio-dot"
                    aria-hidden="true"
                ></span>
            </span>
            <span
                v-if="hasLabel || hasDescription"
                class="fw-radio-text"
            >
                <label
                    v-if="hasLabel"
                    class="form-check-label fw-radio-label"
                    :for="inputId"
                ><slot>{{ label }}</slot></label>
                <span
                    v-if="hasDescription"
                    :id="descriptionId"
                    class="fw-radio-description"
                ><slot name="description">{{ description }}</slot></span>
            </span>
            <span
                v-if="slots.aside"
                class="fw-radio-aside"
            ><slot name="aside" /></span>
        </template>
    </div>
</template>

<script lang="ts" setup>
import { computed, inject, onBeforeUnmount, onMounted, useId, useTemplateRef } from 'vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { fwRadioGroupKey } from '../FwRadioGroup/context'
import { isDev } from '../../utils/env'
import { skeletonWidth } from '../../utils/skeleton'

import type { FwRadioProps, FwRadioValue } from './FwRadio.types'

const props = withDefaults(defineProps<FwRadioProps>(), {
    ariaLabel: undefined,
    description: '',
    disabled: false,
    error: false,
    id: undefined,
    label: '',
    name: undefined,
    skeleton: false,
    variant: undefined,
})

const emit = defineEmits<{
    /** The user chose this radio: its value. */
    change: [value: FwRadioValue]
}>()

/** The chosen value, shared by every radio of one choice. This radio is chosen when it equals `value`. In a FwRadioGroup the group holds it. */
const model = defineModel<FwRadioValue | null>({ default: null })

const slots = defineSlots<{
    /** The label. Replaces `label`. */
    'default'?(): unknown
    /** Replaces `description`. */
    'description'?(): unknown
    /** Trailing content, such as a price or a badge. Not interactive: the whole row chooses the radio. */
    'aside'?(): unknown
}>()

// In a FwRadioGroup the group holds the value, the name and the shared states.
const group = inject(fwRadioGroupKey, null)

const generatedId = `fw-radio-${useId()}`
const inputId = computed(() => props.id ?? generatedId)
const descriptionId = computed(() => `${inputId.value}-description`)
const hasLabel = computed(() => Boolean(props.label) || Boolean(slots.default))
const hasDescription = computed(() => Boolean(props.description) || Boolean(slots.description))
const checked = computed(() => (group ? group.value : model.value) === props.value)
const radioName = computed(() => props.name ?? group?.name)
const isDisabled = computed(() => props.disabled || Boolean(group?.disabled))
const isInvalid = computed(() => props.error || Boolean(group?.invalid))
const isSkeleton = computed(() => props.skeleton || Boolean(group?.skeleton))
const kind = computed(() => props.variant ?? group?.variant ?? 'default')
const describedBy = computed(() => [hasDescription.value && descriptionId.value, group?.describedBy]
    .filter(Boolean)
    .join(' ') || undefined)

const input = useTemplateRef<HTMLInputElement>('input')

function onChange() {
    if (group) {
        const ignored = group.loading
        group.choose(props.value)
        if (!ignored) emit('change', props.value)
        return
    }
    model.value = props.value
    emit('change', props.value)
}

// While the group loads, a pick is ignored: the group asks every radio to show the value again.
const key = Symbol('FwRadio')
group?.register(key, () => {
    if (input.value) input.value.checked = checked.value
})
onBeforeUnmount(() => group?.unregister(key))

onMounted(() => {
    if (!isDev() || isSkeleton.value) return
    if (!hasLabel.value && !props.ariaLabel) {
        console.warn('[FwRadio] A radio without a label needs an aria-label.')
    }
    if (!radioName.value) {
        console.warn('[FwRadio] Give the radios of one choice the same name, so the arrow keys move between them.')
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

// `.form-check.fw-radio`: Bootstrap's .form-check and .form-check-input set the same properties, so this has to win
// whatever the CSS order.
// The --fw-radio-* variables are its colours. A parent on a dark surface (FwMenu) sets them to its own tokens.
.form-check.fw-radio {
    --fw-radio-ring: var(--color-border-field-strong);
    --fw-radio-ring-hover: var(--color-border-field-strong-hover);
    --fw-radio-fill: var(--color-bg-accent-selected);
    --fw-radio-halo: var(--color-bg-default-hover);
    --fw-radio-text: var(--color-text-default);
    --fw-radio-text-muted: var(--color-text-muted);

    position: relative;
    display: inline-flex;
    gap: var(--space-2);
    align-items: flex-start;
    min-height: var(--size-control-md);
    margin: 0;
    padding: var(--space-2-5) 0;
    font: var(--type-body-md);
    color: var(--fw-radio-text);
    cursor: pointer;

    &.fw-radio-error {
        --fw-radio-ring: var(--color-border-danger-strong);
        --fw-radio-ring-hover: var(--color-border-danger-strong);
        --fw-radio-fill: var(--color-bg-danger);
    }

    &.fw-radio-disabled {
        cursor: not-allowed;
        opacity: var(--opacity-disabled);
    }
}

// Loading: no pointer, no halo.
.form-check.fw-radio.fw-radio-skeleton {
    cursor: default;

    .fw-radio-control::before {
        display: none;
    }
}

// The ring with a 40px hover halo behind it. The ring is 16px inside a 2px border: 20px, as the checkbox.
.fw-radio-control {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;

    &::before {
        position: absolute;
        inset: calc((var(--size-control-md) - var(--size-icon-sm)) / -2 + var(--border-width-2));
        content: '';
        background: var(--fw-radio-halo);
        border-radius: var(--radius-circle);
        opacity: 0;
    }
}

.form-check.fw-radio .fw-radio-input {
    --bs-form-check-bg: transparent;
    --bs-form-check-bg-image: none;

    // Above the label's overlay, so a click on the ring reaches the input itself.
    position: relative;
    z-index: 1;
    float: none;
    box-sizing: content-box;
    width: var(--size-icon-sm);
    height: var(--size-icon-sm);
    margin: 0;
    background-color: transparent;
    border: var(--border-width-2) solid var(--fw-radio-ring);
    border-radius: var(--radius-circle);
    box-shadow: none;
    opacity: 1;
    cursor: inherit;

    @include focus-ring;

    // The hover halo is part of the input, so a click anywhere on it chooses the radio, also where it sticks out of the
    // root and without a label.
    &::before {
        position: absolute;
        inset: calc((var(--size-control-md) - var(--size-icon-sm)) / -2);
        content: '';
        border-radius: var(--radius-circle);
    }

    // Bootstrap fades a disabled input itself; the whole radio is faded instead.
    &:disabled {
        opacity: 1;
    }
}

// The dot: 10px, in the middle of the ring. It grows from the centre when the radio is chosen.
.fw-radio-dot {
    position: absolute;
    z-index: 2;
    width: calc(var(--size-icon-sm) - var(--space-1-5));
    height: calc(var(--size-icon-sm) - var(--space-1-5));
    background: var(--fw-radio-fill);
    border-radius: var(--radius-circle);
    pointer-events: none;
    transform: scale(0);
}

// The label covers the whole radio, so the row (or the card) is the target. The input stays above it.
.form-check.fw-radio .fw-radio-label {
    cursor: inherit;
    opacity: 1;

    &::after {
        position: absolute;
        inset: 0;
        content: '';
    }
}

.fw-radio-text {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
}

.fw-radio-description {
    font: var(--type-body-sm);
    color: var(--fw-radio-text-muted);
}

.fw-radio-aside {
    flex: none;
    margin-inline-start: auto;
    padding-inline-start: var(--space-4);
    white-space: nowrap;
}

// Chosen: the ring takes the fill colour and the dot shows.
.form-check.fw-radio.fw-radio-checked .fw-radio-input {
    border-color: var(--fw-radio-fill);
}

.fw-radio-checked .fw-radio-dot {
    transform: scale(1);
}

// Hover: the halo, and an empty ring darkens. Pressed keeps the hover look, as buttons do.
.fw-radio:not(.fw-radio-disabled, .fw-radio-skeleton):hover {
    .fw-radio-control::before {
        opacity: 1;
    }

    &:not(.fw-radio-checked) .fw-radio-input {
        border-color: var(--fw-radio-ring-hover);
    }
}

@include motion {
    .form-check.fw-radio .fw-radio-input {
        transition: border-color var(--motion-duration-fast) var(--motion-easing-standard);
    }

    .fw-radio-control::before {
        transition: opacity var(--motion-duration-fast) var(--motion-easing-standard);
    }

    .fw-radio-dot {
        transition: transform var(--motion-duration-fast) var(--motion-easing-exit);
    }

    .fw-radio-checked .fw-radio-dot {
        transition: transform var(--motion-duration-md) var(--motion-easing-enter);
    }
}

// Card: a bordered card is the target. The halo would spill out of it, so the card itself reacts.

.form-check.fw-radio.fw-radio-card {
    display: flex;
    min-height: var(--size-control-lg);
    padding: var(--space-4);
    border: var(--border-width-1) solid var(--color-border-field);
    border-radius: var(--radius-md);

    .fw-radio-label {
        font: var(--type-label-md);
    }

    .fw-radio-control::before,
    .fw-radio-input::before {
        display: none;
    }

    // The focus ring goes around the card.
    .fw-radio-input:focus-visible {
        outline: 0;
    }

    &:has(.fw-radio-input:focus-visible) {
        outline: var(--focus-ring-width) solid var(--color-border-default-focus);
        outline-offset: var(--focus-ring-offset);
    }

    &:not(.fw-radio-disabled, .fw-radio-skeleton):hover {
        background-color: var(--color-bg-default-hover);
    }

    &.fw-radio-checked {
        border-color: var(--color-border-accent-selected);
        box-shadow: inset 0 0 0 var(--border-width-1) var(--color-border-accent-selected);
    }

    &.fw-radio-error {
        border-color: var(--color-border-danger-strong);
        box-shadow: none;
    }
}

@include motion {
    .form-check.fw-radio.fw-radio-card {
        transition:
            background-color var(--motion-duration-fast) var(--motion-easing-standard),
            border-color var(--motion-duration-fast) var(--motion-easing-standard);
    }
}

@media (forced-colors: active) {
    // The dot is a background, which high contrast removes: the ring and the dot take the system's colours.
    .form-check.fw-radio .fw-radio-input {
        forced-color-adjust: none;
        border-color: CanvasText;
    }

    .form-check.fw-radio.fw-radio-checked .fw-radio-input {
        border-color: Highlight;
    }

    .fw-radio-dot {
        forced-color-adjust: none;
        background: Highlight;
    }

    .form-check.fw-radio.fw-radio-disabled .fw-radio-input {
        border-color: GrayText;
    }

    .form-check.fw-radio.fw-radio-card:has(.fw-radio-input:focus-visible) {
        outline-color: Highlight;
    }
}
</style>
