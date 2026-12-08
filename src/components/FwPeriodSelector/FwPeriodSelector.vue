<template>
    <FwField
        ref="root"
        class="fw-period-selector"
        :class="{
            'fw-field-control-lg': size === 'lg',
            'fw-field-control-card': surface === 'card',
            'fw-field-control-invalid': error,
            'fw-period-selector-open': open,
        }"
        :control-id="controlId"
        :label="label"
        :label-for="false"
        :required="required"
        :optional-label="optionalLabel"
        :helper-text="helperText"
        :error="error"
        :error-text="errorText"
        :skeleton="skeleton"
        @label-click="focusField"
        @focusout="onFocusout"
    >
        <template #skeleton>
            <FwSkeleton
                class="fw-field-control-skeleton"
                shape="rect"
                :height="size === 'lg' ? 'var(--size-control-lg)' : 'var(--size-control-md)'"
            />
        </template>
        <template #default="{ describedBy }">
            <div class="fw-period-selector-control">
                <div
                    class="fw-period-selector-field fw-field-control"
                    :class="{
                        'fw-field-control-disabled': disabled,
                        'fw-field-control-active': open,
                    }"
                    @click="onFieldClick"
                >
                    <FwIcon
                        class="fw-field-control-lead fw-field-control-icon"
                        name="calendar-blank"
                        size="sm"
                    />
                    <button
                        :id="controlId"
                        ref="field"
                        class="fw-period-selector-button fw-field-control-input"
                        type="button"
                        aria-haspopup="dialog"
                        :aria-expanded="open"
                        :aria-controls="open ? panelId : undefined"
                        :aria-labelledby="label ? `${labelId} ${valueId}` : undefined"
                        :aria-label="label ? undefined : [ariaLabel, shown].filter(Boolean).join(', ')"
                        :aria-describedby="describedBy"
                        :aria-invalid="error || undefined"
                        :aria-required="required || undefined"
                        :aria-busy="loading || undefined"
                        :disabled="disabled"
                        @click="toggle"
                        @keydown="onKeydown"
                    >
                        <span
                            :id="valueId"
                            class="fw-period-selector-value"
                            :class="{ 'fw-period-selector-placeholder': !text }"
                        >{{ shown }}</span>
                    </button>
                    <button
                        v-if="showClear"
                        class="fw-period-selector-clear fw-field-control-button"
                        type="button"
                        :aria-label="clearLabel"
                        @click="clear"
                    >
                        <FwIcon
                            name="x"
                            size="sm"
                        />
                    </button>
                    <span
                        v-if="loading"
                        class="fw-period-selector-spinner"
                        aria-hidden="true"
                    ></span>
                    <FwIcon
                        v-else
                        class="fw-period-selector-caret fw-field-control-icon"
                        name="caret-down"
                        weight="fill"
                        size="sm"
                    />
                </div>
                <span
                    v-if="loading && loadingLabel"
                    class="visually-hidden"
                    role="status"
                >{{ loadingLabel }}</span>

                <div
                    v-if="open"
                    :id="panelId"
                    ref="panel"
                    class="fw-period-selector-panel"
                    :class="[`fw-period-selector-panel-${align}`, { 'fw-period-selector-panel-above': placement === 'above' }]"
                    role="dialog"
                    :aria-labelledby="label ? labelId : undefined"
                    :aria-label="label ? undefined : ariaLabel"
                >
                    <div
                        v-if="presets.length"
                        class="fw-period-selector-presets"
                        @keydown="onPresetKeydown"
                    >
                        <FwDropdownList
                            ref="presetList"
                            :options="presetOptions"
                            :model-value="activePreset < 0 ? [] : [activePreset]"
                            :active-index="cursor"
                            :list-id="`${controlId}-presets`"
                            :id-prefix="`${controlId}-preset`"
                            :aria-label="presetsLabel"
                            single
                            tabbable
                            @choose="pickPreset(Number($event))"
                            @hover="cursor = $event"
                        />
                    </div>
                    <FwCalendar
                        :model-value="model"
                        selection="range"
                        :locale="locale"
                        :min="min"
                        :max="max"
                        :is-date-disabled="isDateDisabled"
                        :today="today"
                        :prev-label="prevLabel"
                        :next-label="nextLabel"
                        :months-label="monthsLabel"
                        :week-column-label="weekColumnLabel"
                        :show-week-numbers="showWeekNumbers"
                        :autofocus="focusCalendar && !presets.length"
                        @commit="onCommit"
                        @cancel="close()"
                    />
                </div>
            </div>
        </template>
    </FwField>
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, ref, useId, useTemplateRef, watch } from 'vue'
import FwCalendar from '../FwCalendar/FwCalendar.vue'
import FwDropdownList from '../FwDropdownList/FwDropdownList.vue'
import FwField from '../FwField/FwField.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'
import { usePopup } from '../../utils/popup'

