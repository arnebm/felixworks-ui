<template>
    <div
        v-if="skeleton"
        class="fw-calendar fw-calendar-skeleton"
        :class="`fw-calendar-mode-${mode}`"
        aria-busy="true"
    >
        <div class="fw-calendar-header">
            <FwSkeleton
                shape="circle"
                :size="32"
            />
            <FwSkeleton
                type="label-md"
                width="8em"
            />
            <FwSkeleton
                shape="circle"
                :size="32"
            />
        </div>
        <div
            v-if="mode === 'month'"
            class="fw-calendar-months"
        >
            <FwSkeleton
                v-for="n in 12"
                :key="n"
                shape="rect"
                radius="pill"
                height="var(--size-control-md)"
            />
        </div>
        <div
            v-else
            class="fw-calendar-skeleton-grid"
        >
            <FwSkeleton
                v-for="n in 42"
                :key="n"
                shape="rect"
                radius="md"
                :width="32"
                :height="32"
            />
        </div>
    </div>
    <div
        v-else
        ref="root"
        class="fw-calendar"
        :class="[`fw-calendar-mode-${mode}`, {
            'fw-calendar-has-weeks': withWeeks && !showMonths,
            'fw-calendar-overview': showMonths,
            'fw-calendar-pending': !!pendingStart,
        }]"
        @keydown="onKeydown"
    >
        <div class="fw-calendar-header">
            <button
                type="button"
                class="fw-calendar-step"
                :aria-label="prevLabel"
                @click="step(-1)"
            >
                <FwIcon
                    name="caret-left"
                    size="sm"
                    weight="bold"
                />
            </button>
            <button
                v-if="mode !== 'month' && monthsLabel"
                type="button"
                class="fw-calendar-title fw-calendar-title-button"
                :aria-label="`${title}, ${monthsLabel}`"
                :aria-expanded="overview"
                @click="toggleOverview"
            >
                <span aria-live="polite">{{ title }}</span>
                <FwIcon
                    :name="overview ? 'caret-up' : 'caret-down'"
                    size="sm"
                    weight="fill"
                />
            </button>
            <span
                v-else
                class="fw-calendar-title"
                aria-live="polite"
            >{{ title }}</span>
            <button
                type="button"
                class="fw-calendar-step"
                :aria-label="nextLabel"
                @click="step(1)"
            >
                <FwIcon
                    name="caret-right"
                    size="sm"
                    weight="bold"
                />
            </button>
        </div>

        <!-- The months: month mode itself, or the overview opened from the title. -->
        <div
            v-if="showMonths"
            class="fw-calendar-months"
            role="listbox"
            :aria-label="title"
        >
            <button
                v-for="month in months"
                :key="month.date.getMonth()"
                type="button"
                role="option"
                class="fw-calendar-month"
                :class="{
                    'fw-calendar-selected': monthSelected(month.date),
                    'fw-calendar-today': sameMonth(todayDate, month.date),
                    'fw-calendar-disabled': monthDisabled(month.date),
                }"
                :aria-selected="monthSelected(month.date)"
                :aria-label="month.long"
                :aria-disabled="monthDisabled(month.date) || undefined"
                :aria-current="sameMonth(todayDate, month.date) ? 'date' : undefined"
                :tabindex="isFocus(month.date) ? 0 : -1"
                :data-focus="isFocus(month.date)"
                @click="chooseMonth(month.date)"
            >
                {{ month.label }}
            </button>
        </div>

        <!-- Week mode: every row is one option. -->
        <div
            v-else-if="mode === 'week'"
            class="fw-calendar-grid"
            role="listbox"
            :aria-label="title"
        >
            <div
                class="fw-calendar-row fw-calendar-row-head"
                aria-hidden="true"
            >
                <span class="fw-calendar-week-number">{{ weekColumnLabel }}</span>
                <span
                    v-for="weekday in weekdays"
                    :key="weekday.short"
                    class="fw-calendar-weekday"
                >{{ weekday.short }}</span>
            </div>
            <button
                v-for="row in rows"
                :key="key(row.monday)"
                type="button"
                role="option"
                class="fw-calendar-row fw-calendar-week"
                :class="{
                    'fw-calendar-selected': weekSelected(row.monday),
                    'fw-calendar-disabled': weekDisabled(row.monday),
                }"
                :aria-selected="weekSelected(row.monday)"
                :aria-label="weekName(row.monday)"
                :aria-disabled="weekDisabled(row.monday) || undefined"
                :tabindex="isFocus(row.monday) ? 0 : -1"
                :data-focus="isFocus(row.monday)"
                @click="chooseWeek(row.monday)"
            >
                <span class="fw-calendar-week-number">{{ row.week }}</span>
                <span
                    v-for="day in row.days"
                    :key="key(day)"
                    class="fw-calendar-week-day"
                    :class="{ 'fw-calendar-outside': !sameMonth(day, view), 'fw-calendar-today': same(todayDate, day) }"
                >{{ day.getDate() }}</span>
            </button>
        </div>

        <!-- Day mode: a grid of day buttons. -->
        <div
            v-else
            class="fw-calendar-grid"
            role="grid"
            :aria-label="title"
            :aria-multiselectable="selection !== 'single' || undefined"
        >
            <div
                class="fw-calendar-row fw-calendar-row-head"
                role="row"
            >
                <span
                    v-if="withWeeks"
                    class="fw-calendar-week-number"
                    role="columnheader"
                >{{ weekColumnLabel }}</span>
                <span
                    v-for="weekday in weekdays"
                    :key="weekday.short"
                    class="fw-calendar-weekday"
                    role="columnheader"
                    :aria-label="weekday.long"
                >{{ weekday.short }}</span>
            </div>
            <div
                v-for="row in rows"
                :key="key(row.monday)"
                class="fw-calendar-row"
                role="row"
            >
                <span
                    v-if="withWeeks"
                    class="fw-calendar-week-number"
                    role="rowheader"
                >{{ row.week }}</span>
                <span
                    v-for="day in row.days"
                    :key="key(day)"
                    class="fw-calendar-cell"
                    :class="{
                        'fw-calendar-in-range': dayState(day).inRange,
                        'fw-calendar-range-start': dayState(day).isStart,
                        'fw-calendar-range-end': dayState(day).isEnd,
                    }"
                    role="gridcell"
                    :aria-selected="dayState(day).selected"
                >
                    <button
                        type="button"
                        class="fw-calendar-day"
                        :class="{
                            'fw-calendar-outside': !sameMonth(day, view),
                            'fw-calendar-today': same(todayDate, day),
                            'fw-calendar-selected': dayState(day).selected,
                            'fw-calendar-disabled': disabledDay(day),
                        }"
                        :aria-label="dayName(day)"
                        :aria-current="same(todayDate, day) ? 'date' : undefined"
                        :aria-disabled="disabledDay(day) || undefined"
                        :tabindex="isFocus(day) ? 0 : -1"
                        :data-focus="isFocus(day)"
                        @click="chooseDay(day)"
                        @mouseenter="onHover(day)"
                        @focus="focusDate = day"
                    >
                        {{ day.getDate() }}
                    </button>
                </span>
            </div>
        </div>

        <div
            v-if="$slots.footer"
            class="fw-calendar-footer"
        >
            <slot name="footer" />
        </div>
    </div>
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'

