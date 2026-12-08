<template>
    <div
        v-if="skeleton"
        class="fw-period-navigator"
        aria-busy="true"
    >
        <div
            v-if="units?.length"
            class="fw-period-navigator-track"
            :class="{ 'fw-period-navigator-card': surface === 'card' }"
        >
            <FwSkeleton
                v-for="option in units"
                :key="option.value"
                shape="rect"
                radius="pill"
                width="4em"
                height="var(--size-control-sm)"
                class="fw-period-navigator-bone"
            />
        </div>
        <div
            class="fw-period-navigator-track"
            :class="{ 'fw-period-navigator-card': surface === 'card' }"
        >
            <FwSkeleton
                shape="circle"
                :size="32"
            />
            <span class="fw-period-navigator-period">
                <FwSkeleton
                    type="label-md"
                    width="8em"
                />
            </span>
            <FwSkeleton
                shape="circle"
                :size="32"
            />
        </div>
    </div>
    <div
        v-else
        ref="root"
        class="fw-period-navigator"
        :class="{ 'fw-period-navigator-disabled': disabled }"
    >
        <div
            v-if="units?.length"
            class="fw-period-navigator-track fw-period-navigator-units"
            :class="{ 'fw-period-navigator-card': surface === 'card' }"
            role="radiogroup"
            :aria-label="unitsLabel"
        >
            <label
                v-for="option in units"
                :key="option.value"
                class="fw-period-navigator-part fw-period-navigator-unit"
                :class="{ 'fw-period-navigator-selected': option.value === unit }"
            >
                <input
                    type="radio"
                    class="visually-hidden"
                    :name="unitName"
                    :value="option.value"
                    :checked="option.value === unit"
                    :disabled="disabled"
                    @change="onUnit(option.value)"
                >
                {{ option.label }}
            </label>
        </div>

        <div
            ref="anchor"
            class="fw-period-navigator-anchor"
        >
            <div
                class="fw-period-navigator-track"
                :class="{ 'fw-period-navigator-card': surface === 'card' }"
                role="group"
                :aria-label="text"
                :aria-busy="loading || undefined"
            >
                <button
                    type="button"
                    class="fw-period-navigator-part fw-period-navigator-step"
                    :aria-label="prevLabel"
                    :disabled="disabled || atStart"
                    @click="go(-1)"
                >
                    <FwIcon
                        name="caret-left"
                        size="sm"
                        weight="bold"
                    />
                </button>
                <button
                    v-if="canOpen"
                    ref="periodButton"
                    type="button"
                    class="fw-period-navigator-part fw-period-navigator-period"
                    :class="{ 'fw-period-navigator-selected': open }"
                    aria-haspopup="dialog"
                    :aria-expanded="open"
                    :aria-controls="panelId"
                    :aria-label="`${text}, ${openLabel}`"
                    @click="toggle"
                >
                    <span aria-live="polite">{{ text }}</span>
                    <span
                        v-if="loading"
                        class="fw-period-navigator-spinner"
                        aria-hidden="true"
                    ></span>
                    <FwIcon
                        v-else
                        :name="open ? 'caret-up' : 'caret-down'"
                        size="sm"
                        weight="fill"
                    />
                </button>
                <span
                    v-else
                    class="fw-period-navigator-period"
                >
                    <span aria-live="polite">{{ text }}</span>
                    <span
                        v-if="loading"
                        class="fw-period-navigator-spinner"
                        aria-hidden="true"
                    ></span>
                </span>
                <button
                    type="button"
                    class="fw-period-navigator-part fw-period-navigator-step"
                    :aria-label="nextLabel"
                    :disabled="disabled || atEnd"
                    @click="go(1)"
                >
                    <FwIcon
                        name="caret-right"
                        size="sm"
                        weight="bold"
                    />
                </button>
                <template v-if="todayText && current">
                    <span
                        class="fw-period-navigator-divider"
                        aria-hidden="true"
                    ></span>
                    <button
                        type="button"
                        class="fw-period-navigator-part fw-period-navigator-today"
                        :disabled="disabled || onToday"
                        @click="goToday"
                    >
                        {{ todayText }}
                    </button>
                </template>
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
                class="fw-period-navigator-panel"
                role="dialog"
                :aria-label="openLabel"
            >
                <FwCalendar
                    :model-value="current"
                    :mode="unit"
                    :locale="locale"
                    :min="min"
                    :max="max"
                    :today="today"
                    :prev-label="calendarPrevLabel ?? prevLabel"
                    :next-label="calendarNextLabel ?? nextLabel"
                    :months-label="monthsLabel"
                    :week-label="weekLabel"
                    :week-column-label="weekColumnLabel"
                    autofocus
                    @commit="onPick"
                    @cancel="close()"
                />
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, ref, useId, useTemplateRef } from 'vue'
import FwCalendar from '../FwCalendar/FwCalendar.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'
import { usePopup } from '../../utils/popup'

