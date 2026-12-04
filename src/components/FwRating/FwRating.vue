<template>
    <div
        v-if="readonly"
        class="fw-rating fw-rating-readonly"
        :class="[`fw-rating-${size}`, { 'fw-rating-skeleton': skeleton }]"
        :aria-busy="skeleton ? 'true' : undefined"
    >
        <!-- Read-only: the chosen face alone, an image named by the legend (or aria-label) and the face's label. -->
        <span
            v-if="legend"
            :id="legendId"
            class="fw-rating-legend"
        >
            <FwSkeleton
                v-if="skeleton"
                type="body-sm"
                :width="skeletonWidth(legend)"
            />
            <span v-else>{{ legend }}</span>
        </span>
        <span
            v-if="skeleton"
            class="fw-rating-option"
        >
            <FwSkeleton
                shape="circle"
                :size="iconSize"
            />
        </span>
        <span
            v-else
            class="fw-rating-option fw-rating-image"
            :class="model ? [`fw-rating-${model}`, 'fw-rating-on'] : 'fw-rating-empty'"
            role="img"
            :aria-labelledby="imageLabelledBy"
        >
            <span
                v-if="!legend && ariaLabel"
                :id="nameId"
                hidden
            >{{ ariaLabel }}</span>
            <span
                :id="valueId"
                hidden
            >{{ model ? labels[model] : emptyLabel }}</span>
            <FwIcon
                v-if="model"
                class="fw-rating-icon"
                :name="icons[model]"
                weight="fill"
                :size="size"
            />
            <span
                v-else
                class="fw-rating-dash"
                aria-hidden="true"
            >–</span>
        </span>
    </div>

    <fieldset
        v-else
        class="fw-rating"
        :class="[`fw-rating-${size}`, { 'fw-rating-disabled': disabled, 'fw-rating-skeleton': skeleton }]"
        role="radiogroup"
        :aria-label="legend ? undefined : ariaLabel"
        :aria-required="required && !skeleton ? 'true' : undefined"
        :aria-busy="skeleton ? 'true' : undefined"
        :disabled="disabled"
    >
        <legend
            v-if="legend"
            class="fw-rating-legend"
        >
            <FwSkeleton
                v-if="skeleton"
                type="body-sm"
                :width="skeletonWidth(legend)"
            />
            <span v-else>{{ legend }}</span>
        </legend>
        <div
            v-if="skeleton"
            class="fw-rating-faces"
        >
            <span
                v-for="face in faces"
                :key="face"
                class="fw-rating-option"
            >
                <FwSkeleton
                    shape="circle"
                    :size="iconSize"
                />
            </span>
        </div>
        <!-- Input: a radio group of faces. One tab stop, the arrow keys move and choose. -->
        <div
            v-else
            class="fw-rating-faces"
            @keydown="onKeydown"
            @pointerdown="onPointerdown"
        >
            <label
                v-for="face in faces"
                :key="face"
                class="fw-rating-option"
                :class="[`fw-rating-${face}`, { 'fw-rating-on': shown === face, 'fw-rating-preview': hovered !== null }]"
                @pointerenter="onEnter(face, $event)"
                @pointerleave="hovered = null"
            >
                <input
                    ref="inputs"
                    class="fw-rating-input"
                    type="radio"
                    :name="groupName"
                    :value="face"
                    :checked="model === face"
                    :required="required"
                    @click="choose(face)"
                >
                <FwIcon
                    class="fw-rating-icon"
                    :name="icons[face]"
                    :weight="shown === face ? 'fill' : 'bold'"
                    :size="size"
                />
                <span class="visually-hidden">{{ labels[face] }}</span>
            </label>
        </div>
    </fieldset>
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, ref, useId, useTemplateRef } from 'vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'
import { skeletonWidth } from '../../utils/skeleton'

import type { FwRatingProps, FwRatingValue } from './FwRating.types'
import type { PhosphorIconName } from '../FwIcon/phosphor-icons'

const props = withDefaults(defineProps<FwRatingProps>(), {
    ariaLabel: undefined,
    count: 3,
    disabled: false,
    emptyLabel: '',
    legend: '',
    name: undefined,
    readonly: false,
    required: false,
    size: 'md',
    skeleton: false,
})

const emit = defineEmits<{
    /** The user chose a face, or cleared it (`null`) with a click or Space on the chosen face. */
    change: [value: FwRatingValue | null]
}>()

/** The chosen face, `null` while none is chosen. */
const model = defineModel<FwRatingValue | null>({ default: null })

const icons: Record<FwRatingValue, PhosphorIconName> = {
    sad: 'smiley-sad',
    neutral: 'smiley-meh',
    happy: 'smiley',
}

const faces = computed<FwRatingValue[]>(() => (props.count === 2 ? ['sad', 'happy'] : ['sad', 'neutral', 'happy']))
const iconSize = computed(() => (props.size === 'sm' ? 'var(--size-icon-sm)' : 'var(--size-icon-md)'))

const base = `fw-rating-${useId()}`
const groupName = computed(() => props.name ?? base)
const legendId = `${base}-legend`
const nameId = `${base}-name`
const valueId = `${base}-value`
const imageLabelledBy = computed(() => {
    const name = props.legend ? legendId : props.ariaLabel ? nameId : ''
    return [name, valueId].filter(Boolean).join(' ')
})

