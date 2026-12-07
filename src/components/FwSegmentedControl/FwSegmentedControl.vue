<template>
    <FwField
        class="fw-segmented-control"
        :class="{ 'fw-segmented-control-full': fullWidth }"
        :control-id="groupId"
        :label="label"
        :label-for="false"
        :required="required"
        :optional-label="optionalLabel"
        :helper-text="helperText"
        :error="error"
        :error-text="errorText"
        :skeleton="skeleton"
        @label-click="focusChosen"
    >
        <template #skeleton>
            <div
                class="fw-segmented-control-track"
                :class="trackClasses"
            >
                <FwSkeleton
                    v-for="option in options"
                    :key="option.value"
                    class="fw-segmented-control-bone"
                    shape="rect"
                    radius="pill"
                    :width="option.iconOnly ? 'var(--size-control-sm)' : '4em'"
                    height="var(--fw-segmented-control-part)"
                />
            </div>
        </template>
        <template #default="{ describedBy }">
            <div
                :id="groupId"
                ref="track"
                class="fw-segmented-control-track"
                :class="[trackClasses, { 'fw-segmented-control-sliding': !!thumb, 'fw-segmented-control-animate': animate }]"
                role="radiogroup"
                :aria-labelledby="label ? `${groupId}-label` : undefined"
                :aria-label="label ? undefined : ariaLabel"
                :aria-describedby="describedBy"
                :aria-invalid="error || undefined"
                :aria-required="required || undefined"
                :aria-busy="loading || undefined"
            >
                <!-- The thumb slides under the chosen segment; until it is measured the segment has its own fill. -->
                <span
                    v-if="thumb"
                    class="fw-segmented-control-thumb"
                    :style="{ width: `${thumb.width}px`, transform: `translateX(${thumb.x}px)` }"
                    aria-hidden="true"
                ></span>
                <label
                    v-for="(option, index) in options"
                    :key="option.value"
                    class="fw-segmented-control-segment"
                    :class="{
                        'fw-segmented-control-chosen': option.value === model,
                        'fw-segmented-control-segment-disabled': disabled || option.disabled,
                        'fw-segmented-control-icon-only': option.iconOnly && option.icon,
                    }"
                    :title="option.iconOnly && option.icon ? option.label : undefined"
                >
                    <input
                        :id="`${groupId}-${index}`"
                        class="fw-segmented-control-input visually-hidden"
                        type="radio"
                        :name="radioName"
                        :value="option.value"
                        :checked="option.value === model"
                        :disabled="disabled || option.disabled"
                        :aria-label="option.iconOnly && option.icon ? option.label : undefined"
                        @change="choose(option)"
                    >
                    <span
                        v-if="loading && option.value === model"
                        class="fw-segmented-control-spinner"
                        aria-hidden="true"
                    ></span>
                    <FwIcon
                        v-else-if="option.icon"
                        :name="option.icon"
                        size="sm"
                    />
                    <span
                        v-if="!(option.iconOnly && option.icon)"
                        class="fw-segmented-control-label"
                    >{{ option.label }}</span>
                </label>
            </div>
            <span
                v-if="loading && loadingLabel"
                class="visually-hidden"
                role="status"
            >{{ loadingLabel }}</span>
        </template>
    </FwField>
</template>

<script lang="ts" setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from 'vue'
import FwField from '../FwField/FwField.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'

import type { FwSegmentedControlOption, FwSegmentedControlProps, FwSegmentedControlValue } from './FwSegmentedControl.types'

const props = withDefaults(defineProps<FwSegmentedControlProps>(), {
    ariaLabel: undefined,
    disabled: false,
    error: false,
    errorText: '',
    fullWidth: false,
    helperText: '',
    id: undefined,
    label: '',
    loading: false,
    loadingLabel: '',
    name: undefined,
    optionalLabel: '',
    required: false,
    size: 'md',
    skeleton: false,
    surface: 'page',
})

const emit = defineEmits<{
    /** The user picked a segment: its value. Not emitted when the owner sets `v-model`. */
    change: [value: FwSegmentedControlValue]
}>()

/** The chosen value; `null` while none is chosen. */
const model = defineModel<FwSegmentedControlValue | null>({ default: null })

