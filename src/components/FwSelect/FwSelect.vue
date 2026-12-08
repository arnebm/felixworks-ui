<template>
    <FwField
        ref="root"
        class="fw-select"
        :class="{
            'fw-field-control-lg': size === 'lg',
            'fw-field-control-card': surface === 'card',
            'fw-field-control-invalid': error,
            'fw-select-open': open,
            'fw-select-disabled': disabled,
            'fw-select-fit': fitOptions && !searchable,
        }"
        :control-id="controlId"
        :label="label"
        :label-for="searchable"
        :required="required"
        :optional-label="optionalLabel"
        :helper-text="helperText"
        :error="error"
        :error-text="errorText"
        :skeleton="skeleton"
        @label-click="focusControl"
        @focusout="onFocusout"
    >
        <template #skeleton>
            <FwSkeleton
                class="fw-select-skeleton fw-field-control-skeleton"
                shape="rect"
                :height="size === 'lg' ? 'var(--size-control-lg)' : 'var(--size-control-md)'"
            />
        </template>
        <template #default="{ describedBy }">
            <div class="fw-select-control">
                <div
                    class="fw-select-field fw-field-control"
                    :class="{
                        'fw-field-control-disabled': disabled,
                        'fw-field-control-active': open,
                        'fw-field-control-square': open && placement === 'above',
                    }"
                    @mousedown="onFieldMousedown"
                    @click="onFieldClick"
                >
                    <input
                        v-if="searchable"
                        :id="controlId"
                        ref="control"
                        class="fw-select-input fw-field-control-input"
                        type="text"
                        role="combobox"
                        autocomplete="off"
                        aria-autocomplete="list"
                        aria-haspopup="listbox"
                        v-bind="comboboxAttrs"
                        :aria-describedby="describedBy"
                        :placeholder="placeholder"
                        :disabled="disabled"
                        :value="inputValue"
                        @input="onInput"
                        @keydown="onKeydown"
                    >
                    <button
                        v-else
                        :id="controlId"
                        ref="control"
                        class="fw-select-button fw-field-control-input"
                        type="button"
                        role="combobox"
                        aria-haspopup="listbox"
                        v-bind="comboboxAttrs"
                        :aria-describedby="describedBy"
                        :disabled="disabled"
                        @click="toggle"
                        @keydown="onKeydown"
                    >
                        <span
                            class="fw-select-value"
                            :class="{ 'fw-select-placeholder': !chosen }"
                        >{{ chosen ? chosen.label : placeholder }}</span>
                        <span
                            v-if="fitOptions"
                            class="fw-select-sizer"
                            aria-hidden="true"
                        >
                            <span
                                v-for="option in options"
                                :key="option.value"
                            >{{ option.label }}</span>
                            <span v-if="placeholder">{{ placeholder }}</span>
                        </span>
                    </button>
                    <button
                        v-if="showClear"
                        class="fw-select-clear fw-field-control-button"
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
                        class="fw-select-spinner"
                        aria-hidden="true"
                    ></span>
                    <FwIcon
                        v-else
                        class="fw-select-caret fw-field-control-icon"
                        name="caret-down"
                        weight="fill"
                        size="sm"
                    />
                </div>
                <FwDropdownList
                    v-show="open"
                    ref="dropdown"
                    class="fw-select-list"
                    single
                    :list-id="listId"
                    :id-prefix="controlId"
                    :options="visible"
                    :model-value="model === null ? [] : [model]"
                    :active-index="active"
                    :placement="placement"
                    :aria-labelledby="label ? labelId : undefined"
                    :aria-label="label ? undefined : ariaLabel"
                    :no-results-label="noResultsLabel"
                    :loading="loading"
                    :loading-label="loadingLabel"
                    @choose="chooseValue"
                    @hover="active = $event"
                />
            </div>
        </template>
    </FwField>
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, ref, useId, useTemplateRef, watch } from 'vue'
import FwDropdownList from '../FwDropdownList/FwDropdownList.vue'
import FwField from '../FwField/FwField.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'
import { enabledFrom as enabledIn, filterBySearch, isTypeaheadKey, useTypeahead } from '../../utils/listbox'
import { usePopup } from '../../utils/popup'

import type { FwSelectOption, FwSelectProps, FwSelectValue } from './FwSelect.types'

const props = withDefaults(defineProps<FwSelectProps>(), {
    ariaLabel: undefined,
    clearable: false,
    clearLabel: '',
    disabled: false,
    error: false,
    errorText: '',
    filter: true,
    fitOptions: false,
    helperText: '',
    id: undefined,
    label: '',
    loading: false,
    loadingLabel: '',
    noResultsLabel: '',
    optionalLabel: '',
    placeholder: '',
    required: false,
    searchable: false,
    size: 'md',
    skeleton: false,
    surface: 'page',
})

