<template>
    <div
        class="form-check fw-checkbox"
        :class="[
            `fw-checkbox-${kind}`,
            {
                'fw-checkbox-checked': shownChecked,
                'fw-checkbox-mixed': shownMixed,
                'fw-checkbox-preview': previewTarget !== undefined,
                'fw-checkbox-disabled': isDisabled,
                'fw-checkbox-error': isInvalid,
                'fw-checkbox-locked': locked,
                'fw-checkbox-loading': isLoading,
                'fw-checkbox-skeleton': isSkeleton,
            },
        ]"
        :aria-busy="isSkeleton ? 'true' : undefined"
    >
        <!-- Loading: a box and the text lines in their real sizes; nothing to click or focus. -->
        <template v-if="isSkeleton">
            <span class="fw-checkbox-control">
                <FwSkeleton
                    shape="rect"
                    :width="20"
                    :height="20"
                    radius="sm"
                />
            </span>
            <span class="fw-checkbox-text">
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
        <span
            v-if="!isSkeleton"
            class="fw-checkbox-control"
        >
            <input
                :id="inputId"
                ref="input"
                class="form-check-input fw-checkbox-input"
                type="checkbox"
                :name="name ?? group?.name"
                :value="value"
                :checked="checked"
                :indeterminate="mixed"
                :disabled="isDisabled"
                :aria-label="ariaLabel"
                :aria-describedby="describedBy"
                :aria-invalid="isInvalid ? 'true' : undefined"
                :aria-disabled="blocked ? 'true' : undefined"
                :aria-busy="isLoading ? 'true' : undefined"
                @click="onClick"
                @change="onChange"
            >
            <span
                v-if="isLoading"
                class="fw-checkbox-spinner"
                aria-hidden="true"
            ></span>
            <template v-else>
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
            </template>
        </span>
        <span
            v-if="!isSkeleton && (hasLabel || hasDescription)"
            class="fw-checkbox-text"
        >
            <label
                v-if="hasLabel"
                class="form-check-label fw-checkbox-label"
                :for="inputId"
            ><slot>{{ label }}</slot></label>
            <span
                v-if="hasDescription"
                :id="descriptionId"
                class="fw-checkbox-description"
            ><slot name="description">{{ description }}</slot></span>
        </span>
        <span
            v-if="slots.aside && !isSkeleton"
            class="fw-checkbox-aside"
        ><slot name="aside" /></span>
        <span
            v-if="isLoading && loadingLabel"
            class="visually-hidden"
            role="status"
        >{{ loadingLabel }}</span>
    </div>
</template>

<script lang="ts" setup>
import { computed, inject, nextTick, onBeforeUnmount, onMounted, useId, useTemplateRef } from 'vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { fwCheckboxGroupKey } from '../FwCheckboxGroup/context'
import { isDev } from '../../utils/env'
import { skeletonWidth } from '../../utils/skeleton'

import type { FwCheckboxProps, FwCheckboxValue } from './FwCheckbox.types'

const props = withDefaults(defineProps<FwCheckboxProps>(), {
    ariaLabel: undefined,
    description: '',
    disabled: false,
    error: false,
    id: undefined,
    indeterminate: false,
    label: '',
    loading: false,
    loadingLabel: '',
    locked: false,
    name: undefined,
    preview: false,
    skeleton: false,
    value: undefined,
    variant: undefined,
})

const emit = defineEmits<{
    /** The user changed it: the new checked state. Not emitted while locked or loading. */
    change: [checked: boolean]
}>()

/** `true`/`false` on its own, or an array of values together with `value`. Inside FwCheckboxGroup the group holds the value. */
const model = defineModel<boolean | FwCheckboxValue[]>({ default: false })

const slots = defineSlots<{
    /** The label. Replaces `label`. */
    'default'?(): unknown
    /** Replaces `description`. */
    'description'?(): unknown
    /** Trailing content, such as a price or a badge. Not interactive: the whole row toggles the checkbox. */
    'aside'?(): unknown
}>()

const injected = inject(fwCheckboxGroupKey, null)
// Only checkboxes with a value are options of a group; its "select all" row has none.
const group = computed(() => (injected && props.value !== undefined ? injected : null))