import type { FwCalendarProps, FwCalendarValue, FwDateRange } from './FwCalendar.types'

const props = withDefaults(defineProps<FwCalendarProps>(), {
    autofocus: false,
    locale: 'nl-NL',
    mode: 'day',
    selection: 'single',
    showWeekNumbers: false,
    skeleton: false,
    weekColumnLabel: 'wk',
    weekLabel: 'Week {week}',
})

/** `single`, week and month mode: a `Date`; `multiple`: `Date[]`; `range`: `{ start, end }`. */
const model = defineModel<FwCalendarValue>({ default: null })

const emit = defineEmits<{
    /** Escape with nothing pending: a panel around the calendar closes. */
    cancel: []
    /** The choice is complete: one click in single, week and month mode, the end in range mode, every click in multiple mode. */
    commit: [value: FwCalendarValue]
}>()

// Dates, always at local midnight.
const DAY = 86_400_000
const startOf = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
function addMonths(date: Date, months: number) {
    const first = new Date(date.getFullYear(), date.getMonth() + months, 1)
    const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
    return new Date(first.getFullYear(), first.getMonth(), Math.min(date.getDate(), last))
}
const mondayOf = (date: Date) => addDays(startOf(date), -((date.getDay() + 6) % 7))
const same = (a: Date | null | undefined, b: Date) => !!a && startOf(a).getTime() === startOf(b).getTime()
const sameMonth = (a: Date | null | undefined, b: Date) => !!a && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
const key = (date: Date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(props.locale, options)

function isoWeek(date: Date) {
    const thursday = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    thursday.setUTCDate(thursday.getUTCDate() + 4 - (thursday.getUTCDay() || 7))
    const yearStart = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 1))
    return Math.ceil(((thursday.getTime() - yearStart.getTime()) / DAY + 1) / 7)
}