const emit = defineEmits<{
    /** The user chose an option or cleared the field: the new value. Not emitted when the owner sets `v-model`. */
    change: [value: FwSelectValue | null]
    /** Searchable: the text typed, for options fetched from the server (set `filter` off). */
    search: [query: string]
}>()

/** The chosen `value`; `null` while nothing is chosen. */
const model = defineModel<FwSelectValue | null>({ default: null })
/** Open or closed. Bind it to show the list open in docs and mockups. */
const open = defineModel<boolean>('open', { default: false })

const generatedId = `fw-select-${useId()}`
const controlId = computed(() => props.id ?? generatedId)
const labelId = computed(() => `${controlId.value}-label`)
const listId = computed(() => `${controlId.value}-list`)

const root = useTemplateRef<InstanceType<typeof FwField>>('root')
const control = useTemplateRef<HTMLButtonElement | HTMLInputElement>('control')
const dropdown = useTemplateRef<InstanceType<typeof FwDropdownList>>('dropdown')

const active = ref(-1)
const query = ref('')
const typed = ref(false)

const chosen = computed(() => props.options.find(option => option.value === model.value))
const showClear = computed(() => props.clearable && model.value !== null && !props.disabled)

/** The options in the list: all of them, or the ones that match what was typed. */
const visible = computed<FwSelectOption[]>(() => {
    if (!props.searchable || !props.filter || !typed.value) return props.options
    return filterBySearch(props.options, query.value)
})

/** Searchable: the input shows what is typed, else the chosen label. */
const inputValue = computed(() => (typed.value ? query.value : chosen.value?.label ?? ''))

const comboboxAttrs = computed(() => ({
    'aria-expanded': open.value ? 'true' as const : 'false' as const,
    'aria-controls': listId.value,
    'aria-activedescendant': open.value && active.value >= 0 ? `${controlId.value}-opt-${active.value}` : undefined,
    'aria-labelledby': props.label ? labelId.value : undefined,
    'aria-label': props.label ? undefined : props.ariaLabel,
    'aria-required': props.required ? 'true' as const : undefined,
    'aria-invalid': props.error ? 'true' as const : undefined,
}))

// Moving over the rows: the next enabled one in a direction, stopping at the ends.
function enabledFrom(start: number, step: 1 | -1): number {
    return enabledIn(visible.value, start, step)
}

const firstEnabled = () => enabledFrom(0, 1)
const lastEnabled = () => enabledFrom(visible.value.length - 1, -1)

function move(to: number, step: 1 | -1) {
    const index = enabledFrom(Math.min(Math.max(to, 0), visible.value.length - 1), step)
    if (index >= 0) active.value = index
}

function openList(at?: 'first' | 'last') {
    if (props.disabled || open.value) return
    open.value = true
    const current = visible.value.findIndex(option => option.value === model.value)
    active.value = at === 'last' ? lastEnabled() : at === 'first' || current < 0 ? firstEnabled() : current
}

function close() {
    open.value = false
}

function toggle() {
    if (open.value) close()
    else openList()
}

function focusControl() {
    control.value?.focus()
}

function chooseValue(value: FwSelectValue) {
    const option = props.options.find(item => item.value === value)
    if (!option || option.disabled) return
    if (model.value !== value) {
        model.value = value
        emit('change', value)
    }
    close()
    focusControl()
}

function clear() {
    model.value = null
    emit('change', null)
    focusControl()
}

// A press on the field around the control keeps focus in the control: otherwise the focus loss closes an open list
// and the click that follows opens it again.
function onFieldMousedown(event: MouseEvent) {
    if (props.disabled) return
    if (!(event.target as Element).closest('.fw-select-button, .fw-select-input, .fw-select-clear')) event.preventDefault()
}

// A click on the field around the control (the caret, the padding) acts like a click on the control.
function onFieldClick(event: MouseEvent) {
    if (props.disabled) return
    const target = event.target as Element
    if (target.closest('.fw-select-clear')) return
    if (props.searchable && target.closest('.fw-select-input')) openList()
    else if (!target.closest('.fw-select-button')) {
        focusControl()
        toggle()
    }
}

function onInput(event: Event) {
    query.value = (event.target as HTMLInputElement).value
    typed.value = true
    emit('search', query.value)
    if (!open.value) open.value = true
    void nextTick(() => {
        active.value = firstEnabled()
    })
}

// Typing on the plain field: jump to the first option that starts with the letters typed in quick succession.
const findTypeahead = useTypeahead()

function onTypeahead(key: string) {
    const match = findTypeahead(key, visible.value, active.value)
    if (match === undefined) return
    if (!open.value) openList()
    active.value = match
}