const generatedId = `fw-checkbox-${useId()}`
const inputId = computed(() => props.id ?? generatedId)
const descriptionId = computed(() => `${inputId.value}-description`)
const hasLabel = computed(() => Boolean(props.label) || Boolean(slots.default))
const hasDescription = computed(() => Boolean(props.description) || Boolean(slots.description))

const checked = computed(() => {
    if (props.locked) return true
    if (group.value) return group.value.value.includes(props.value as FwCheckboxValue)
    if (Array.isArray(model.value)) return props.value !== undefined && model.value.includes(props.value)
    return model.value
})
const mixed = computed(() => props.indeterminate && !props.locked)
const isDisabled = computed(() => props.disabled || Boolean(injected?.disabled))
const isLoading = computed(() => props.loading || Boolean(injected?.loading))
const isSkeleton = computed(() => props.skeleton || Boolean(injected?.skeleton))
const isInvalid = computed(() => props.error || Boolean(group.value?.invalid))
const kind = computed(() => props.variant ?? injected?.variant ?? 'default')
// Locked and loading keep focus and stay in the tab order, but a click doesn't change them.
const blocked = computed(() => props.locked || isLoading.value)

// The state a click on "select all" would give, or undefined when it shows the real state.
const previewTarget = computed<boolean | undefined>(() => {
    if (isDisabled.value || blocked.value) return undefined
    if (props.preview) return !(checked.value && !mixed.value)
    const preview = group.value?.preview
    if (!preview) return undefined
    const target = preview === 'select'
    return target === checked.value ? undefined : target
})
const shownChecked = computed(() => previewTarget.value ?? (checked.value || mixed.value))
const shownMixed = computed(() => previewTarget.value === undefined && mixed.value)

const describedBy = computed(() => [hasDescription.value && descriptionId.value, group.value?.describedBy]
    .filter(Boolean)
    .join(' ') || undefined)

function onClick(event: MouseEvent) {
    // Preventing the click undoes the browser's own toggle, so the box keeps its state.
    if (blocked.value) event.preventDefault()
}

function onChange(event: Event) {
    const next = (event.target as HTMLInputElement).checked
    if (group.value) {
        group.value.toggle(props.value as FwCheckboxValue, next)
    }
    else if (Array.isArray(model.value)) {
        const rest = model.value.filter(item => item !== props.value)
        model.value = next && props.value !== undefined ? [...rest, props.value] : rest
    }
    else {
        model.value = next
    }
    emit('change', next)
    // When the owner keeps the value (it saves first, or refuses), the box goes back to the value it is given.
    void nextTick(() => {
        if (input.value) input.value.checked = checked.value
    })
}

const input = useTemplateRef<HTMLInputElement>('input')

const key = Symbol('FwCheckbox')
onMounted(() => {
    group.value?.register(key, () => ({ disabled: isDisabled.value, locked: props.locked, value: props.value as FwCheckboxValue }))
    if (isDev() && !isSkeleton.value && !hasLabel.value && !props.ariaLabel) {
        console.warn('[FwCheckbox] A checkbox without a label needs an aria-label.')
    }
})
onBeforeUnmount(() => injected?.unregister(key))
</script>

<style lang="scss">
@use '../../tokens' as *;

// `.form-check.fw-checkbox`: Bootstrap's .form-check and .form-check-input set the same properties, so this has to
// win whatever the CSS order.
.form-check.fw-checkbox {
    --fw-checkbox-ring: var(--color-border-field-strong);
    --fw-checkbox-ring-hover: var(--color-border-field-strong-hover);
    --fw-checkbox-fill: var(--color-bg-accent-selected);
    --fw-checkbox-mark: var(--color-icon-default-selected);

    position: relative;
    display: inline-flex;
    gap: var(--space-2);
    align-items: flex-start;
    min-height: var(--size-control-md);
    margin: 0;
    padding: var(--space-2-5) 0;
    font: var(--type-body-md);
    color: var(--color-text-default);
    cursor: pointer;

    &.fw-checkbox-error {
        --fw-checkbox-ring: var(--color-border-danger-strong);
        --fw-checkbox-ring-hover: var(--color-border-danger-strong);
        --fw-checkbox-fill: var(--color-bg-danger);
        --fw-checkbox-mark: var(--color-icon-default);
    }

    // Locked: checked for good. A quieter fill tells it apart from a box the user ticked.
    &.fw-checkbox-locked {
        --fw-checkbox-fill: var(--color-bg-muted-strong);
        --fw-checkbox-mark: var(--color-icon-default-selected);

        cursor: default;
    }

    &.fw-checkbox-disabled {
        cursor: not-allowed;
        opacity: var(--opacity-disabled);
    }

    &.fw-checkbox-loading {
        cursor: progress;
    }
}