import type { FwCalendarValue, FwDateRange } from '../FwCalendar/FwCalendar.types'
import type { FwPeriodPreset, FwPeriodPresetKey, FwPeriodSelectorProps, FwPeriodSelectorValue } from './FwPeriodSelector.types'

const props = withDefaults(defineProps<FwPeriodSelectorProps>(), {
    align: 'start',
    ariaLabel: undefined,
    clearable: false,
    clearLabel: '',
    disabled: false,
    error: false,
    errorText: '',
    format: undefined,
    helperText: '',
    id: undefined,
    isDateDisabled: undefined,
    label: '',
    loading: false,
    loadingLabel: '',
    locale: 'nl-NL',
    max: undefined,
    min: undefined,
    monthsLabel: undefined,
    optionalLabel: '',
    placeholder: '',
    presets: () => [],
    presetsLabel: '',
    required: false,
    showPresetName: true,
    showWeekNumbers: false,
    size: 'md',
    skeleton: false,
    surface: 'page',
    today: undefined,
    weekColumnLabel: 'wk',
})

const emit = defineEmits<{
    /**
     * The user chose or cleared a period: the period, and the preset's `value` when it came from one (else `null`).
     * Not emitted when the owner sets `v-model`.
     */
    change: [value: FwPeriodSelectorValue, preset: FwPeriodPreset['value'] | null]
}>()

/** The period: `{ start, end }`, both days included. `null` while empty. */
const model = defineModel<FwPeriodSelectorValue>({ default: null })
/** Open or closed. Bind it to show the panel open in docs and mockups. */
const open = defineModel<boolean>('open', { default: false })

const generatedId = `fw-period-selector-${useId()}`
const controlId = computed(() => props.id ?? generatedId)
const labelId = computed(() => `${controlId.value}-label`)
const valueId = computed(() => `${controlId.value}-value`)
const panelId = computed(() => `${controlId.value}-panel`)

const root = useTemplateRef<InstanceType<typeof FwField>>('root')
const field = useTemplateRef<HTMLButtonElement>('field')
const panel = useTemplateRef<HTMLElement>('panel')
const presetList = useTemplateRef<InstanceType<typeof FwDropdownList>>('presetList')

// Dates, always at local midnight.
const startOf = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
const mondayOf = (date: Date) => addDays(startOf(date), -((date.getDay() + 6) % 7))
const sameDay = (a: Date, b: Date) => startOf(a).getTime() === startOf(b).getTime()
const noDot = (text: string) => text.replace('.', '')

/** `months` months on from `start`, the day before the same date: 1 March + 3 months = 31 May. */
function monthsOn(start: Date, months: number): FwDateRange {
    const lastDay = new Date(start.getFullYear(), start.getMonth() + months + 1, 0).getDate()
    const end = new Date(start.getFullYear(), start.getMonth() + months, Math.min(start.getDate(), lastDay))
    return { start: startOf(start), end: addDays(end, -1) }
}

const NEXT_MONTHS: Partial<Record<FwPeriodPresetKey, number>> = {
    'next-1-month': 1,
    'next-3-months': 3,
    'next-6-months': 6,
    'next-9-months': 9,
    'next-1-year': 12,
}

function builtIn(key: FwPeriodPresetKey, today: Date, from: Date): FwDateRange {
    const year = today.getFullYear()
    const month = today.getMonth()
    const months = NEXT_MONTHS[key]
    if (months) return monthsOn(from, months)
    switch (key) {
        case 'yesterday': return { start: addDays(today, -1), end: addDays(today, -1) }
        case 'this-week': return { start: mondayOf(today), end: addDays(mondayOf(today), 6) }
        case 'last-week': return { start: addDays(mondayOf(today), -7), end: addDays(mondayOf(today), -1) }
        case 'this-month': return { start: new Date(year, month, 1), end: new Date(year, month + 1, 0) }
        case 'last-month': return { start: new Date(year, month - 1, 1), end: new Date(year, month, 0) }
        case 'last-3-months': return { start: new Date(year, month - 3, 1), end: new Date(year, month, 0) }
        case 'this-year': return { start: new Date(year, 0, 1), end: new Date(year, 11, 31) }
        case 'last-year': return { start: new Date(year - 1, 0, 1), end: new Date(year - 1, 11, 31) }
        default: return { start: today, end: today }
    }
}

