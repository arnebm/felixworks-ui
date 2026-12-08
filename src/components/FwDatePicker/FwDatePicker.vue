<template>
    <FwField
        ref="root"
        class="fw-date-picker"
        :class="{
            'fw-field-control-lg': size === 'lg',
            'fw-field-control-card': surface === 'card',
            'fw-field-control-invalid': error,
            'fw-date-picker-open': open,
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
            <div class="fw-date-picker-control">
                <div
                    class="fw-date-picker-field fw-field-control"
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
                        class="fw-date-picker-button fw-field-control-input"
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
                            class="fw-date-picker-value"
                            :class="{ 'fw-date-picker-placeholder': !text }"
                        >{{ shown }}</span>
                    </button>
                    <button
                        v-if="showClear"
                        class="fw-date-picker-clear fw-field-control-button"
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
                        class="fw-date-picker-spinner"
                        aria-hidden="true"
                    ></span>
                    <FwIcon
                        v-else
                        class="fw-date-picker-caret fw-field-control-icon"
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
                    class="fw-date-picker-panel"
                    :class="[`fw-date-picker-panel-${align}`, { 'fw-date-picker-panel-above': placement === 'above' }]"
                    role="dialog"
                    :aria-labelledby="label ? labelId : undefined"
                    :aria-label="label ? undefined : ariaLabel"
                >
                    <FwCalendar
                        :model-value="model"
                        :mode="mode"
                        :selection="selection"
                        :locale="locale"
                        :min="min"
                        :max="max"
                        :is-date-disabled="isDateDisabled"
                        :today="today"
                        :prev-label="prevLabel"
                        :next-label="nextLabel"
                        :months-label="monthsLabel"
                        :week-label="weekLabel"
                        :week-column-label="weekColumnLabel"
                        :show-week-numbers="showWeekNumbers"
                        :autofocus="focusCalendar"
                        @commit="onPick"
                        @cancel="close()"
                    >
                        <template
                            v-if="multiple"
                            #footer
                        >
                            <span
                                class="fw-date-picker-count"
                                aria-live="polite"
                            >{{ countText }}</span>
                            <FwButton
                                size="sm"
                                variant="primary"
                                @click="close()"
                            >
                                {{ doneLabel }}
                            </FwButton>
                        </template>
                    </FwCalendar>
                </div>
            </div>
        </template>
    </FwField>
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, ref, useId, useTemplateRef, watch } from 'vue'
import FwButton from '../FwButton/FwButton.vue'
import FwCalendar from '../FwCalendar/FwCalendar.vue'
import FwField from '../FwField/FwField.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'
import { usePopup } from '../../utils/popup'

import type { FwCalendarValue } from '../FwCalendar/FwCalendar.types'
import type { FwDatePickerProps, FwDatePickerValue } from './FwDatePicker.types'

const props = withDefaults(defineProps<FwDatePickerProps>(), {
    align: 'start',
    ariaLabel: undefined,
    clearable: false,
    clearLabel: '',
    countLabel: '',
    disabled: false,
    doneLabel: '',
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
    maxListed: 6,
    min: undefined,
    mode: 'day',
    monthsLabel: undefined,
    optionalLabel: '',
    placeholder: '',
    required: false,
    selection: 'single',
    showWeekNumbers: false,
    size: 'md',
    skeleton: false,
    surface: 'page',
    today: undefined,
    weekColumnLabel: 'wk',
    weekLabel: 'Week {week}',
})

const emit = defineEmits<{
    /** The user picked or cleared: the new value. Not emitted when the owner sets `v-model`. */
    change: [value: FwDatePickerValue]
}>()

/** The day, the Monday of the week or the 1st of the month; `Date[]` with `selection="multiple"`. `null` while empty. */
const model = defineModel<FwDatePickerValue>({ default: null })
/** Open or closed. Bind it to show the panel open in docs and mockups. */
const open = defineModel<boolean>('open', { default: false })

const generatedId = `fw-date-picker-${useId()}`
const controlId = computed(() => props.id ?? generatedId)
const labelId = computed(() => `${controlId.value}-label`)
const valueId = computed(() => `${controlId.value}-value`)
const panelId = computed(() => `${controlId.value}-panel`)

const root = useTemplateRef<InstanceType<typeof FwField>>('root')
const field = useTemplateRef<HTMLButtonElement>('field')
const panel = useTemplateRef<HTMLElement>('panel')

const multiple = computed(() => props.selection === 'multiple' && props.mode === 'day')

// Dates, always at local midnight.
const startOf = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
const mondayOf = (date: Date) => addDays(startOf(date), -((date.getDay() + 6) % 7))
const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
const formatter = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(props.locale, options)
const noDot = (text: string) => text.replace('.', '')

function isoWeek(date: Date) {
    const thursday = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    thursday.setUTCDate(thursday.getUTCDate() + 4 - (thursday.getUTCDay() || 7))
    return Math.ceil(((thursday.getTime() - Date.UTC(thursday.getUTCFullYear(), 0, 1)) / 86_400_000 + 1) / 7)
}

function weekText(date: Date) {
    const start = mondayOf(date)
    const end = addDays(start, 6)
    const dayMonth = formatter({ day: 'numeric', month: 'short' })
    const range = start.getMonth() === end.getMonth()
        ? `${start.getDate()} – ${noDot(dayMonth.format(end))}`
        : `${noDot(dayMonth.format(start))} – ${noDot(dayMonth.format(end))}`
    return `${props.weekLabel.replace('{week}', String(isoWeek(start)))} · ${range} ${end.getFullYear()}`
}