const todayDate = computed(() => startOf(props.today ?? new Date()))

function disabledDay(date: Date) {
    const day = startOf(date)
    if (props.min && day < startOf(props.min)) return true
    if (props.max && day > startOf(props.max)) return true
    return !!props.isDateDisabled?.(day)
}
const weekDisabled = (monday: Date) => Array.from({ length: 7 }, (_, i) => addDays(monday, i)).every(disabledDay)
function monthDisabled(first: Date) {
    const last = new Date(first.getFullYear(), first.getMonth() + 1, 0)
    return (!!props.min && last < startOf(props.min)) || (!!props.max && first > startOf(props.max))
}

// What is selected.
const asDate = computed(() => (model.value instanceof Date ? model.value : null))
const asList = computed(() => (Array.isArray(model.value) ? model.value : []))
const asRange = computed(() => (model.value && !(model.value instanceof Date) && !Array.isArray(model.value) ? model.value : null))
/** The date the calendar opens on. */
const anchor = computed(() => asDate.value ?? asRange.value?.start ?? asList.value[0] ?? todayDate.value)

// What is shown.
const view = ref(new Date(anchor.value.getFullYear(), anchor.value.getMonth(), 1))
/** The 12 months, opened from the title in day and week mode. */
const overview = ref(false)
const focusDate = ref(startOf(anchor.value))
const pendingStart = ref<Date | null>(null)
const hoverDate = ref<Date | null>(null)

watch(model, () => {
    if (!sameMonth(anchor.value, view.value)) view.value = new Date(anchor.value.getFullYear(), anchor.value.getMonth(), 1)
})

const showMonths = computed(() => props.mode === 'month' || overview.value)
const withWeeks = computed(() => props.mode === 'week' || props.showWeekNumbers)

const title = computed(() => (showMonths.value
    ? String(view.value.getFullYear())
    : capitalise(format({ month: 'long', year: 'numeric' }).format(view.value))))

const weekdays = computed(() => {
    const short = format({ weekday: 'short' })
    const long = format({ weekday: 'long' })
    // 1 January 2024 is a Monday.
    return Array.from({ length: 7 }, (_, i) => {
        const date = new Date(2024, 0, 1 + i)
        return { long: long.format(date), short: short.format(date).replace('.', '').slice(0, 2) }
    })
})

const rows = computed(() => {
    const first = view.value
    const start = mondayOf(first)
    const end = new Date(first.getFullYear(), first.getMonth() + 1, 0)
    const count = Math.ceil((Math.round((end.getTime() - start.getTime()) / DAY) + 1) / 7)
    return Array.from({ length: count }, (_, r) => {
        const monday = addDays(start, r * 7)
        return { days: Array.from({ length: 7 }, (_, i) => addDays(monday, i)), monday, week: isoWeek(monday) }
    })
})

const months = computed(() => {
    const short = format({ month: 'short' })
    const long = format({ month: 'long', year: 'numeric' })
    return Array.from({ length: 12 }, (_, m) => {
        const date = new Date(view.value.getFullYear(), m, 1)
        return { date, label: capitalise(short.format(date).replace('.', '')), long: long.format(date) }
    })
})

const dayName = (date: Date) => format({ day: 'numeric', month: 'long', weekday: 'long', year: 'numeric' }).format(date)
function weekName(monday: Date) {
    const dayMonth = format({ day: 'numeric', month: 'long' })
    const sunday = addDays(monday, 6)
    return `${props.weekLabel.replace('{week}', String(isoWeek(monday)))}, ${dayMonth.format(monday)} – ${dayMonth.format(sunday)} ${sunday.getFullYear()}`
}