// Loading: no pointer, no halo.
.form-check.fw-checkbox.fw-checkbox-skeleton {
    cursor: default;

    .fw-checkbox-control::before {
        display: none;
    }
}

// The box with a 40px hover halo behind it. The box is 16px inside a 2px ring, so the 16px check fills it exactly.
.fw-checkbox-control {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;

    &::before {
        position: absolute;
        inset: calc((var(--size-control-md) - var(--size-icon-sm)) / -2 + var(--border-width-2));
        content: '';
        background: var(--color-bg-default-hover);
        border-radius: var(--radius-circle);
        opacity: 0;
    }
}

.form-check.fw-checkbox .fw-checkbox-input {
    --bs-form-check-bg: transparent;
    --bs-form-check-bg-image: none;

    float: none;
    box-sizing: content-box;
    width: var(--size-icon-sm);
    height: var(--size-icon-sm);
    margin: 0;
    background-color: transparent;
    border: var(--border-width-2) solid var(--fw-checkbox-ring);
    border-radius: var(--radius-sm);
    box-shadow: none;
    opacity: 1;
    cursor: inherit;

    // Above the label's overlay, so a click on the box reaches the input itself.
    position: relative;
    z-index: 1;

    @include focus-ring;

    // The hover halo is part of the input, so a click anywhere on it toggles, also where it sticks out of the root and
    // without a label.
    &::before {
        position: absolute;
        inset: calc((var(--size-control-md) - var(--size-icon-sm)) / -2);
        content: '';
        border-radius: var(--radius-circle);
    }

    // Bootstrap fades a disabled input itself; the whole checkbox is faded instead.
    &:disabled {
        opacity: 1;
    }
}

// The label covers the whole checkbox, so the row (or the card) is the target. The input stays above it.
.form-check.fw-checkbox .fw-checkbox-label {
    cursor: inherit;
    opacity: 1;

    &::after {
        position: absolute;
        inset: 0;
        content: '';
    }
}

.fw-checkbox-text {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
}

.fw-checkbox-description {
    font: var(--type-body-sm);
    color: var(--color-text-muted);
}

.fw-checkbox-aside {
    flex: none;
    margin-inline-start: auto;
    padding-inline-start: var(--space-4);
    white-space: nowrap;
}

// Check and dash: Phosphor bold glyphs on top of the box. They draw in from the left.
.fw-checkbox-mark {
    position: absolute;
    z-index: 2;
    color: var(--fw-checkbox-mark);
    pointer-events: none;
    clip-path: inset(0 100% 0 0);
}

// Checked and mixed

.form-check.fw-checkbox.fw-checkbox-checked .fw-checkbox-input {
    background-color: var(--fw-checkbox-fill);
    border-color: var(--fw-checkbox-fill);
}

.fw-checkbox-checked:not(.fw-checkbox-mixed) .fw-checkbox-tick,
.fw-checkbox-mixed .fw-checkbox-dash {
    clip-path: inset(0);
}

// Preview of a "select all" click: an outlined box in the checked colour, with the check when it would be ticked.
// It never looks like a real or a locked state.
.form-check.fw-checkbox.fw-checkbox-preview .fw-checkbox-input {
    background-color: transparent;
    border-color: var(--fw-checkbox-fill);
}

.fw-checkbox-preview .fw-checkbox-mark {
    color: var(--fw-checkbox-fill);
}

// A box that would be cleared keeps a faint wash of the checked colour, so it doesn't read as already empty.
.form-check.fw-checkbox.fw-checkbox-preview:not(.fw-checkbox-checked) .fw-checkbox-input {
    background-color: color-mix(in srgb, var(--fw-checkbox-fill) 20%, transparent);
}

// Hover: the halo, and an empty box darkens its ring. Pressed keeps the hover look, as buttons do.
.fw-checkbox:not(.fw-checkbox-disabled, .fw-checkbox-locked, .fw-checkbox-loading):hover {
    .fw-checkbox-control::before {
        opacity: 1;
    }

    &:not(.fw-checkbox-checked) .fw-checkbox-input {
        border-color: var(--fw-checkbox-ring-hover);
    }
}