const generatedId = `fw-segmented-control-${useId()}`
const groupId = computed(() => props.id ?? generatedId)
const radioName = computed(() => props.name ?? groupId.value)

const track = useTemplateRef<HTMLElement>('track')

const trackClasses = computed(() => ({
    'fw-segmented-control-sm': props.size === 'sm',
    'fw-segmented-control-card': props.surface === 'card',
    'fw-segmented-control-invalid': props.error,
    'fw-segmented-control-disabled': props.disabled,
    'fw-segmented-control-loading': props.loading,
}))

function choose(option: FwSegmentedControlOption) {
    // While loading the radio is put back: the value stays until the owner changes it.
    if (props.loading) {
        const input = track.value?.querySelector<HTMLInputElement>(`input[value="${String(model.value)}"]`)
        if (input) input.checked = true
        else track.value?.querySelectorAll<HTMLInputElement>('input').forEach((radio) => { radio.checked = false })
        return
    }
    model.value = option.value
    emit('change', option.value)
}

// The thumb: the chosen segment's place and width, measured; `animate` only after the first measure, so it doesn't slide in.
const thumb = ref<{ width: number, x: number } | null>(null)
const animate = ref(false)
let observer: ResizeObserver | undefined

// Subpixel: from the boxes on screen, divided by the scale of any transformed parent (a zoomed preview).
function measure() {
    const element = track.value
    const chosen = element?.querySelector<HTMLElement>('.fw-segmented-control-chosen')
    if (!element || !chosen) {
        thumb.value = null
        return
    }
    const box = element.getBoundingClientRect()
    const segment = chosen.getBoundingClientRect()
    const scale = element.offsetWidth && box.width ? box.width / element.offsetWidth : 1
    thumb.value = box.width
        ? { width: segment.width / scale, x: (segment.left - box.left) / scale - element.clientLeft }
        : { width: chosen.offsetWidth, x: chosen.offsetLeft }
}

watch([model, () => props.options, () => props.size, () => props.fullWidth], () => void nextTick(measure), { deep: true })

// The track appears after the skeleton: measure it then, and watch its size (fonts, a container that resizes).
watch(track, (element, previous) => {
    if (previous) observer?.unobserve(previous)
    if (!element) {
        thumb.value = null
        animate.value = false
        return
    }
    measure()
    observer?.observe(element)
    requestAnimationFrame(() => { animate.value = true })
})

onMounted(() => {
    if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(() => measure())
        if (track.value) observer.observe(track.value)
    }
})

onBeforeUnmount(() => observer?.disconnect())

// A click on the label focuses the chosen radio, or the first enabled one.
function focusChosen() {
    const radios = [...(track.value?.querySelectorAll<HTMLInputElement>('input') ?? [])]
    const target = radios.find(radio => radio.checked && !radio.disabled) ?? radios.find(radio => !radio.disabled)
    target?.focus()
}

onMounted(() => {
    if (!isDev() || props.skeleton) return
    if (!props.label && !props.ariaLabel) console.warn('[FwSegmentedControl] A segmented control without a label needs an aria-label.')
    if (props.options.length < 2 || props.options.length > 4) console.warn('[FwSegmentedControl] Use 2 to 4 options; for more, use FwSelect.')
    if (props.loading && !props.loadingLabel) console.warn('[FwSegmentedControl] Loading needs a loading-label.')
})
</script>

<style lang="scss">
@use '../../tokens' as *;

// The track: a pill in the field colour, so it follows the theme, as FwPeriodNavigator's switch.
.fw-segmented-control-track {
    --fw-segmented-control-height: var(--size-control-md);
    --fw-segmented-control-part: calc(var(--fw-segmented-control-height) - 2 * var(--space-1));

    position: relative;
    display: inline-flex;
    align-self: flex-start;
    box-sizing: border-box;
    max-width: 100%;
    height: var(--fw-segmented-control-height);
    padding: var(--space-1);
    font: var(--type-label-md);
    color: var(--color-text-default);
    white-space: nowrap;
    background: var(--color-bg-field);
    border-radius: var(--radius-pill);

    &.fw-segmented-control-sm {
        --fw-segmented-control-height: var(--size-control-sm);

        font: var(--type-label-sm);
    }

    &.fw-segmented-control-card {
        background: var(--color-bg-field-on-card);
    }

    &.fw-segmented-control-invalid {
        box-shadow: inset 0 0 0 var(--border-width-2) var(--color-border-danger-strong);
    }
}