// The state of each cell.
const rangeBounds = computed<[Date, Date] | null>(() => {
    if (props.selection !== 'range') return null
    if (pendingStart.value) {
        const other = hoverDate.value ?? pendingStart.value
        return pendingStart.value <= other ? [pendingStart.value, other] : [other, pendingStart.value]
    }
    return asRange.value ? [startOf(asRange.value.start), startOf(asRange.value.end)] : null
})

function dayState(date: Date) {
    const bounds = rangeBounds.value
    const isStart = !!bounds && same(bounds[0], date)
    const isEnd = !!bounds && same(bounds[1], date)
    const inRange = !!bounds && date >= bounds[0] && date <= bounds[1] && !(isStart && isEnd)
    const selected = props.selection === 'range'
        ? isStart || isEnd
        : props.selection === 'multiple'
            ? asList.value.some(item => same(item, date))
            : props.mode === 'day' && same(asDate.value, date)
    return { inRange, isEnd, isStart, selected }
}
const weekSelected = (monday: Date) => props.mode === 'week' && !!asDate.value && same(mondayOf(asDate.value), monday)
const monthSelected = (first: Date) => (props.mode === 'month' ? sameMonth(asDate.value, first) : sameMonth(view.value, first))

// Choosing.
function commit(value: FwCalendarValue) {
    model.value = value
    emit('commit', value)
}

function chooseDay(date: Date) {
    if (disabledDay(date)) return
    focusDate.value = date
    if (props.selection === 'multiple') {
        const has = asList.value.some(item => same(item, date))
        commit(has
            ? asList.value.filter(item => !same(item, date))
            : [...asList.value, date].sort((a, b) => a.getTime() - b.getTime()))
    }
    else if (props.selection === 'range') {
        if (!pendingStart.value) {
            pendingStart.value = date
            hoverDate.value = date
            return
        }
        const [start, end] = pendingStart.value <= date ? [pendingStart.value, date] : [date, pendingStart.value]
        pendingStart.value = null
        hoverDate.value = null
        commit({ end, start } satisfies FwDateRange)
    }
    else {
        commit(date)
    }
}

function chooseWeek(monday: Date) {
    if (weekDisabled(monday)) return
    focusDate.value = monday
    commit(monday)
}

function chooseMonth(first: Date) {
    if (monthDisabled(first)) return
    if (props.mode === 'month') {
        commit(first)
        return
    }
    view.value = first
    overview.value = false
    focusDate.value = sameMonth(focusDate.value, first) ? focusDate.value : first
    void refocus()
}

function onHover(date: Date) {
    if (pendingStart.value && !disabledDay(date)) hoverDate.value = date
}

function step(direction: -1 | 1) {
    if (showMonths.value) {
        view.value = new Date(view.value.getFullYear() + direction, view.value.getMonth(), 1)
        focusDate.value = new Date(view.value.getFullYear(), focusDate.value.getMonth(), 1)
    }
    else {
        view.value = addMonths(view.value, direction)
        focusDate.value = addMonths(focusDate.value, direction)
    }
}

function toggleOverview() {
    overview.value = !overview.value
    if (overview.value) focusDate.value = new Date(view.value.getFullYear(), view.value.getMonth(), 1)
    void refocus()
}

// Keyboard: one Tab stop, the arrow keys move (the WAI-ARIA date picker pattern).
const root = useTemplateRef<HTMLElement>('root')

async function refocus() {
    await nextTick()
    root.value?.querySelector<HTMLElement>('[data-focus="true"]')?.focus()
}

/** The one Tab stop. When the focus date is not shown (the arrows turned the page), the 1st of the shown month takes it. */
const tabDate = computed(() => {
    const date = focusDate.value
    if (showMonths.value) return date.getFullYear() === view.value.getFullYear() ? date : view.value
    return sameMonth(date, view.value) ? date : view.value
})

function isFocus(date: Date) {
    if (showMonths.value) return sameMonth(tabDate.value, date)
    if (props.mode === 'week') return same(mondayOf(tabDate.value), date)
    return same(tabDate.value, date)
}