// Loading: a spinner in place of the box. The input keeps its place and its focus.
.form-check.fw-checkbox.fw-checkbox-loading .fw-checkbox-input {
    background-color: transparent;
    border-color: transparent;
}

.fw-checkbox-spinner {
    position: absolute;
    z-index: 2;
    box-sizing: border-box;
    width: var(--size-icon-sm);
    height: var(--size-icon-sm);
    border: var(--border-width-2) solid currentcolor;
    border-top-color: transparent;
    border-radius: var(--radius-circle);
    pointer-events: none;

    // Without motion the spinner stands still: aria-busy and the cursor still say it is busy.
    @include motion {
        animation: fw-checkbox-spin calc(var(--motion-duration-slow) * 1.5) linear infinite;
    }
}

@include motion {
    .form-check.fw-checkbox .fw-checkbox-input {
        transition:
            background-color var(--motion-duration-fast) var(--motion-easing-standard),
            border-color var(--motion-duration-fast) var(--motion-easing-standard);
    }

    .fw-checkbox-control::before {
        transition: opacity var(--motion-duration-fast) var(--motion-easing-standard);
    }

    .fw-checkbox-mark {
        transition: clip-path var(--motion-duration-fast) var(--motion-easing-exit);
    }

    .fw-checkbox-checked:not(.fw-checkbox-mixed) .fw-checkbox-tick,
    .fw-checkbox-mixed .fw-checkbox-dash {
        transition: clip-path var(--motion-duration-fast) var(--motion-easing-enter);
    }
}

// Card: a bordered card is the target. The halo would spill out of it, so the card itself reacts.

.form-check.fw-checkbox.fw-checkbox-card {
    display: flex;
    min-height: var(--size-control-lg);
    padding: var(--space-4);
    border: var(--border-width-1) solid var(--color-border-field);
    border-radius: var(--radius-md);

    .fw-checkbox-label {
        font: var(--type-label-md);
    }

    .fw-checkbox-control::before,
    .fw-checkbox-input::before {
        display: none;
    }

    // The focus ring goes around the card.
    .fw-checkbox-input:focus-visible {
        outline: 0;
    }

    &:has(.fw-checkbox-input:focus-visible) {
        outline: var(--focus-ring-width) solid var(--color-border-default-focus);
        outline-offset: var(--focus-ring-offset);
    }

    &:not(.fw-checkbox-disabled, .fw-checkbox-locked, .fw-checkbox-loading):hover {
        background-color: var(--color-bg-default-hover);
    }

    &.fw-checkbox-checked:not(.fw-checkbox-preview) {
        border-color: var(--color-border-accent-selected);
        box-shadow: inset 0 0 0 var(--border-width-1) var(--color-border-accent-selected);
    }

    &.fw-checkbox-error {
        border-color: var(--color-border-danger-strong);
        box-shadow: none;
    }
}

@include motion {
    .form-check.fw-checkbox.fw-checkbox-card {
        transition:
            background-color var(--motion-duration-fast) var(--motion-easing-standard),
            border-color var(--motion-duration-fast) var(--motion-easing-standard);
    }
}

@media (forced-colors: active) {
    // The fill is a background, which high contrast removes: the box takes the system's selected colours.
    .form-check.fw-checkbox .fw-checkbox-input {
        forced-color-adjust: none;
        border-color: CanvasText;
    }

    .form-check.fw-checkbox.fw-checkbox-checked:not(.fw-checkbox-preview) .fw-checkbox-input {
        background-color: Highlight;
        border-color: Highlight;
    }

    .fw-checkbox-mark {
        forced-color-adjust: none;
        color: HighlightText;
    }

    .fw-checkbox-preview .fw-checkbox-mark {
        color: CanvasText;
    }

    .form-check.fw-checkbox.fw-checkbox-preview:not(.fw-checkbox-checked) .fw-checkbox-input {
        background-color: transparent;
    }

    .form-check.fw-checkbox.fw-checkbox-card:has(.fw-checkbox-input:focus-visible) {
        outline-color: Highlight;
    }
}

@keyframes fw-checkbox-spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