/** Several days, grouped per month: "28, 30 november, 2 december"; the year after a month outside this year. */
function daysText(days: Date[]) {
    const thisYear = (props.today ?? new Date()).getFullYear()
    const month = formatter({ month: 'long' })
    const groups: Date[][] = []
    for (const day of [...days].sort((a, b) => a.getTime() - b.getTime())) {
        const group = groups[groups.length - 1]
        if (group && group[0].getFullYear() === day.getFullYear() && group[0].getMonth() === day.getMonth()) group.push(day)
        else groups.push([day])
    }
    return groups.map((group) => {
        const year = group[0].getFullYear() === thisYear ? '' : ` ${group[0].getFullYear()}`
        return `${group.map(day => day.getDate()).join(', ')} ${month.format(group[0])}${year}`
    }).join(', ')
}

const countText = computed(() => {
    const count = Array.isArray(model.value) ? model.value.length : 0
    return props.countLabel.replace('{count}', String(count))
})

/** The value as text, or '' while empty. */
const text = computed(() => {
    const value = model.value
    if (!value || (Array.isArray(value) && !value.length)) return ''
    if (props.format) return props.format(value)
    if (Array.isArray(value)) return value.length > props.maxListed && props.countLabel ? countText.value : daysText(value)
    if (props.mode === 'month') return capitalise(formatter({ month: 'long', year: 'numeric' }).format(value))
    if (props.mode === 'week') return weekText(value)
    return capitalise(formatter({ day: 'numeric', month: 'long', weekday: 'long', year: 'numeric' }).format(value))
})

const shown = computed(() => text.value || props.placeholder)
const showClear = computed(() => props.clearable && !!text.value && !props.disabled && !props.loading)

// Opening and closing. Focus moves into the calendar only when the user opened it, not when the owner sets v-model:open.
const focusCalendar = ref(false)

function openPanel() {
    if (props.disabled || props.loading || open.value) return
    focusCalendar.value = true
    open.value = true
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

function setValue(value: FwDatePickerValue) {
    model.value = value
    emit('change', value)
}

function onPick(value: FwCalendarValue) {
    if (multiple.value) {
        setValue(Array.isArray(value) ? value : [])
        return
    }
    if (value instanceof Date) setValue(value)
    close()
}

function clear() {
    setValue(multiple.value ? [] : null)
    focusField()
}

// A click on the box around the button (the icon, the caret, the padding) acts like a click on the button.
function onFieldClick(event: MouseEvent) {
    const target = event.target as Element
    if (props.disabled || target.closest('.fw-date-picker-clear, .fw-date-picker-button')) return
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
    anchor: () => rootElement()?.querySelector('.fw-date-picker-field'),
    align: () => props.align,
    gap: '--space-1',
    popup: () => panel.value,
    root: rootElement,
})

onMounted(() => {
    if (!isDev() || props.skeleton) return
    if (!props.label && !props.ariaLabel) console.warn('[FwDatePicker] A date picker without a label needs an aria-label.')
    if (props.clearable && !props.clearLabel) console.warn('[FwDatePicker] A clearable date picker needs a clear-label.')
    if (multiple.value && !props.doneLabel) console.warn('[FwDatePicker] Multiple selection needs a done-label for the button that closes the panel.')
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-date-picker-control {
    position: relative;
}

.fw-date-picker-field {
    cursor: pointer;

    &.fw-field-control-disabled {
        cursor: not-allowed;
    }
}

.fw-date-picker-value {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.fw-date-picker-placeholder {
    color: var(--color-text-muted);
}

.fw-date-picker-open .fw-date-picker-caret {
    transform: rotate(180deg);
}

.fw-date-picker-spinner {
    flex: none;
    box-sizing: border-box;
    width: var(--size-icon-sm);
    height: var(--size-icon-sm);
    color: var(--color-icon-default);
    border: var(--border-width-2) solid currentcolor;
    border-top-color: transparent;
    border-radius: var(--radius-circle);
}

// The calendar hangs space-1 under the field (or over it), from the chosen edge, in the field's fill.
.fw-date-picker-panel {
    position: absolute;
    z-index: 20;
    top: calc(100% + var(--space-1));
    background: var(--fw-field-control-fill, var(--color-bg-field));
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-card);

    .fw-calendar {
        background: transparent;
    }
}

.fw-date-picker-panel-start {
    inset-inline-start: 0;
}

.fw-date-picker-panel-end {
    inset-inline-end: 0;
}

.fw-date-picker-panel-above {
    top: auto;
    bottom: calc(100% + var(--space-1));
}

.fw-date-picker-count {
    flex: 1;
    align-self: center;
    color: var(--color-text-muted);
}

@include motion {
    .fw-date-picker-caret {
        transition: transform var(--motion-duration-fast) var(--motion-easing-standard);
    }

    .fw-date-picker-spinner {
        animation: fw-date-picker-spin calc(var(--motion-duration-slow) * 1.5) linear infinite;
    }
}

@keyframes fw-date-picker-spin {
    to {
        transform: rotate(360deg);
    }
}

@media (forced-colors: active) {
    .fw-date-picker-panel {
        border: var(--border-width-1) solid CanvasText;
    }
}
</style>