function moveTo(date: Date) {
    focusDate.value = date
    if (showMonths.value) {
        if (date.getFullYear() !== view.value.getFullYear()) view.value = new Date(date.getFullYear(), 0, 1)
    }
    else if (!sameMonth(date, view.value)) {
        view.value = new Date(date.getFullYear(), date.getMonth(), 1)
    }
    if (pendingStart.value) hoverDate.value = date
    void refocus()
}

function onKeydown(event: KeyboardEvent) {
    const from = tabDate.value
    const week = props.mode === 'week' && !showMonths.value
    const moves: Record<string, () => Date> = showMonths.value
        ? {
            ArrowDown: () => addMonths(from, 3),
            ArrowLeft: () => addMonths(from, -1),
            ArrowRight: () => addMonths(from, 1),
            ArrowUp: () => addMonths(from, -3),
            PageDown: () => addMonths(from, 12),
            PageUp: () => addMonths(from, -12),
        }
        : {
            ArrowDown: () => addDays(from, 7),
            ArrowLeft: () => addDays(from, week ? -7 : -1),
            ArrowRight: () => addDays(from, week ? 7 : 1),
            ArrowUp: () => addDays(from, -7),
            End: () => (week ? from : addDays(mondayOf(from), 6)),
            Home: () => (week ? from : mondayOf(from)),
            PageDown: () => addMonths(from, event.shiftKey ? 12 : 1),
            PageUp: () => addMonths(from, event.shiftKey ? -12 : -1),
        }
    const move = moves[event.key]
    if (move) {
        event.preventDefault()
        moveTo(move())
        return
    }
    if (event.key !== 'Escape') return
    if (overview.value) {
        event.preventDefault()
        event.stopPropagation()
        overview.value = false
        void refocus()
    }
    else if (pendingStart.value) {
        event.preventDefault()
        event.stopPropagation()
        pendingStart.value = null
        hoverDate.value = null
    }
    else {
        emit('cancel')
    }
}

onMounted(() => {
    if (props.autofocus && !props.skeleton) void refocus()
})

defineExpose({
    /** Puts focus on the calendar's Tab stop. */
    focus: refocus,
})
</script>

<style lang="scss">
@use '../../tokens' as *;

// The panel: a card, so it follows the theme (white on Beige and Coperama, dark on Blue).
.fw-calendar {
    --fw-calendar-cell: 2.25rem;

    box-sizing: border-box;
    display: inline-flex;
    flex-direction: column;
    gap: var(--space-1);
    padding: var(--space-3);
    font: var(--type-body-sm);
    color: var(--color-text-default);
    user-select: none;
    background: var(--color-bg-card);
    border-radius: var(--radius-md);
}

.fw-calendar-header {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    justify-content: space-between;
    min-height: var(--size-control-sm);
}

// Every part you click: no look of its own, the hover fill of plain surfaces, the shared focus ring.
.fw-calendar-step,
.fw-calendar-title-button,
.fw-calendar-day,
.fw-calendar-week,
.fw-calendar-month {
    margin: 0;
    padding: 0;
    font: inherit;
    color: inherit;
    cursor: pointer;
    background: transparent;
    border: 0;

    @include focus-ring($offset: 0);

    &:not(.fw-calendar-selected, .fw-calendar-disabled):hover,
    &:not(.fw-calendar-selected, .fw-calendar-disabled):active {
        background: var(--color-bg-default-hover);
    }
}

.fw-calendar-step,
.fw-calendar-title-button {
    display: inline-flex;
    gap: var(--space-1);
    align-items: center;
    justify-content: center;
    min-width: var(--size-control-sm);
    height: var(--size-control-sm);
    border-radius: var(--radius-pill);
}

.fw-calendar-step {
    color: var(--color-icon-default);
}

.fw-calendar-title {
    font: var(--type-label-md);
}

.fw-calendar-title-button {
    padding: 0 var(--space-2) 0 var(--space-3);
}

.fw-calendar-row {
    display: grid;
    grid-template-columns: repeat(7, var(--fw-calendar-cell));

    .fw-calendar-has-weeks & {
        grid-template-columns: var(--size-control-sm) repeat(7, var(--fw-calendar-cell));
    }
}

.fw-calendar-row-head {
    align-items: center;
    height: calc(var(--fw-calendar-cell) - var(--space-2));
}

.fw-calendar-weekday {
    font: var(--type-label-sm);
    text-align: center;
}

