<template>
    <FwField
        ref="root"
        class="fw-select"
        :class="[
            `fw-select-${size}`,
            {
                'fw-select-card': surface === 'card',
                'fw-select-open': open,
                'fw-select-above': open && placement === 'above',
                'fw-select-error': error,
                'fw-select-disabled': disabled,
            },
        ]"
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
                class="fw-select-skeleton"
                shape="rect"
                :height="size === 'lg' ? 'var(--size-control-lg)' : 'var(--size-control-md)'"
            />
        </template>
        <template #default="{ describedBy }">
            <div class="fw-select-control">
                <div
                    class="fw-select-field"
                    @click="onFieldClick"
                >
                    <input
                        v-if="searchable"
                        :id="controlId"
                        ref="control"
                        class="fw-select-input"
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
                        class="fw-select-button"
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
                    </button>
                    <button
                        v-if="showClear"
                        class="fw-select-clear"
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
                        class="fw-select-caret"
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
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from 'vue'
import FwDropdownList from '../FwDropdownList/FwDropdownList.vue'
import FwField from '../FwField/FwField.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'

import type { FwDropdownListPlacement } from '../FwDropdownList/FwDropdownList.types'
import type { FwSelectOption, FwSelectProps, FwSelectValue } from './FwSelect.types'

const props = withDefaults(defineProps<FwSelectProps>(), {
    ariaLabel: undefined,
    clearable: false,
    clearLabel: '',
    disabled: false,
    error: false,
    errorText: '',
    filter: true,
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
const placement = ref<FwDropdownListPlacement>('below')

const chosen = computed(() => props.options.find(option => option.value === model.value))
const showClear = computed(() => props.clearable && model.value !== null && !props.disabled)

// Case and accents don't count: "cafe" finds "Café".
function normalize(text: string): string {
    return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase()
}

/** The options in the list: all of them, or the ones that match what was typed. */
const visible = computed<FwSelectOption[]>(() => {
    const words = normalize(query.value.trim())
    if (!props.searchable || !props.filter || !typed.value || !words) return props.options
    return props.options.filter(option => normalize(option.label).includes(words))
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
    for (let index = start; index >= 0 && index < visible.value.length; index += step) {
        if (!visible.value[index].disabled) return index
    }
    return -1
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
let typeahead = ''
let typeaheadTimer: ReturnType<typeof setTimeout> | undefined

function onTypeahead(key: string) {
    clearTimeout(typeaheadTimer)
    typeaheadTimer = setTimeout(() => {
        typeahead = ''
    }, 500)
    const repeated = typeahead.length > 0 && [...typeahead].every(letter => letter === key)
    typeahead += key
    const words = normalize(repeated ? key : typeahead)
    const start = repeated ? active.value + 1 : 0
    const order = [...visible.value.keys()].map(offset => (start + offset) % visible.value.length)
    const match = order.find(index => !visible.value[index].disabled && normalize(visible.value[index].label).startsWith(words))
    if (match === undefined) return
    if (!open.value) openList()
    active.value = match
}

function onKeydown(event: KeyboardEvent) {
    if (props.disabled) return
    const { key } = event
    const letter = key.length === 1 && key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey
    if (!props.searchable && letter) {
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
        void nextTick(place)
        document.addEventListener('pointerdown', onOutside, true)
    }
    else {
        typed.value = false
        query.value = ''
        active.value = -1
        document.removeEventListener('pointerdown', onOutside, true)
    }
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
    const field = rootElement()?.querySelector('.fw-select-field')
    const list = dropdown.value?.$el as HTMLElement | undefined
    if (!field || !list) return
    const rect = field.getBoundingClientRect()
    const height = Math.min(list.scrollHeight, Number.parseFloat(getComputedStyle(list).maxHeight) || list.scrollHeight)
    const below = window.innerHeight - rect.bottom
    placement.value = below < height && rect.top > below ? 'above' : 'below'
}

onMounted(() => {
    if (isDev() && !props.label && !props.ariaLabel && !props.skeleton) {
        console.warn('[FwSelect] A select without a label needs an aria-label.')
    }
    if (isDev() && props.clearable && !props.clearLabel) {
        console.warn('[FwSelect] A clearable select needs a clear-label for its clear button.')
    }
})

onBeforeUnmount(() => {
    clearTimeout(typeaheadTimer)
    document.removeEventListener('pointerdown', onOutside, true)
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-select {
    --fw-select-fill: var(--color-bg-field);
    --fw-select-line: var(--color-border-field);
    --fw-select-line-active: var(--color-border-field-focus);
    --fw-select-height: var(--size-control-md);

    &.fw-select-lg {
        --fw-select-height: var(--size-control-lg);
    }

    &.fw-select-card {
        --fw-select-fill: var(--color-bg-field-on-card);
    }

    &.fw-select-error {
        --fw-select-line: var(--color-border-danger-strong);
        --fw-select-line-active: var(--color-border-danger-strong);
    }

}

// Disabled: only the field fades. The label and the helper stay readable, so you can still tell what it is.
.fw-select-disabled .fw-select-field {
    opacity: var(--opacity-disabled);
}

.fw-select-control {
    position: relative;
}

// The field: a fill, a 1px line and the 2px line that grows in on hover and stays on focus and open.
.fw-select-field {
    position: relative;
    display: flex;
    gap: var(--space-2);
    align-items: center;
    box-sizing: border-box;
    min-height: var(--fw-select-height);
    padding-inline-end: var(--space-3);
    cursor: pointer;
    background: var(--fw-select-fill);
    border-radius: var(--radius-md) var(--radius-md) 0 0;
    box-shadow: inset 0 calc(var(--border-width-1) * -1) 0 var(--fw-select-line);

    .fw-select-error & {
        box-shadow: inset 0 calc(var(--border-width-2) * -1) 0 var(--fw-select-line);
    }

    // The list sits on top: the field squares off where they meet.
    .fw-select-above & {
        border-radius: 0;
    }

    &::after {
        position: absolute;
        inset: auto 0 0;
        height: var(--border-width-2);
        pointer-events: none;
        content: '';
        background: var(--fw-select-line-active);
        transform: scaleX(0);
        transform-origin: left center;
    }

    .fw-select:not(.fw-select-disabled) &:hover {
        background: var(--color-bg-field-hover);
    }

    .fw-select:not(.fw-select-disabled) &:hover::after,
    &:focus-within::after,
    .fw-select-open &::after {
        transform: scaleX(1);
    }

    .fw-select-disabled & {
        cursor: not-allowed;
    }
}

// The control fills the field; the field draws the look.
.fw-select-button,
.fw-select-input {
    display: flex;
    flex: 1;
    align-items: center;
    align-self: stretch;
    min-width: 0;
    margin: 0;
    padding: 0 0 0 var(--space-3);
    font: var(--type-body-md);
    color: var(--color-text-default);
    text-align: start;
    cursor: inherit;
    background: none;
    border: 0;
    border-radius: var(--radius-md) 0 0;
    outline: 0;
}

.fw-select-input {
    cursor: text;

    &::placeholder {
        color: var(--color-text-muted);
        opacity: 1;
    }

    .fw-select-disabled & {
        cursor: not-allowed;
    }
}

.fw-select-value {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.fw-select-placeholder {
    color: var(--color-text-muted);
}

.fw-select-caret {
    flex: none;
    color: var(--color-icon-default);

    .fw-select-open & {
        transform: rotate(180deg);
    }
}

.fw-select-clear {
    display: grid;
    flex: none;
    place-items: center;
    width: var(--size-icon-md);
    height: var(--size-icon-md);
    padding: 0;
    color: var(--color-icon-muted);
    cursor: pointer;
    background: none;
    border: 0;
    border-radius: var(--radius-sm);

    @include focus-ring($offset: 0);

    &:hover {
        color: var(--color-icon-default);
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

// The list hangs under the field (or over it), as wide as the field and in its fill.
.fw-select-list {
    --fw-dropdown-list-bg: var(--fw-select-fill);

    position: absolute;
    z-index: 10;
    inset-inline: 0;
    top: 100%;

    &.fw-dropdown-list-above {
        top: auto;
        bottom: 100%;
    }
}

.fw-select-skeleton {
    border-end-start-radius: 0;
    border-end-end-radius: 0;
}

@include motion {
    .fw-select-field {
        transition: background-color var(--motion-duration-fast) var(--motion-easing-standard);

        &::after {
            transition: transform var(--motion-duration-md) var(--motion-easing-exit);
        }

        .fw-select:not(.fw-select-disabled) &:hover::after,
        &:focus-within::after,
        .fw-select-open &::after {
            transition-timing-function: var(--motion-easing-enter);
        }
    }

    .fw-select-caret {
        transition: transform var(--motion-duration-fast) var(--motion-easing-standard);
    }
}

// High contrast drops the fills and the lines: a real border all round, Highlight on hover, an outline on focus.
@media (forced-colors: active) {
    .fw-select-field {
        border: var(--border-width-1) solid CanvasText;
        border-radius: var(--radius-md);

        &::after {
            display: none;
        }

        .fw-select:not(.fw-select-disabled) &:hover {
            border-color: Highlight;
        }

        &:focus-within,
        .fw-select-open & {
            outline: var(--border-width-2) solid Highlight;
            outline-offset: var(--border-width-1);
        }

        .fw-select-disabled & {
            border-color: GrayText;
        }
    }
}

@keyframes fw-select-spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
