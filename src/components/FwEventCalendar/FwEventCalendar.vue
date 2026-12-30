<template>
    <div
        v-if="skeleton"
        class="fw-event-calendar fw-event-calendar-skeleton"
        aria-busy="true"
    >
        <div class="fw-event-calendar-header">
            <FwSkeleton
                shape="circle"
                size="var(--size-control-md)"
            />
            <FwSkeleton
                type="label-md"
                width="8em"
            />
            <FwSkeleton
                shape="circle"
                size="var(--size-control-md)"
            />
        </div>
        <div class="fw-event-calendar-skeleton-grid">
            <FwSkeleton
                v-for="n in 42"
                :key="n"
                shape="rect"
                radius="sm"
                width="var(--size-control-md)"
                height="var(--size-control-md)"
            />
        </div>
    </div>
    <div
        v-else
        ref="root"
        class="fw-event-calendar"
        @keydown="onKeydown"
    >
        <div class="fw-event-calendar-header">
            <FwButton
                class="fw-event-calendar-step"
                variant="text"
                icon-left="caret-left"
                :aria-label="prevLabel"
                @click="step(-1)"
            />
            <span
                class="fw-event-calendar-title"
                aria-live="polite"
            >{{ title }}</span>
            <FwButton
                class="fw-event-calendar-step"
                variant="text"
                icon-left="caret-right"
                :aria-label="nextLabel"
                @click="step(1)"
            />
        </div>

        <div
            class="fw-event-calendar-grid"
            role="grid"
            :aria-label="title"
        >
            <div
                class="fw-event-calendar-row"
                role="row"
            >
                <span
                    v-for="weekday in weekdays"
                    :key="weekday.short"
                    class="fw-event-calendar-weekday"
                    role="columnheader"
                    :aria-label="weekday.long"
                >{{ weekday.short }}</span>
            </div>
            <div
                v-for="row in rows"
                :key="dayKey(row.monday)"
                class="fw-event-calendar-row"
                role="row"
            >
                <span
                    v-for="day in row.days"
                    :key="dayKey(day)"
                    class="fw-event-calendar-cell"
                    role="gridcell"
                    :aria-selected="sameDay(model, day)"
                >
                    <button
                        type="button"
                        class="fw-event-calendar-day"
                        :class="{
                            'fw-event-calendar-outside': !sameMonth(day, view),
                            'fw-event-calendar-has-events': hasEvents(day),
                            'fw-event-calendar-selected': sameDay(model, day),
                            'fw-event-calendar-today': sameDay(todayDate, day),
                        }"
                        :aria-label="dayName(day)"
                        :aria-current="sameDay(todayDate, day) ? 'date' : undefined"
                        :aria-disabled="!available(day) || undefined"
                        :tabindex="sameDay(tabDate, day) ? 0 : -1"
                        :data-focus="sameDay(tabDate, day)"
                        @click="choose(day)"
                        @focus="focusDate = day"
                    >
                        {{ day.getDate() }}
                        <span
                            v-if="hasEvents(day)"
                            class="fw-event-calendar-dot"
                            aria-hidden="true"
                        ></span>
                    </button>
                </span>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'
import FwButton from '../FwButton/FwButton.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { addDays, addMonths, capitalise, dayKey, firstOfMonth, mondayOf, monthWeeks, sameDay, sameMonth, startOfDay, weekdayNames } from '../../utils/date'
import { isDev } from '../../utils/env'

import type { FwEventCalendarProps } from './FwEventCalendar.types'

const props = withDefaults(defineProps<FwEventCalendarProps>(), {
    eventDates: () => [],
    locale: 'nl-NL',
    skeleton: false,
})

/** The day the page shows. */
const model = defineModel<Date | null>({ default: null })

const emit = defineEmits<{
    /** The shown month changed (and once on mount), with its 1st: load that month's `eventDates`. */
    'month-change': [firstOfMonth: Date]
}>()

const todayDate = computed(() => startOfDay(props.today ?? new Date()))
const view = ref(firstOfMonth(model.value ?? todayDate.value))
const focusDate = ref(startOfDay(model.value ?? todayDate.value))

const eventKeys = computed(() => new Set(props.eventDates.map(dayKey)))
const hasEvents = (date: Date) => eventKeys.value.has(dayKey(date))

const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(props.locale, options)
const title = computed(() => capitalise(format({ month: 'long', year: 'numeric' }).format(view.value)))
const weekdays = computed(() => weekdayNames(props.locale))
const rows = computed(() => monthWeeks(view.value))

const fullDate = computed(() => format({ day: 'numeric', month: 'long', weekday: 'long', year: 'numeric' }))
function dayName(date: Date) {
    const name = fullDate.value.format(date)
    return hasEvents(date) && props.eventLabel ? `${name}, ${props.eventLabel}` : name
}

watch(view, first => emit('month-change', first))

watch(model, (value) => {
    if (!value) return
    focusDate.value = startOfDay(value)
    if (!sameMonth(value, view.value)) view.value = firstOfMonth(value)
})

