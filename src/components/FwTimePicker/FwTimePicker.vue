<template>
    <FwField
        ref="root"
        class="fw-time-picker"
        :class="{
            'fw-field-control-lg': size === 'lg',
            'fw-field-control-card': surface === 'card',
            'fw-field-control-invalid': error,
            'fw-time-picker-open': open,
        }"
        :control-id="controlId"
        :label="label"
        :required="required"
        :optional-label="optionalLabel"
        :helper-text="helperText"
        :error="error"
        :error-text="errorText"
        :skeleton="skeleton"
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
            <div class="fw-time-picker-control">
                <div
                    class="fw-time-picker-field fw-field-control"
                    :class="{
                        'fw-field-control-disabled': disabled,
                        'fw-field-control-active': open,
                        'fw-field-control-square': open && placement === 'above',
                    }"
                    @click="onFieldClick"
                >
                    <input
                        :id="controlId"
                        ref="control"
                        class="fw-time-picker-input fw-field-control-input"
                        type="text"
                        role="combobox"
                        inputmode="numeric"
                        autocomplete="off"
                        spellcheck="false"
                        maxlength="5"
                        aria-haspopup="dialog"
                        :aria-expanded="open ? 'true' : 'false'"
                        :aria-controls="open ? panelId : undefined"
                        :aria-label="label ? undefined : ariaLabel"
                        :aria-describedby="describedBy"
                        :aria-required="required ? 'true' : undefined"
                        :aria-invalid="error ? 'true' : undefined"
                        :placeholder="placeholder || undefined"
                        :disabled="disabled"
                        :value="text"
                        @input="onInput"
                        @blur="commit"
                        @keydown="onKeydown"
                    >
                    <button
                        v-if="!hideButton"
                        class="fw-time-picker-button fw-field-control-button"
                        type="button"
                        aria-haspopup="dialog"
                        :aria-label="openLabel"
                        :aria-expanded="open ? 'true' : 'false'"
                        :aria-controls="open ? panelId : undefined"
                        :disabled="disabled"
                        @click="toggle"
                    >
                        <FwIcon
                            name="clock"
                            size="sm"
                        />
                    </button>
                </div>
                <FwTimePickerPanel
                    v-if="open"
                    ref="panel"
                    :id-prefix="controlId"
                    :hours="time?.hours ?? null"
                    :minutes="time?.minutes ?? null"
                    :step="minuteStep"
                    :hours-label="hoursLabel"
                    :minutes-label="minutesLabel"
                    :placement="placement"
                    :labelledby="label ? `${controlId}-label` : undefined"
                    :aria-label="label ? undefined : ariaLabel"
                    @hour="setHour"
                    @minute="setMinute"
                    @close="close(true)"
                />
            </div>
        </template>
    </FwField>
</template>

<script lang="ts" setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from 'vue'
import FwField from '../FwField/FwField.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import FwTimePickerPanel from './FwTimePickerPanel.vue'
import { formatTime, parseTime } from './parseTime'
import { isDev } from '../../utils/env'

import type { FwDropdownListPlacement } from '../FwDropdownList/FwDropdownList.types'
import type { FwTimePickerProps } from './FwTimePicker.types'

const props = withDefaults(defineProps<FwTimePickerProps>(), {
    ariaLabel: undefined,
    disabled: false,
    error: false,
    errorText: '',
    helperText: '',
    hideButton: false,
    id: undefined,
    label: '',
    optionalLabel: '',
    placeholder: '',
    required: false,
    size: 'md',
    skeleton: false,
    step: 5,
    surface: 'page',
})

const emit = defineEmits<{
    /** The user set a new time, typed or picked, or cleared it: `"HH:mm"` or `null`. Not emitted when the owner sets `v-model`. */
    change: [value: string | null]
    /** The text typed is not a time. The field goes back to the last valid time; show your own error if you need one. */
    invalid: [text: string]
}>()

/** The time as a 24-hour `"HH:mm"` string; `null` while empty. */
const model = defineModel<string | null>({ default: null })
/** Open or closed. Bind it to show the panel open in docs and mockups. */
const open = defineModel<boolean>('open', { default: false })

const steps = [1, 5, 10, 15, 20, 30]
const generatedId = `fw-time-picker-${useId()}`
const controlId = computed(() => props.id ?? generatedId)
const panelId = computed(() => `${controlId.value}-panel`)
const minuteStep = computed(() => (steps.includes(props.step) ? props.step : 5))