import type { FwCalendarValue } from '../FwCalendar/FwCalendar.types'
import type { FwPeriodNavigatorProps, FwPeriodUnit } from './FwPeriodNavigator.types'

const props = withDefaults(defineProps<FwPeriodNavigatorProps>(), {
    disabled: false,
    loading: false,
    locale: 'nl-NL',
    nextDisabled: false,
    prevDisabled: false,
    skeleton: false,
    surface: 'page',
    weekColumnLabel: 'wk',
    weekLabel: 'Week {week}',
})

/** The start of the shown period: the day, the Monday or the 1st. Any date is snapped to it. */
const model = defineModel<Date | null>({ default: null })

/** The size of one step: `day`, `week` or `month`. */
const unit = defineModel<FwPeriodUnit>('unit', { default: 'week' })

const emit = defineEmits<{
    /** Every move: an arrow, a pick in the calendar, today or a unit switch. */
    change: [date: Date, unit: FwPeriodUnit]
    /** The next arrow was used. */
    next: []
    /** The previous arrow was used. */
    prev: []
    /** The today button was used. */
    today: []
}>()

const id = useId()
const panelId = `fw-period-navigator-${id}-panel`
const unitName = `fw-period-navigator-${id}-unit`

// Dates, always at local midnight.
const startOf = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
const mondayOf = (date: Date) => addDays(startOf(date), -((date.getDay() + 6) % 7))
const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(props.locale, options)
const noDot = (text: string) => text.replace('.', '')

function isoWeek(date: Date) {
    const thursday = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    thursday.setUTCDate(thursday.getUTCDate() + 4 - (thursday.getUTCDay() || 7))
    return Math.ceil(((thursday.getTime() - Date.UTC(thursday.getUTCFullYear(), 0, 1)) / 86_400_000 + 1) / 7)
}

/** Snaps a date to the start of its period. */
function startOfPeriod(date: Date, size: FwPeriodUnit) {
    if (size === 'week') return mondayOf(date)
    if (size === 'month') return new Date(date.getFullYear(), date.getMonth(), 1)
    return startOf(date)
}

function endOfPeriod(date: Date, size: FwPeriodUnit) {
    if (size === 'week') return addDays(mondayOf(date), 6)
    if (size === 'month') return new Date(date.getFullYear(), date.getMonth() + 1, 0)
    return startOf(date)
}

function shift(date: Date, size: FwPeriodUnit, direction: -1 | 1) {
    if (size === 'week') return addDays(mondayOf(date), 7 * direction)
    if (size === 'month') return new Date(date.getFullYear(), date.getMonth() + direction, 1)
    return addDays(date, direction)
}

const current = computed(() => (model.value ? startOfPeriod(model.value, unit.value) : null))
const todayDate = computed(() => startOf(props.today ?? new Date()))

const text = computed(() => {
    if (props.label) return props.label
    const start = current.value
    if (!start) return ''
    if (unit.value === 'month') return capitalise(format({ month: 'long', year: 'numeric' }).format(start))
    if (unit.value === 'day') return capitalise(noDot(format({ day: 'numeric', month: 'long', weekday: 'short', year: 'numeric' }).format(start)))
    const end = addDays(start, 6)
    const dayMonth = format({ day: 'numeric', month: 'short' })
    const range = start.getMonth() === end.getMonth()
        ? `${start.getDate()} – ${noDot(dayMonth.format(end))}`
        : `${noDot(dayMonth.format(start))} – ${noDot(dayMonth.format(end))}`
    return `${range} ${end.getFullYear()} · ${props.weekLabel.replace('{week}', String(isoWeek(start)))}`
})

const todayText = computed(() => props.todayLabels?.[unit.value] ?? props.todayLabel)

const atStart = computed(() => props.prevDisabled
  || (!!props.min && !!current.value && endOfPeriod(shift(current.value, unit.value, -1), unit.value) < startOf(props.min)))
const atEnd = computed(() => props.nextDisabled
  || (!!props.max && !!current.value && shift(current.value, unit.value, 1) > startOf(props.max)))
const onToday = computed(() => !!current.value
  && todayDate.value >= current.value
  && todayDate.value <= endOfPeriod(current.value, unit.value))

function moveTo(date: Date) {
    model.value = date
    emit('change', date, unit.value)
}

function go(direction: -1 | 1) {
    if (direction < 0) emit('prev')
    else emit('next')
    if (current.value) moveTo(shift(current.value, unit.value, direction))
}

function goToday() {
    emit('today')
    moveTo(startOfPeriod(todayDate.value, unit.value))
}

function onUnit(next: FwPeriodUnit) {
    const from = current.value
    const fromUnit = unit.value
    unit.value = next
    if (!from) return
    // Keep today in view when it is inside the period you came from: Maand → Week lands on this week, not on the 1st.
    const keepToday = todayDate.value >= from && todayDate.value <= endOfPeriod(from, fromUnit)
    moveTo(startOfPeriod(keepToday ? todayDate.value : from, next))
}