/** A preset's period, cut to `min` and `max`; `null` when it falls wholly outside them. */
function resolve(preset: FwPeriodPreset): FwDateRange | null {
    const today = startOf(props.today ?? new Date())
    const range = typeof preset.value === 'string'
        ? builtIn(preset.value, today, model.value ? startOf(model.value.start) : today)
        : { start: startOf(preset.value.start), end: startOf(preset.value.end) }
    const min = props.min && startOf(props.min)
    const max = props.max && startOf(props.max)
    if ((min && range.end < min) || (max && range.start > max)) return null
    return {
        start: min && range.start < min ? min : range.start,
        end: max && range.end > max ? max : range.end,
    }
}

const resolved = computed(() => props.presets.map(resolve))

const presetOptions = computed(() => props.presets.map((preset, index) => ({
    label: preset.label,
    value: index,
    disabled: !resolved.value[index],
})))

/** The preset whose period is the current one, or -1. */
const activePreset = computed(() => {
    const value = model.value
    if (!value) return -1
    return resolved.value.findIndex(range => !!range && sameDay(range.start, value.start) && sameDay(range.end, value.end))
})

/** "4 – 12 okt 2026", "28 okt – 3 nov 2026", "28 dec 2026 – 3 jan 2027", one day "4 okt 2026". */
function rangeText({ start, end }: FwDateRange) {
    const dayMonth = new Intl.DateTimeFormat(props.locale, { day: 'numeric', month: 'short' })
    const full = new Intl.DateTimeFormat(props.locale, { day: 'numeric', month: 'short', year: 'numeric' })
    if (sameDay(start, end)) return noDot(full.format(end))
    if (start.getFullYear() !== end.getFullYear()) return `${noDot(full.format(start))} – ${noDot(full.format(end))}`
    if (start.getMonth() !== end.getMonth()) return `${noDot(dayMonth.format(start))} – ${noDot(full.format(end))}`
    return `${start.getDate()} – ${noDot(full.format(end))}`
}

/** The period as text, or '' while empty. */
const text = computed(() => {
    const value = model.value
    if (!value) return ''
    if (props.format) return props.format(value)
    const dates = rangeText(value)
    const preset = props.presets[activePreset.value]
    return props.showPresetName && preset ? `${preset.label} · ${dates}` : dates
})

const shown = computed(() => text.value || props.placeholder)
const showClear = computed(() => props.clearable && !!text.value && !props.disabled && !props.loading)

// Opening and closing. Focus moves into the panel only when the user opened it, not when the owner sets v-model:open.
const focusCalendar = ref(false)
const cursor = ref(-1)

const enabledPresets = computed(() => presetOptions.value.filter(option => !option.disabled).map(option => option.value))

function openPanel() {
    if (props.disabled || props.loading || open.value) return
    focusCalendar.value = true
    cursor.value = activePreset.value >= 0 ? activePreset.value : (enabledPresets.value[0] ?? -1)
    open.value = true
    if (props.presets.length) void nextTick(() => presetList.value?.focus())
}

function close(returnFocus = true) {
    open.value = false
    if (returnFocus) void nextTick(focusField)
}

function toggle() {
    if (open.value) close()
    else openPanel()
}

function focusField() {
    field.value?.focus()
}

function setValue(value: FwPeriodSelectorValue, preset: FwPeriodPreset['value'] | null) {
    model.value = value
    emit('change', value, preset)
}

function pickPreset(index: number) {
    const range = resolved.value[index]
    if (!range) return
    setValue(range, props.presets[index].value)
    close()
}

function onCommit(value: FwCalendarValue) {
    if (value && !(value instanceof Date) && !Array.isArray(value)) setValue({ start: value.start, end: value.end }, null)
    close()
}

function clear() {
    setValue(null, null)
    focusField()
}

// A click on the box around the button (the icon, the caret, the padding) acts like a click on the button.
function onFieldClick(event: MouseEvent) {
    const target = event.target as Element
    if (props.disabled || target.closest('.fw-period-selector-clear, .fw-period-selector-button')) return
    focusField()
    toggle()
}

function onKeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        openPanel()
    }
    else if (event.key === 'Escape' && open.value) {
        event.preventDefault()
        event.stopPropagation()
        close()
    }
}