const root = useTemplateRef<InstanceType<typeof FwField>>('root')
const control = useTemplateRef<HTMLInputElement>('control')
const panel = useTemplateRef<InstanceType<typeof FwTimePickerPanel>>('panel')
const placement = ref<FwDropdownListPlacement>('below')

const time = computed(() => (model.value ? parseTime(model.value) : null))
const formatted = computed(() => (time.value ? formatTime(time.value) : ''))
const text = ref(formatted.value)
const editing = ref(false)

watch(formatted, (value) => {
    if (!editing.value) text.value = value
})

function update(value: string | null) {
    if (model.value === value) return
    model.value = value
    emit('change', value)
}

function commit() {
    if (!editing.value) return
    editing.value = false
    const typed = text.value.trim()
    if (!typed) {
        text.value = ''
        update(null)
        return
    }
    const parsed = parseTime(typed)
    if (!parsed) {
        text.value = formatted.value
        emit('invalid', typed)
        return
    }
    text.value = formatTime(parsed)
    update(text.value)
}

function onInput(event: Event) {
    const element = event.target as HTMLInputElement
    const clean = element.value.replace(/[^\d:.]/g, '').slice(0, 5)
    if (clean !== element.value) element.value = clean
    text.value = clean
    editing.value = true
}

function setTime(hours: number, minutes: number) {
    editing.value = false
    text.value = formatTime({ hours, minutes })
    update(text.value)
}

function setHour(hours: number) {
    setTime(hours, time.value?.minutes ?? 0)
}

function setMinute(minutes: number) {
    setTime(time.value?.hours ?? 0, minutes)
    close(true)
}

function focusControl() {
    control.value?.focus()
}

function openPanel(focusHours: boolean) {
    if (props.disabled) return
    open.value = true
    if (focusHours) void nextTick(() => panel.value?.focusHours())
}

function close(returnFocus = false) {
    open.value = false
    if (returnFocus) focusControl()
}

function toggle() {
    if (open.value) close()
    else openPanel(true)
}

// Without the button a click in the field opens the panel, and focus stays in the field.
function onFieldClick(event: MouseEvent) {
    if (props.disabled || (event.target as Element).closest('.fw-time-picker-button')) return
    if (!(event.target as Element).closest('.fw-time-picker-input')) focusControl()
    if (props.hideButton && !open.value) openPanel(false)
}

function onKeydown(event: KeyboardEvent) {
    if (props.disabled) return
    if (event.key === 'Enter') {
        commit()
        if (open.value) close()
    }
    else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        commit()
        if (open.value) panel.value?.focusHours()
        else openPanel(true)
    }
    else if (event.key === 'Escape' && open.value) {
        event.stopPropagation()
        close()
    }
}

watch(open, (isOpen) => {
    if (isOpen) {
        void nextTick(place)
        document.addEventListener('pointerdown', onOutside, true)
    }
    else document.removeEventListener('pointerdown', onOutside, true)
}, { immediate: true })

watch(() => props.disabled, (disabled) => {
    if (disabled) close()
})

function rootElement(): HTMLElement | undefined {
    return root.value?.$el as HTMLElement | undefined
}

function onOutside(event: PointerEvent) {
    if (!rootElement()?.contains(event.target as Node)) close()
}

function onFocusout(event: FocusEvent) {
    const next = event.relatedTarget as Node | null
    if (open.value && !(next && rootElement()?.contains(next))) close()
}

// Opens upward when there is no room below and more above.
function place() {
    const field = rootElement()?.querySelector('.fw-time-picker-field')
    const element = rootElement()?.querySelector('.fw-time-picker-panel')
    if (!field || !element) return
    const rect = field.getBoundingClientRect()
    const below = window.innerHeight - rect.bottom
    placement.value = below < element.scrollHeight && rect.top > below ? 'above' : 'below'
}

onMounted(() => {
    if (props.skeleton) return
    if (isDev() && !props.label && !props.ariaLabel) {
        console.warn('[FwTimePicker] A time picker without a label needs an aria-label.')
    }
    if (isDev() && !steps.includes(props.step)) {
        console.warn(`[FwTimePicker] step ${props.step} is not 1, 5, 10, 15, 20 or 30; the panel lists every 5 minutes.`)
    }
})

onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onOutside, true)
})

defineExpose({ focus: focusControl })
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-time-picker-control {
    position: relative;
}

.fw-time-picker-input {
    font-variant-numeric: tabular-nums;
}
</style>