watch(() => props.eventDates.length > 0 && !props.eventLabel, (missing) => {
    if (isDev() && missing) console.warn('[FwEventCalendar] Give `eventLabel` with `eventDates`, so the dot is read too.')
}, { immediate: true })

/** Only days with events in the shown month can be picked: a day without events has nothing to jump to. */
const available = (date: Date) => hasEvents(date) && sameMonth(date, view.value)

function choose(date: Date) {
    focusDate.value = date
    if (!available(date)) return
    model.value = date
}

function step(direction: -1 | 1) {
    view.value = addMonths(view.value, direction)
    focusDate.value = addMonths(focusDate.value, direction)
}

// Keyboard: one Tab stop, the arrow keys move (the WAI-ARIA grid pattern, as FwCalendar).
const root = useTemplateRef<HTMLElement>('root')

/** The one Tab stop: the focus date when it is shown, else the 1st of the shown month. */
const tabDate = computed(() => (sameMonth(focusDate.value, view.value) ? focusDate.value : view.value))

async function refocus() {
    await nextTick()
    root.value?.querySelector<HTMLElement>('[data-focus="true"]')?.focus()
}

function onKeydown(event: KeyboardEvent) {
    const from = tabDate.value
    const moves: Record<string, () => Date> = {
        ArrowDown: () => addDays(from, 7),
        ArrowLeft: () => addDays(from, -1),
        ArrowRight: () => addDays(from, 1),
        ArrowUp: () => addDays(from, -7),
        End: () => addDays(mondayOf(from), 6),
        Home: () => mondayOf(from),
        PageDown: () => addMonths(from, event.shiftKey ? 12 : 1),
        PageUp: () => addMonths(from, event.shiftKey ? -12 : -1),
    }
    const move = moves[event.key]
    if (!move || !(event.target as HTMLElement).closest('.fw-event-calendar-grid')) return
    event.preventDefault()
    const date = move()
    focusDate.value = date
    if (!sameMonth(date, view.value)) view.value = firstOfMonth(date)
    void refocus()
}

onMounted(() => emit('month-change', view.value))
</script>

<style lang="scss">
@use '../../tokens' as *;

// On the wall, not in a panel: event days take the card colour, which only shows against the wall.
.fw-event-calendar {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    color: var(--color-text-default);
    user-select: none;
}

.fw-event-calendar-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: var(--size-control-md);
}

.fw-event-calendar-title {
    font: var(--type-label-md);
}

.fw-event-calendar-grid {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    align-items: center;
}

.fw-event-calendar-row {
    display: grid;
    grid-template-columns: repeat(7, var(--size-control-md));
    gap: var(--space-1);
}

.fw-event-calendar-weekday {
    font: var(--type-label-md);
    text-align: center;
}

.fw-event-calendar-cell {
    display: grid;
}

.fw-event-calendar-day {
    position: relative;
    width: var(--size-control-md);
    height: var(--size-control-md);
    margin: 0;
    padding: 0;
    font: var(--type-body-md);
    font-variant-numeric: tabular-nums;
    color: inherit;
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: var(--radius-sm);

    @include focus-ring;

    &:not([aria-disabled], .fw-event-calendar-selected):hover,
    &:not([aria-disabled], .fw-event-calendar-selected):active {
        background: var(--color-bg-default-hover);
    }

    &[aria-disabled] {
        cursor: default;
    }
}

// Today: medium weight only, so it never clashes with the event dot.
.fw-event-calendar-today {
    font-weight: var(--font-weight-medium);
}

// Outside the month: muted, still clickable (it turns the page).
.fw-event-calendar-outside {
    color: var(--color-text-muted);
}

.fw-event-calendar-has-events {
    background: var(--color-bg-card);
}

// The dot carries the contrast; the card-coloured cell is the second cue.
.fw-event-calendar-dot {
    position: absolute;
    top: calc(50% + var(--space-2-5));
    left: 50%;
    width: var(--space-1);
    height: var(--space-1);
    background: currentcolor;
    border-radius: var(--radius-circle);
    transform: translateX(-50%);
}

.fw-event-calendar-selected {
    color: var(--color-text-default-selected);
    background: var(--color-bg-accent-selected);
}

.fw-event-calendar-skeleton-grid {
    display: grid;
    grid-template-columns: repeat(7, var(--size-control-md));
    gap: var(--space-1);
    justify-content: center;
}

@include motion {
    .fw-event-calendar-day {
        transition: background-color var(--motion-duration-fast) var(--motion-easing-standard);
    }
}

@media (forced-colors: active) {
    .fw-event-calendar-has-events {
        border: var(--border-width-1) solid CanvasText;
    }

    .fw-event-calendar-dot {
        background: CanvasText;
        forced-color-adjust: none;
    }

    .fw-event-calendar-selected {
        color: HighlightText;
        background: Highlight;
        forced-color-adjust: none;

        .fw-event-calendar-dot {
            background: HighlightText;
        }
    }
}
</style>