.fw-segmented-control-full .fw-segmented-control-track {
    display: flex;
    align-self: stretch;
}

// Every segment is a pill; the radio inside is hidden and the segment shows its focus.
.fw-segmented-control-segment {
    position: relative;
    display: inline-flex;
    flex: none;
    gap: var(--space-2);
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    min-width: var(--fw-segmented-control-part);
    height: var(--fw-segmented-control-part);
    margin: 0;
    padding: 0 var(--space-3);
    cursor: pointer;
    border-radius: var(--radius-pill);

    &:not(.fw-segmented-control-chosen, .fw-segmented-control-segment-disabled):hover {
        background: var(--color-bg-default-hover);
    }

    // Offset into the track's padding, so the ring also shows around the chosen (dark) segment.
    &:has(.fw-segmented-control-input:focus-visible) {
        outline: var(--focus-ring-width) solid var(--color-border-default-focus);
        outline-offset: var(--focus-ring-offset);
    }

    &.fw-segmented-control-segment-disabled {
        cursor: not-allowed;
        opacity: var(--opacity-disabled);
    }

    &.fw-segmented-control-icon-only {
        padding: 0;
    }
}

.fw-segmented-control-full .fw-segmented-control-segment {
    flex: 1 1 0;
    min-width: 0;
}

.fw-segmented-control-label {
    overflow: hidden;
    text-overflow: ellipsis;
}

// The chosen segment: the thumb, as the chosen unit of FwPeriodNavigator and the chosen day of FwCalendar.
.fw-segmented-control-chosen {
    color: var(--color-text-default-selected);
    background: var(--color-bg-accent-selected);
}

// Once measured, the thumb is its own element that slides; the chosen segment's text sits on it.
.fw-segmented-control-thumb {
    position: absolute;
    top: var(--space-1);
    left: 0;
    height: var(--fw-segmented-control-part);
    background: var(--color-bg-accent-selected);
    border-radius: var(--radius-pill);
}

.fw-segmented-control-sliding .fw-segmented-control-chosen {
    background: transparent;
}

// The whole control dims once; its segments don't dim again.
.fw-segmented-control-disabled {
    opacity: var(--opacity-disabled);

    .fw-segmented-control-segment-disabled {
        opacity: 1;
    }
}

.fw-segmented-control-loading .fw-segmented-control-segment {
    cursor: progress;
}

.fw-segmented-control-spinner {
    flex: none;
    box-sizing: border-box;
    width: var(--size-icon-sm);
    height: var(--size-icon-sm);
    border: var(--border-width-2) solid currentcolor;
    border-top-color: transparent;
    border-radius: var(--radius-circle);
}

.fw-segmented-control-bone {
    flex: none;
}

@include motion {
    .fw-segmented-control-animate .fw-segmented-control-thumb {
        transition:
            transform var(--motion-duration-md) var(--motion-easing-enter),
            width var(--motion-duration-md) var(--motion-easing-enter);
    }

    .fw-segmented-control-segment {
        transition:
            background-color var(--motion-duration-fast) var(--motion-easing-standard),
            color var(--motion-duration-fast) var(--motion-easing-standard);
    }

    .fw-segmented-control-spinner {
        animation: fw-segmented-control-spin calc(var(--motion-duration-slow) * 1.5) linear infinite;
    }
}

@keyframes fw-segmented-control-spin {
    to {
        transform: rotate(360deg);
    }
}

@media (forced-colors: active) {
    .fw-segmented-control-track {
        border: var(--border-width-1) solid CanvasText;
    }

    .fw-segmented-control-chosen {
        color: HighlightText;
        background: Highlight;
        forced-color-adjust: none;
    }

    .fw-segmented-control-thumb {
        background: Highlight;
        forced-color-adjust: none;
    }
}
</style>
