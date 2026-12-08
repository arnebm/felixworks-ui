<template>
    <div
        :id="panelId"
        class="fw-time-picker-panel"
        :class="{ 'fw-time-picker-panel-above': placement === 'above' }"
        role="dialog"
        :aria-labelledby="labelledby"
        :aria-label="labelledby ? undefined : ariaLabel"
    >
        <div
            v-for="column in columns"
            :key="column.kind"
            class="fw-time-picker-column"
        >
            <div
                class="fw-time-picker-head"
                aria-hidden="true"
            >
                {{ column.label }}
            </div>
            <div
                :ref="(element) => setList(column.kind, element)"
                class="fw-time-picker-list"
                :class="`fw-time-picker-${column.kind}`"
                role="listbox"
                tabindex="0"
                :aria-label="column.label"
                :aria-activedescendant="activeId(column.kind)"
                @keydown="onKeydown($event, column.kind)"
            >
                <div
                    v-for="value in column.values"
                    :id="optionId(column.kind, value)"
                    :key="value"
                    class="fw-time-picker-option"
                    :class="{
                        'fw-time-picker-chosen': chosen[column.kind] === value,
                        'fw-time-picker-active': active[column.kind] === value,
                    }"
                    role="option"
                    :aria-selected="chosen[column.kind] === value ? 'true' : 'false'"
                    @click="onClick(column.kind, value)"
                >
                    {{ pad(value) }}
                </div>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, reactive, watch } from 'vue'
import { pad } from './parseTime'

import type { ComponentPublicInstance } from 'vue'
import type { FwDropdownListPlacement } from '../FwDropdownList/FwDropdownList.types'

type Kind = 'hours' | 'minutes'

const props = defineProps<{
    /** The name of the panel when there is no label to point at. */
    ariaLabel?: string
    /** The chosen hour, or `null`. */
    hours: number | null
    /** The title and the name of the hours list. */
    hoursLabel: string
    /** The base for the panel and option ids. */
    idPrefix: string
    /** The id of the field label that names the panel. */
    labelledby?: string
    /** The chosen minute, or `null`. */
    minutes: number | null
    /** The title and the name of the minutes list. */
    minutesLabel: string
    /** Under the field or above it. */
    placement: FwDropdownListPlacement
    /** The minutes listed: every `step` minutes. */
    step: number
}>()

const emit = defineEmits<{
    /** Close the panel and put focus back on the field. */
    close: []
    /** An hour was chosen. */
    hour: [hours: number]
    /** A minute was chosen. */
    minute: [minutes: number]
}>()

const panelId = computed(() => `${props.idPrefix}-panel`)
const hourValues = Array.from({ length: 24 }, (_, hour) => hour)

/** Every `step` minutes, plus a typed minute that is not one of them, so it can show as chosen. */
const minuteValues = computed(() => {
    const values = Array.from({ length: Math.ceil(60 / props.step) }, (_, index) => index * props.step)
    if (props.minutes !== null && !values.includes(props.minutes)) {
        values.push(props.minutes)
        values.sort((a, b) => a - b)
    }
    return values
})

const columns = computed(() => [
    { kind: 'hours' as const, label: props.hoursLabel, values: hourValues },
    { kind: 'minutes' as const, label: props.minutesLabel, values: minuteValues.value },
])

const chosen = computed<Record<Kind, number | null>>(() => ({ hours: props.hours, minutes: props.minutes }))
const active = reactive<Record<Kind, number | null>>({ hours: props.hours, minutes: props.minutes })
const lists: Partial<Record<Kind, HTMLElement>> = {}

function setList(kind: Kind, element: Element | ComponentPublicInstance | null) {
    if (element instanceof HTMLElement) lists[kind] = element
}

function valuesOf(kind: Kind): number[] {
    return kind === 'hours' ? hourValues : minuteValues.value
}

function optionId(kind: Kind, value: number): string {
    return `${props.idPrefix}-${kind}-${value}`
}

function activeId(kind: Kind): string | undefined {
    const value = active[kind]
    return value === null ? undefined : optionId(kind, value)
}

function reveal(kind: Kind, center: boolean) {
    const list = lists[kind]
    const values = valuesOf(kind)
    const value = active[kind] ?? (center ? values[Math.floor(values.length / 2)] : null)
    if (!list || value === null) return
    const option = list.querySelector<HTMLElement>(`#${CSS.escape(optionId(kind, value))}`)
    if (!option) return
    const top = option.offsetTop
    const bottom = top + option.offsetHeight
    if (center) list.scrollTop = top - (list.clientHeight - option.offsetHeight) / 2
    else if (top < list.scrollTop) list.scrollTop = top
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight
}

function focusList(kind: Kind) {
    lists[kind]?.focus()
}

function moveTo(kind: Kind, value: number) {
    active[kind] = value
    reveal(kind, false)
}

function chooseHour(value: number) {
    active.hours = value
    emit('hour', value)
    active.minutes = props.minutes ?? active.minutes
    focusList('minutes')
}