// The preset list is one Tab stop: the arrows, Home and End move the active row, Enter and Space pick it.
function onPresetKeydown(event: KeyboardEvent) {
    const enabled = enabledPresets.value
    const at = enabled.indexOf(cursor.value)
    let next: number | undefined
    switch (event.key) {
        case 'ArrowDown': next = enabled[at < 0 ? 0 : Math.min(at + 1, enabled.length - 1)]; break
        case 'ArrowUp': next = enabled[at < 0 ? enabled.length - 1 : Math.max(at - 1, 0)]; break
        case 'Home': next = enabled[0]; break
        case 'End': next = enabled[enabled.length - 1]; break
        case 'Enter':
        case ' ':
            event.preventDefault()
            pickPreset(cursor.value)
            return
        case 'Escape':
            event.preventDefault()
            event.stopPropagation()
            close()
            return
        default: return
    }
    event.preventDefault()
    if (next !== undefined) cursor.value = next
}

watch(() => props.disabled || props.loading, (blocked) => {
    if (blocked && open.value) open.value = false
})

watch(open, (isOpen) => {
    if (!isOpen) focusCalendar.value = false
})

function rootElement(): HTMLElement | undefined {
    return root.value?.$el as HTMLElement | undefined
}

// Fixed under the field (above when there is no room below and more above), slid along the screen edge; a press or focus outside closes it.
const { onFocusout, placement } = usePopup(open, {
    anchor: () => rootElement()?.querySelector('.fw-period-selector-field'),
    align: () => props.align,
    gap: '--space-1',
    popup: () => panel.value,
    root: rootElement,
})

onMounted(() => {
    if (!isDev() || props.skeleton) return
    if (!props.label && !props.ariaLabel) console.warn('[FwPeriodSelector] A period selector without a label needs an aria-label.')
    if (props.clearable && !props.clearLabel) console.warn('[FwPeriodSelector] A clearable period selector needs a clear-label.')
    if (props.presets.length && !props.presetsLabel) console.warn('[FwPeriodSelector] Presets need a presets-label to name the list.')
    if (props.presets.length > 7) console.warn('[FwPeriodSelector] Keep to 7 presets at most.')
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-period-selector-control {
    position: relative;
}

.fw-period-selector-field {
    cursor: pointer;

    &.fw-field-control-disabled {
        cursor: not-allowed;
    }
}

.fw-period-selector-value {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.fw-period-selector-placeholder {
    color: var(--color-text-muted);
}

.fw-period-selector-open .fw-period-selector-caret {
    transform: rotate(180deg);
}

.fw-period-selector-spinner {
    flex: none;
    box-sizing: border-box;
    width: var(--size-icon-sm);
    height: var(--size-icon-sm);
    color: var(--color-icon-default);
    border: var(--border-width-2) solid currentcolor;
    border-top-color: transparent;
    border-radius: var(--radius-circle);
}

// The presets and the calendar hang space-1 under the field (or over it), from the chosen edge, in the field's fill.
.fw-period-selector-panel {
    position: absolute;
    z-index: 20;
    top: calc(100% + var(--space-1));
    display: flex;
    background: var(--fw-field-control-fill, var(--color-bg-field));
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-card);

    .fw-calendar {
        flex: none;
        background: transparent;
    }
}

.fw-period-selector-panel-start {
    inset-inline-start: 0;
}

.fw-period-selector-panel-end {
    inset-inline-end: 0;
}

.fw-period-selector-panel-above {
    top: auto;
    bottom: calc(100% + var(--space-1));
}

// FwDropdownList's rows, without its own panel: the selector's panel is the surface.
.fw-period-selector-presets {
    flex: none;
    min-width: 11rem;
    border-inline-end: var(--border-width-1) solid var(--color-border-default);

    .fw-dropdown-list {
        max-height: none;
        padding: var(--space-2) 0;
        white-space: nowrap;
        background: transparent;
        border-radius: 0;
        box-shadow: none;
        animation: none;
    }
}

// Narrow screens: the presets stack above the calendar.
@include media-down(sm) {
    .fw-period-selector-panel {
        flex-direction: column;
    }

    .fw-period-selector-presets {
        border-inline-end: 0;
        border-bottom: var(--border-width-1) solid var(--color-border-default);
    }
}

@include motion {
    .fw-period-selector-caret {
        transition: transform var(--motion-duration-fast) var(--motion-easing-standard);
    }

    .fw-period-selector-spinner {
        animation: fw-period-selector-spin calc(var(--motion-duration-slow) * 1.5) linear infinite;
    }
}

@keyframes fw-period-selector-spin {
    to {
        transform: rotate(360deg);
    }
}

@media (forced-colors: active) {
    .fw-period-selector-panel {
        border: var(--border-width-1) solid CanvasText;
    }
}
</style>