function onKeydown(event: KeyboardEvent) {
    if (props.disabled) return
    const { key } = event
    if (!props.searchable && isTypeaheadKey(event)) {
        onTypeahead(key)
        return
    }
    if (!open.value) {
        const opens: Record<string, 'first' | 'last' | undefined> = { ArrowDown: undefined, ArrowUp: undefined, Enter: undefined }
        if (!props.searchable) Object.assign(opens, { ' ': undefined, Home: 'first', End: 'last' })
        if (!(key in opens)) return
        event.preventDefault()
        openList(opens[key])
        return
    }
    if (key === 'ArrowDown') move(active.value + 1, 1)
    else if (key === 'ArrowUp') move(active.value - 1, -1)
    else if (key === 'PageDown') move(active.value + 10, 1)
    else if (key === 'PageUp') move(active.value - 10, -1)
    else if (key === 'Home' && !props.searchable) active.value = firstEnabled()
    else if (key === 'End' && !props.searchable) active.value = lastEnabled()
    else if (key === 'Enter' || (key === ' ' && !props.searchable)) {
        const option = visible.value[active.value]
        if (option) chooseValue(option.value)
        else close()
    }
    else if (key === 'Escape') close()
    else if (key === 'Tab') {
        close()
        return
    }
    else return
    event.preventDefault()
    if (key === 'Escape') event.stopPropagation()
}

watch(open, (isOpen) => {
    if (isOpen) {
        // Opened by the owner (v-model:open): on the chosen option, else the first.
        if (active.value < 0) {
            const current = visible.value.findIndex(option => option.value === model.value)
            active.value = current < 0 ? firstEnabled() : current
        }
    }
    else {
        typed.value = false
        query.value = ''
        active.value = -1
    }
})

function rootElement(): HTMLElement | undefined {
    return root.value?.$el as HTMLElement | undefined
}

// Fixed under the field (above when there is no room below and more above); a press or focus outside closes it.
const { onFocusout, placement } = usePopup(open, {
    anchor: () => rootElement()?.querySelector('.fw-select-field'),
    popup: () => dropdown.value?.$el as HTMLElement | undefined,
    root: rootElement,
})

onMounted(() => {
    if (isDev() && !props.label && !props.ariaLabel && !props.skeleton) {
        console.warn('[FwSelect] A select without a label needs an aria-label.')
    }
    if (isDev() && props.clearable && !props.clearLabel) {
        console.warn('[FwSelect] A clearable select needs a clear-label for its clear button.')
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-select-control {
    position: relative;
}

.fw-select-field {
    cursor: pointer;

    .fw-select-disabled & {
        cursor: not-allowed;
    }
}

.fw-select-value {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

// fitOptions: every option sits invisibly in the same grid cell as the value, so the field is as wide as the longest one.
.fw-select-fit .fw-select-button {
    display: grid;
    min-width: max-content;

    > .fw-select-value,
    > .fw-select-sizer {
        grid-area: 1 / 1;
    }
}

.fw-select-sizer {
    display: grid;
    height: 0;
    overflow: hidden;
    white-space: nowrap;
    visibility: hidden;

    > * {
        grid-area: 1 / 1;
    }
}

.fw-select-placeholder {
    color: var(--color-text-muted);
}

.fw-select-caret {
    .fw-select-open & {
        transform: rotate(180deg);
    }
}

.fw-select-spinner {
    flex: none;
    box-sizing: border-box;
    width: var(--size-icon-sm);
    height: var(--size-icon-sm);
    color: var(--color-icon-default);
    border: var(--border-width-2) solid currentcolor;
    border-top-color: transparent;
    border-radius: var(--radius-circle);

    // Without motion the spinner stands still: the list still says it is loading.
    @include motion {
        animation: fw-select-spin calc(var(--motion-duration-slow) * 1.5) linear infinite;
    }
}

// The list hangs under the field (or over it), in its fill. It is at least as wide as the field and grows to its
// widest option, so options never scroll sideways; past the screen width they wrap.
.fw-select-list {
    --fw-dropdown-list-bg: var(--fw-field-control-fill, var(--color-bg-field));

    position: absolute;
    z-index: 10;
    inset-inline-start: 0;
    top: 100%;
    width: max-content;

    // Once placed, the list is `position: fixed`, so 100% would be the screen: usePopup sets the field's width.
    min-width: var(--fw-popup-anchor-width, 100%);
    max-width: calc(100vw - 2 * var(--space-4));

    .fw-dropdown-list-body {
        overflow-x: hidden;
    }

    &.fw-dropdown-list-above {
        top: auto;
        bottom: 100%;
    }
}

@include motion {
    .fw-select-caret {
        transition: transform var(--motion-duration-fast) var(--motion-easing-standard);
    }
}

@keyframes fw-select-spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