// Week numbers are read, so they take text-muted (4.5:1 or more).
.fw-calendar-week-number {
    display: grid;
    place-items: center;
    font: var(--type-caption);
    color: var(--color-text-muted);
}

// A day cell: the range band sits on the cell, the day button on top of it.
.fw-calendar-cell {
    position: relative;
    display: grid;
    place-items: center;
    height: var(--fw-calendar-cell);

    &.fw-calendar-in-range::before {
        position: absolute;
        inset: calc(var(--space-1) / 2) 0;
        content: '';
        background: var(--color-bg-muted);
    }

    &.fw-calendar-range-start::before {
        inset-inline-start: 50%;
    }

    &.fw-calendar-range-end::before {
        inset-inline-end: 50%;
    }
}

.fw-calendar-day {
    position: relative;
    width: var(--size-control-sm);
    height: var(--size-control-sm);
    font-variant-numeric: tabular-nums;
    border-radius: var(--radius-md);
}

// Outside the month: muted, still clickable.
.fw-calendar-outside {
    color: var(--color-text-muted);
}

// Today: medium weight and a dot under the number, in the text colour. Never orange text.
.fw-calendar-day.fw-calendar-today,
.fw-calendar-week-day.fw-calendar-today,
.fw-calendar-month.fw-calendar-today {
    position: relative;
    font-weight: var(--font-weight-medium);

    &::after {
        position: absolute;
        bottom: var(--space-1);
        left: 50%;
        width: var(--space-1);
        height: var(--space-1);
        content: '';
        background: currentcolor;
        border-radius: var(--radius-circle);
        transform: translateX(-50%);
    }
}

.fw-calendar-selected {
    font-weight: var(--font-weight-medium);
    color: var(--color-text-default-selected);
    background: var(--color-bg-accent-selected);

    .fw-calendar-outside {
        color: inherit;
    }
}

.fw-calendar-disabled {
    cursor: not-allowed;
    opacity: var(--opacity-disabled);
}

// While a range is drawn, the end that follows the pointer shows a ring: what a click gives.
.fw-calendar-pending .fw-calendar-range-end .fw-calendar-day:not(.fw-calendar-selected) {
    box-shadow: inset 0 0 0 var(--border-width-2) var(--color-bg-accent-selected);
}

// Week mode: the whole row is one button.
.fw-calendar-week {
    height: var(--fw-calendar-cell);
    font-variant-numeric: tabular-nums;
    border-radius: var(--radius-md);

    &.fw-calendar-selected .fw-calendar-week-number {
        color: inherit;
    }
}

.fw-calendar-week-day {
    position: relative;
    display: grid;
    place-items: center;
    height: 100%;
}

.fw-calendar-months {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-2);
    width: calc(var(--fw-calendar-cell) * 7);
    padding-top: var(--space-2);
}

.fw-calendar-month {
    height: var(--size-control-md);
    border-radius: var(--radius-pill);
}

.fw-calendar-footer {
    display: flex;
    gap: var(--space-2);
    justify-content: flex-end;
    padding-top: var(--space-2);
}

// Skeleton: the header and a grid of day squares in the real sizes.
.fw-calendar-skeleton-grid {
    display: grid;
    grid-template-columns: repeat(7, var(--fw-calendar-cell));
    place-items: center;
    row-gap: calc(var(--fw-calendar-cell) - var(--size-control-sm));
    padding-top: var(--fw-calendar-cell);
}

@include motion {
    .fw-calendar-step,
    .fw-calendar-title-button,
    .fw-calendar-day,
    .fw-calendar-week,
    .fw-calendar-month {
        transition: background-color var(--motion-duration-fast) var(--motion-easing-standard);
    }
}

@media (forced-colors: active) {
    .fw-calendar {
        border: var(--border-width-1) solid CanvasText;
    }

    .fw-calendar-selected {
        color: HighlightText;
        background: Highlight;
        forced-color-adjust: none;
    }

    .fw-calendar-cell.fw-calendar-in-range::before {
        background: transparent;
        border-block: var(--border-width-1) solid Highlight;
    }

    .fw-calendar-disabled {
        color: GrayText;
    }

    .fw-calendar-pending .fw-calendar-range-end .fw-calendar-day:not(.fw-calendar-selected) {
        outline: var(--border-width-2) solid Highlight;
    }
}
</style>