// The calendar under the period.
const open = ref(false)
const root = useTemplateRef<HTMLElement>('root')
const periodButton = useTemplateRef<HTMLButtonElement>('periodButton')
const anchor = useTemplateRef<HTMLElement>('anchor')
const panel = useTemplateRef<HTMLElement>('panel')

// Fixed under the navigator, from its start (above when there is no room below), slid along the screen edge; a press outside closes it.
usePopup(open, {
    anchor: () => anchor.value,
    gap: '--space-1',
    popup: () => panel.value,
    root: () => root.value,
})
const canOpen = computed(() => !!props.openLabel && !!current.value && !props.disabled)

function toggle() {
    open.value = !open.value
}

function close(returnFocus = true) {
    open.value = false
    if (returnFocus) void nextTick(() => periodButton.value?.focus())
}

function onPick(value: FwCalendarValue) {
    if (value instanceof Date) moveTo(startOfPeriod(value, unit.value))
    close()
}

onMounted(() => {
    if (isDev() && props.units?.length && !props.unitsLabel) {
        console.warn('[FwPeriodNavigator] Give the unit switch a name with `unitsLabel`.')
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-period-navigator {
    display: inline-flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    align-items: center;
    font: var(--type-label-md);
}

.fw-period-navigator-disabled {
    opacity: var(--opacity-disabled);
}

// The track: a pill in the field colour, so it follows the theme.
.fw-period-navigator-track {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    height: var(--size-control-md);
    padding: var(--space-1);
    color: var(--color-text-default);
    white-space: nowrap;
    background: var(--color-bg-field);
    border-radius: var(--radius-pill);

    &.fw-period-navigator-card {
        background: var(--color-bg-field-on-card);
    }
}

// Every part is a 32px pill with the hover fill of plain surfaces and the shared focus ring.
.fw-period-navigator-part {
    display: inline-flex;
    gap: var(--space-2);
    align-items: center;
    justify-content: center;
    min-width: var(--size-control-sm);
    height: var(--size-control-sm);
    margin: 0;
    padding: 0 var(--space-3);
    font: inherit;
    color: inherit;
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: var(--radius-pill);

    @include focus-ring($offset: 0);

    &:not(.fw-period-navigator-selected, :disabled):hover,
    &:not(.fw-period-navigator-selected, :disabled):active {
        background: var(--color-bg-default-hover);
    }

    &:disabled {
        cursor: not-allowed;
        opacity: var(--opacity-disabled);
    }
}

.fw-period-navigator-step {
    padding: 0;
    color: var(--color-icon-default);
}

// The chosen unit and the open period: the thumb, as the selected day in FwCalendar.
.fw-period-navigator-selected {
    color: var(--color-text-default-selected);
    background: var(--color-bg-accent-selected);
}

// The switch: native radios, hidden; the label is the pill and shows the radio's focus.
.fw-period-navigator-unit {
    &:has(input:focus-visible) {
        outline: var(--focus-ring-width) solid var(--color-border-default-focus);
        outline-offset: 0;
    }

    &:has(input:disabled) {
        cursor: not-allowed;
    }
}

.fw-period-navigator-period {
    display: inline-flex;
    gap: var(--space-2);
    align-items: center;
    justify-content: center;
    min-width: 12em;
    padding: 0 var(--space-3);
    font-variant-numeric: tabular-nums;
}

.fw-period-navigator-divider {
    width: var(--border-width-1);
    height: var(--size-icon-md);
    margin: 0 var(--space-1);
    background: var(--color-border-default);
}

.fw-period-navigator-spinner {
    box-sizing: border-box;
    width: var(--size-icon-sm);
    height: var(--size-icon-sm);
    border: var(--border-width-2) solid currentcolor;
    border-top-color: transparent;
    border-radius: var(--radius-circle);
}

// The calendar hangs under the navigator, from its start, whatever the layout around the component.
.fw-period-navigator-anchor {
    position: relative;
    display: inline-flex;
}

.fw-period-navigator-panel {
    position: absolute;
    z-index: 20;
    top: calc(100% + var(--space-1));
    inset-inline-start: 0;
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-card);
}

.fw-period-navigator-bone {
    margin: 0 var(--space-1);
}

@include motion {
    .fw-period-navigator-part {
        transition: background-color var(--motion-duration-fast) var(--motion-easing-standard);
    }

    .fw-period-navigator-spinner {
        animation: fw-period-navigator-spin 700ms linear infinite;
    }
}

@keyframes fw-period-navigator-spin {
    to {
        transform: rotate(360deg);
    }
}

@include media-down(sm) {
    .fw-period-navigator-period {
        min-width: 0;
    }
}

@media (forced-colors: active) {
    .fw-period-navigator-track {
        border: var(--border-width-1) solid CanvasText;
    }

    .fw-period-navigator-selected {
        color: HighlightText;
        background: Highlight;
        forced-color-adjust: none;
    }
}
</style>