// Hover shows what a click will do: the face under the pointer as chosen, or the chosen face cleared.
const hovered = ref<FwRatingValue | null>(null)
const shown = computed(() => {
    if (hovered.value === null) return model.value
    return hovered.value === model.value && !props.required ? null : hovered.value
})

function onEnter(face: FwRatingValue, event: PointerEvent) {
    // Touch has no hover: a preview there would stick after the tap.
    if (event.pointerType === 'touch' || props.disabled) return
    hovered.value = face
}

const inputs = useTemplateRef<HTMLInputElement[]>('inputs')

// The browser fires a click on the radio an arrow key moves to. Such a click only chooses, it never clears.
const moving = ref(false)
// Space on the chosen face clears it in keydown. A click some browsers still fire for it is ignored.
const cleared = ref(false)

function onKeydown(event: KeyboardEvent) {
    moving.value = event.key.startsWith('Arrow')
    cleared.value = false
    // Space on a checked radio fires no click in Chrome, so the clear happens here. On an unchecked radio the
    // browser checks it and fires the click, which chooses it.
    const target = event.target as HTMLInputElement
    if (event.key !== ' ' || props.disabled || props.required || target.value !== model.value) return
    event.preventDefault()
    cleared.value = true
    update(null)
}

function onPointerdown() {
    moving.value = false
    cleared.value = false
}

function update(next: FwRatingValue | null) {
    // The preview has come true; it shows again when the pointer comes back.
    hovered.value = null
    if (next !== model.value) {
        model.value = next
        emit('change', next)
    }
    // When the owner keeps the value (or the radio stays checked after a clear), the radios follow the model.
    void nextTick(() => {
        inputs.value?.forEach((input) => {
            input.checked = input.value === model.value
        })
    })
}

// A click on a radio, from the pointer, Space or an arrow key. A pointer click on the chosen face clears it,
// unless a face is required; Space clears in onKeydown; an arrow key only chooses.
function choose(face: FwRatingValue) {
    const byArrow = moving.value
    const afterClear = cleared.value
    moving.value = false
    cleared.value = false
    if (props.disabled) return
    if (afterClear) {
        update(model.value)
        return
    }
    update(model.value === face && !props.required && !byArrow ? null : face)
}

onMounted(() => {
    if (!isDev()) return
    if (!props.legend && !props.ariaLabel) {
        console.warn('[FwRating] A rating without a legend needs an aria-label.')
    }
    if (props.count === 3 && !props.labels.neutral) {
        console.warn('[FwRating] With count 3, labels needs a neutral label.')
    }
    if (props.count === 2 && model.value === 'neutral') {
        console.warn('[FwRating] With count 2 there is no neutral face; the value "neutral" is not shown.')
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-rating {
    display: inline-flex;
    flex-direction: column;
    align-items: flex-start;
    min-width: 0;
    margin: 0;
    padding: 0;
    color: var(--color-text-default);
    border: 0;
}

// Bootstrap floats a legend and sets it large; here it is the label above the faces, as in FwCheckboxGroup.
.fw-rating-legend {
    display: block;
    float: none;
    width: auto;
    margin: 0 0 var(--space-1);
    padding: 0;
    font: var(--type-body-sm);
    color: var(--color-text-default);
}

.fw-rating-faces {
    display: flex;
    gap: var(--space-2);
    align-items: center;
}

// Every face sits in a 24px target, also the 16px faces of the sm size. Its colour is the face's own once chosen.
.fw-rating-option {
    --fw-rating-color: var(--color-icon-default);

    position: relative;
    display: inline-grid;
    flex: none;
    place-items: center;
    width: var(--size-icon-md);
    height: var(--size-icon-md);
    color: var(--fw-rating-color);
    border-radius: var(--radius-circle);
    cursor: pointer;

    &.fw-rating-sad.fw-rating-on {
        --fw-rating-color: var(--color-icon-danger);
    }

    // The fill of a selected radio: navy on beige and coperama, orange on blue. Orange is 1.9:1 on beige.
    &.fw-rating-neutral.fw-rating-on {
        --fw-rating-color: var(--color-bg-accent-selected);
    }

    &.fw-rating-happy.fw-rating-on {
        --fw-rating-color: var(--color-icon-success);
    }

    .fw-rating-disabled & {
        cursor: not-allowed;
    }

    .fw-rating-readonly &,
    .fw-rating-skeleton & {
        cursor: default;
    }
}

// The radio covers the face, invisible, so it takes the clicks and draws the focus ring around the face.
.fw-rating-input {
    position: absolute;
    inset: 0;
    z-index: 1;
    width: 100%;
    height: 100%;
    margin: 0;
    cursor: inherit;
    background: none;
    border: 0;
    border-radius: inherit;
    appearance: none;

    @include focus-ring;
}

.fw-rating-icon {
    display: block;
}

.fw-rating-dash {
    font: var(--type-body-md);
    color: var(--color-text-muted);
}

.fw-rating-disabled .fw-rating-faces {
    opacity: var(--opacity-disabled);
}

@include motion {
    .fw-rating-option {
        transition: color var(--motion-duration-fast) var(--motion-easing-standard);
    }
}

// High contrast: the filled face already differs in shape; the chosen face also turns Highlight, disabled GrayText.
@media (forced-colors: active) {
    .fw-rating-option {
        forced-color-adjust: none;
        color: CanvasText;

        &.fw-rating-on {
            color: Highlight;
        }

        .fw-rating-disabled & {
            color: GrayText;
        }
    }
}
</style>