function onClick(kind: Kind, value: number) {
    if (kind === 'hours') chooseHour(value)
    else emit('minute', value)
}

function onKeydown(event: KeyboardEvent, kind: Kind) {
    const values = valuesOf(kind)
    const current = active[kind]
    const index = current === null ? -1 : values.indexOf(current)
    const middle = Math.floor(values.length / 2)
    const last = values.length - 1
    const steps: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, PageDown: 6, PageUp: -6 }
    const { key } = event
    if (key in steps) {
        const next = index < 0 ? middle : Math.min(Math.max(index + steps[key], 0), last)
        moveTo(kind, values[next])
    }
    else if (key === 'Home') moveTo(kind, values[0])
    else if (key === 'End') moveTo(kind, values[last])
    else if (key === 'ArrowRight' && kind === 'hours') {
        focusList('minutes')
        void nextTick(() => reveal('minutes', false))
    }
    else if (key === 'ArrowLeft' && kind === 'minutes') focusList('hours')
    else if (key === 'Enter' || key === ' ') {
        if (current === null && kind === 'minutes') emit('close')
        else if (current === null) return
        else if (kind === 'hours') chooseHour(current)
        else emit('minute', current)
    }
    else if (key === 'Escape') {
        event.stopPropagation()
        emit('close')
    }
    else return
    event.preventDefault()
}

watch(() => [props.hours, props.minutes] as const, ([hours, minutes]) => {
    active.hours = hours
    active.minutes = minutes
    void nextTick(() => {
        reveal('hours', false)
        reveal('minutes', false)
    })
})

onMounted(() => {
    reveal('hours', true)
    reveal('minutes', true)
})

defineExpose({ focusHours: () => focusList('hours') })
</script>

<style lang="scss">
@use '../../tokens' as *;

// The panel hangs under the field (or over it), in the field's fill, like FwSelect's list.
.fw-time-picker-panel {
    position: absolute;
    z-index: 10;
    top: 100%;
    inset-inline-start: 0;
    display: flex;
    gap: var(--space-1);
    justify-content: center;
    box-sizing: border-box;
    min-width: var(--fw-popup-anchor-width, 100%);
    padding: var(--space-2) var(--space-2) var(--space-3);
    color: var(--color-text-default);
    background: var(--fw-field-control-fill, var(--color-bg-field));
    border-radius: 0 0 var(--radius-md) var(--radius-md);
    box-shadow: var(--shadow-card);

    &.fw-time-picker-panel-above {
        top: auto;
        bottom: 100%;
        padding: var(--space-3) var(--space-2) var(--space-2);
        border-radius: var(--radius-md) var(--radius-md) 0 0;
    }
}

.fw-time-picker-column {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
}

.fw-time-picker-head {
    font: var(--type-caption);
    color: var(--color-text-muted);
    text-align: center;
}

.fw-time-picker-list {
    box-sizing: border-box;
    width: var(--space-16);
    max-height: calc(7 * var(--size-control-sm) + 2 * var(--space-0-5));
    padding: var(--space-0-5);
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    border-radius: var(--radius-md);
    outline: 0;

    &::-webkit-scrollbar {
        display: none;
    }
}

.fw-time-picker-option {
    display: flex;
    align-items: center;
    justify-content: center;
    height: var(--size-control-sm);
    font: var(--type-body-md);
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    user-select: none;
    border-radius: var(--radius-md);

    &:hover {
        background: var(--color-bg-field-hover);
    }

    &.fw-time-picker-chosen {
        font: var(--type-label-md);
        color: var(--color-icon-default-selected);
        background: var(--color-bg-accent-selected);
    }

    .fw-time-picker-list:focus-visible &.fw-time-picker-active {
        outline: var(--focus-ring-width) solid var(--color-border-default-focus);
        outline-offset: 0;
    }

    .fw-time-picker-list:focus-visible &.fw-time-picker-active.fw-time-picker-chosen {
        box-shadow: inset 0 0 0 var(--border-width-1) var(--color-icon-default-selected);
    }
}

@include motion {
    .fw-time-picker-panel {
        animation: fw-time-picker-in var(--motion-duration-fast) var(--motion-easing-enter);
    }

    .fw-time-picker-option {
        transition: background-color var(--motion-duration-fast) var(--motion-easing-standard);
    }
}

// High contrast drops the shadow and the fills: a real border, the chosen row in Highlight, the keyboard row outlined.
@media (forced-colors: active) {
    .fw-time-picker-panel {
        border: var(--border-width-1) solid CanvasText;
    }

    .fw-time-picker-option.fw-time-picker-chosen {
        forced-color-adjust: none;
        color: HighlightText;
        background: Highlight;
    }

    .fw-time-picker-list:focus-visible .fw-time-picker-option.fw-time-picker-active {
        outline-color: Highlight;
    }
}

@keyframes fw-time-picker-in {
    from {
        opacity: 0;
    }
}
</style>
