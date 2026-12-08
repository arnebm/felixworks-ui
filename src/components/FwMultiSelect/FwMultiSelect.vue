<template>
    <FwField
        ref="root"
        class="fw-multi-select"
        :class="{
            'fw-field-control-lg': size === 'lg',
            'fw-field-control-card': surface === 'card',
            'fw-field-control-invalid': error,
            'fw-multi-select-open': open,
            'fw-multi-select-disabled': disabled,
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
        @label-click="focusControl"
        @focusout="onFocusout"
    >
        <template #skeleton>
            <FwSkeleton
                class="fw-multi-select-skeleton fw-field-control-skeleton"
                shape="rect"
                :height="size === 'lg' ? 'var(--size-control-lg)' : 'var(--size-control-md)'"
            />
        </template>
        <template #default="{ describedBy }">
            <div class="fw-multi-select-control">
                <div
                    ref="field"
                    class="fw-multi-select-field fw-field-control"
                    :class="{
                        'fw-field-control-disabled': disabled,
                        'fw-field-control-active': open,
                        'fw-field-control-square': open && placement === 'above',
                        'fw-multi-select-has-chips': showChips,
                    }"
                    @click="onFieldClick"
                >
                    <button
                        :id="controlId"
                        ref="control"
                        class="fw-multi-select-button fw-field-control-input"
                        type="button"
                        role="combobox"
                        aria-haspopup="dialog"
                        :aria-expanded="open ? 'true' : 'false'"
                        :aria-controls="popupId"
                        :aria-labelledby="label ? labelId : undefined"
                        :aria-label="label ? undefined : ariaLabel"
                        :aria-required="required ? 'true' : undefined"
                        :aria-invalid="error ? 'true' : undefined"
                        :aria-describedby="describedBy"
                        :disabled="disabled"
                        @click="toggle"
                        @keydown="onFieldKeydown"
                    >
                        <span
                            v-if="showChips"
                            class="visually-hidden"
                        >{{ summary }}</span>
                        <span
                            v-else
                            ref="value"
                            class="fw-multi-select-value"
                            :class="{ 'fw-multi-select-placeholder': !model.length }"
                        >{{ model.length ? summary : placeholder }}</span>
                    </button>
                    <span
                        v-if="!showChips"
                        ref="measure"
                        class="fw-multi-select-measure"
                        aria-hidden="true"
                    >{{ joined }}</span>
                    <ul
                        v-if="showChips"
                        ref="chipList"
                        class="fw-multi-select-chips"
                    >
                        <li
                            v-for="(value, index) in shownValues"
                            :key="value"
                            class="fw-multi-select-chip"
                        >
                            <span class="fw-multi-select-chip-label">{{ labelOf(value) }}</span>
                            <button
                                v-if="!disabled"
                                class="fw-multi-select-chip-remove"
                                type="button"
                                :aria-label="removeLabel?.(labelOf(value))"
                                @click="removeChip(value, index)"
                            >
                                <FwIcon
                                    name="x"
                                    size="sm"
                                />
                            </button>
                        </li>
                        <li
                            v-if="hiddenCount"
                            class="fw-multi-select-chip fw-multi-select-chip-more"
                            aria-hidden="true"
                        >
                            +{{ hiddenCount }}
                        </li>
                    </ul>
                    <button
                        v-if="showClear"
                        class="fw-multi-select-clear fw-field-control-button"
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
                        class="fw-multi-select-spinner"
                        aria-hidden="true"
                    ></span>
                    <FwIcon
                        v-else
                        class="fw-multi-select-caret fw-field-control-icon"
                        name="caret-down"
                        weight="fill"
                        size="sm"
                    />
                </div>
                <div
                    v-show="open"
                    :id="popupId"
                    ref="popup"
                    class="fw-multi-select-popup"
                    :class="`fw-multi-select-popup-${placement}`"
                    role="dialog"
                    :aria-labelledby="label ? labelId : undefined"
                    :aria-label="label ? undefined : ariaLabel"
                    @keydown="onPopupKeydown"
                >
                    <FwDropdownList
                        ref="dropdown"
                        class="fw-multi-select-list"
                        :single="false"
                        :tabbable="!searchable"
                        :list-id="listId"
                        :id-prefix="controlId"
                        :options="visible"
                        :model-value="model"
                        :active-index="active"
                        :placement="placement"
                        :preview="preview"
                        :aria-labelledby="label ? labelId : undefined"
                        :aria-label="label ? undefined : ariaLabel"
                        :no-results-label="noResultsLabel"
                        :loading="loading"
                        :loading-label="loadingLabel"
                        @choose="toggleValue"
                        @hover="active = $event"
                    >
                        <template
                            v-if="searchable || showSelectAll"
                            #header
                        >
                            <div
                                v-if="searchable"
                                class="fw-multi-select-search"
                            >
                                <FwIcon
                                    class="fw-multi-select-search-icon"
                                    name="magnifying-glass"
                                    size="sm"
                                />
                                <input
                                    ref="search"
                                    class="fw-multi-select-search-input"
                                    type="text"
                                    role="combobox"
                                    autocomplete="off"
                                    aria-autocomplete="list"
                                    aria-expanded="true"
                                    :aria-controls="listId"
                                    :aria-activedescendant="activeId"
                                    :aria-label="searchLabel"
                                    :placeholder="searchLabel"
                                    :value="query"
                                    @input="onSearch"
                                >
                            </div>
                            <div
                                v-if="showSelectAll"
                                ref="all"
                                class="fw-multi-select-all"
                                @mouseenter="hoveringAll = true"
                                @mouseleave="hoveringAll = false"
                            >
                                <FwCheckbox
                                    :model-value="allChosen"
                                    :indeterminate="someChosen && !allChosen"
                                    :label="selectAllLabel"
                                    :preview="hoveringAll"
                                    @change="toggleAll"
                                />
                            </div>
                        </template>
                    </FwDropdownList>
                </div>
                <span
                    class="visually-hidden"
                    aria-live="polite"
                >{{ announcement }}</span>
            </div>
        </template>
    </FwField>
</template>

<script lang="ts" setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, useId, useTemplateRef, watch } from 'vue'
import FwCheckbox from '../FwCheckbox/FwCheckbox.vue'
import FwDropdownList from '../FwDropdownList/FwDropdownList.vue'
import FwField from '../FwField/FwField.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'
import { enabledFrom, filterBySearch, isTypeaheadKey, useTypeahead } from '../../utils/listbox'
import { usePopup } from '../../utils/popup'

import type { FwMultiSelectOption, FwMultiSelectProps, FwMultiSelectValue } from './FwMultiSelect.types'

const props = withDefaults(defineProps<FwMultiSelectProps>(), {
    allLabel: '',
    ariaLabel: undefined,
    chips: false,
    clearable: false,
    clearLabel: '',
    countLabel: undefined,
    disabled: false,
    error: false,
    errorText: '',
    filter: true,
    helperText: '',
    id: undefined,
    label: '',
    loading: false,
    loadingLabel: '',
    maxChips: 3,
    noResultsLabel: '',
    optionalLabel: '',
    placeholder: '',
    removeLabel: undefined,
    required: false,
    searchable: false,
    searchLabel: '',
    selectAllLabel: '',
    size: 'md',
    skeleton: false,
    surface: 'page',
})

const emit = defineEmits<{
    /** The user changed the choice (an option, select all, a chip, clear): the new values. Not emitted when the owner sets `v-model`. */
    change: [value: FwMultiSelectValue[]]
    /** Searchable: the text typed, for options fetched from the server (set `filter` off). */
    search: [query: string]
}>()

/** The chosen `value`s, in the order they were chosen. `[]` while nothing is chosen. */
const model = defineModel<FwMultiSelectValue[]>({ default: () => [] })
/** Open or closed. Bind it to show the list open in docs and mockups. */
const open = defineModel<boolean>('open', { default: false })

const generatedId = `fw-multi-select-${useId()}`
const controlId = computed(() => props.id ?? generatedId)
const labelId = computed(() => `${controlId.value}-label`)
const listId = computed(() => `${controlId.value}-list`)
const popupId = computed(() => `${controlId.value}-popup`)

const root = useTemplateRef<InstanceType<typeof FwField>>('root')
const field = useTemplateRef<HTMLElement>('field')
const control = useTemplateRef<HTMLButtonElement>('control')
const valueText = useTemplateRef<HTMLElement>('value')
const measureText = useTemplateRef<HTMLElement>('measure')
const chipList = useTemplateRef<HTMLElement>('chipList')
const dropdown = useTemplateRef<InstanceType<typeof FwDropdownList>>('dropdown')
const popup = useTemplateRef<HTMLElement>('popup')
const searchInput = useTemplateRef<HTMLInputElement>('search')
const selectAll = useTemplateRef<HTMLElement>('all')

const active = ref(-1)
const query = ref('')
const hoveringAll = ref(false)
const announcement = ref('')
const fits = ref(true)
const shownCount = ref(props.maxChips)

const labels = reactive(new Map<FwMultiSelectValue, string>())

watch(() => props.options, (options) => {
    options.forEach(option => labels.set(option.value, option.label))
}, { immediate: true })

function labelOf(value: FwMultiSelectValue): string {
    return props.options.find(option => option.value === value)?.label ?? labels.get(value) ?? String(value)
}

const visible = computed<FwMultiSelectOption[]>(() => {
    if (!props.searchable || !props.filter) return props.options
    return filterBySearch(props.options, query.value)
})

const changeable = computed(() => visible.value.filter(option => !option.disabled).map(option => option.value))
const allChosen = computed(() => changeable.value.length > 0 && changeable.value.every(value => model.value.includes(value)))
const someChosen = computed(() => changeable.value.some(value => model.value.includes(value)))
const showSelectAll = computed(() => Boolean(props.selectAllLabel) && props.options.length >= 2 && changeable.value.length > 0)
const preview = computed(() => {
    if (!hoveringAll.value || props.loading) return undefined
    return allChosen.value ? 'deselect' as const : 'select' as const
})

const everyChosen = computed(() => {
    const enabled = props.options.filter(option => !option.disabled)
    return enabled.length > 0 && enabled.every(option => model.value.includes(option.value))
})
const joined = computed(() => model.value.map(labelOf).join(', '))
const summary = computed(() => {
    if (!model.value.length) return ''
    if (props.allLabel && everyChosen.value) return props.allLabel
    if (!fits.value && props.countLabel) return props.countLabel(model.value.length)
    return joined.value
})

const showChips = computed(() => props.chips && model.value.length > 0)
const shownValues = computed(() => model.value.slice(0, Math.min(shownCount.value, props.maxChips)))
const hiddenCount = computed(() => model.value.length - shownValues.value.length)
const showClear = computed(() => props.clearable && model.value.length > 0 && !props.disabled)

const activeId = computed(() => (active.value >= 0 && !props.loading ? `${controlId.value}-opt-${active.value}` : undefined))

function rootElement(): HTMLElement | undefined {
    return root.value?.$el as HTMLElement | undefined
}

const { onFocusout, placement } = usePopup(open, {
    anchor: () => field.value,
    popup: () => popup.value,
    root: rootElement,
})

const findTypeahead = useTypeahead()

function focusControl() {
    control.value?.focus()
}

function listbox(): HTMLElement | null | undefined {
    return rootElement()?.querySelector<HTMLElement>(`[id="${listId.value}"]`)
}

function firstStop(): HTMLElement | null | undefined {
    if (props.searchable) return searchInput.value
    if (showSelectAll.value) return selectAll.value?.querySelector('input')
    return listbox()
}

function focusPopup() {
    if (props.searchable) searchInput.value?.focus()
    else dropdown.value?.focus()
}

function openPopup() {
    if (props.disabled) return
    if (!open.value) open.value = true
    void nextTick(focusPopup)
}

function close() {
    open.value = false
}

function toggle() {
    if (open.value) {
        close()
        focusControl()
    }
    else {
        openPopup()
    }
}

function announce(count: number) {
    announcement.value = props.countLabel ? props.countLabel(count) : ''
}

function setModel(next: FwMultiSelectValue[]) {
    model.value = next
    emit('change', next)
    announce(next.length)
}

function toggleValue(value: FwMultiSelectValue) {
    const option = props.options.find(item => item.value === value)
    if (!option || option.disabled) return
    labels.set(value, option.label)
    setModel(model.value.includes(value) ? model.value.filter(item => item !== value) : [...model.value, value])
}

function toggleAll() {
    const scope = changeable.value
    setModel(allChosen.value
        ? model.value.filter(value => !scope.includes(value))
        : [...model.value, ...scope.filter(value => !model.value.includes(value))])
    hoveringAll.value = false
}

function clear() {
    setModel([])
    focusControl()
}

function removeChip(value: FwMultiSelectValue, index: number) {
    setModel(model.value.filter(item => item !== value))
    void nextTick(() => {
        const next = chipList.value?.querySelectorAll<HTMLElement>('.fw-multi-select-chip-remove')[index]
        if (next) next.focus()
        else focusControl()
    })
}

function onFieldClick(event: MouseEvent) {
    if (props.disabled) return
    const target = event.target as Element
    if (target.closest('.fw-multi-select-button, .fw-multi-select-clear, .fw-multi-select-chip-remove')) return
    toggle()
}

function onFieldKeydown(event: KeyboardEvent) {
    if (props.disabled) return
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault()
        openPopup()
    }
    else if (event.key === 'Escape' && open.value) {
        event.preventDefault()
        event.stopPropagation()
        close()
    }
}

function move(to: number, step: 1 | -1) {
    const index = enabledFrom(visible.value, Math.min(Math.max(to, 0), visible.value.length - 1), step)
    if (index >= 0) active.value = index
}

function onPopupKeydown(event: KeyboardEvent) {
    const { key } = event
    const target = event.target as HTMLElement
    if (key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        close()
        focusControl()
        return
    }
    if (key === 'Tab') {
        if (event.shiftKey && target === firstStop()) {
            event.preventDefault()
            close()
            focusControl()
        }
        return
    }
    const inSearch = target === searchInput.value
    const inList = target === listbox()
    if (!inSearch && !inList) return
    if (key === 'ArrowDown') move(active.value + 1, 1)
    else if (key === 'ArrowUp') move(active.value - 1, -1)
    else if (key === 'PageDown') move(active.value + 10, 1)
    else if (key === 'PageUp') move(active.value - 10, -1)
    else if (key === 'Home' && inList) active.value = enabledFrom(visible.value, 0, 1)
    else if (key === 'End' && inList) active.value = enabledFrom(visible.value, visible.value.length - 1, -1)
    else if (key === 'Enter' || (key === ' ' && inList)) {
        const option = visible.value[active.value]
        if (option) toggleValue(option.value)
    }
    else if (inList && isTypeaheadKey(event)) {
        const match = findTypeahead(key, visible.value, active.value)
        if (match !== undefined) active.value = match
    }
    else return
    event.preventDefault()
}

function onSearch(event: Event) {
    query.value = (event.target as HTMLInputElement).value
    emit('search', query.value)
    void nextTick(() => {
        active.value = enabledFrom(visible.value, 0, 1)
    })
}

function initialActive(): number {
    const chosen = visible.value.findIndex(option => !option.disabled && model.value.includes(option.value))
    return chosen >= 0 ? chosen : enabledFrom(visible.value, 0, 1)
}

watch(open, (isOpen) => {
    hoveringAll.value = false
    if (isOpen) {
        active.value = initialActive()
    }
    else {
        query.value = ''
        active.value = -1
    }
})

watch(visible, () => {
    if (open.value && active.value >= visible.value.length) active.value = enabledFrom(visible.value, 0, 1)
})

function measure() {
    const available = valueText.value?.clientWidth
    const needed = measureText.value?.scrollWidth
    fits.value = available === undefined || needed === undefined || needed <= available
}

function chipRows(): number {
    const chips = chipList.value ? [...chipList.value.children] as HTMLElement[] : []
    return new Set(chips.map(chip => chip.offsetTop)).size
}

async function fitChips() {
    let count = props.maxChips
    shownCount.value = count
    if (!showChips.value) return
    await nextTick()
    while (count > 1 && chipRows() > 2) {
        count -= 1
        shownCount.value = count
        await nextTick()
    }
}

watch(joined, measure, { flush: 'post' })
watch([() => model.value.length, () => props.maxChips, () => props.chips], () => void fitChips(), { flush: 'post' })

let observer: ResizeObserver | undefined
let width = 0

watch(field, (element, previous) => {
    if (previous) observer?.unobserve(previous)
    if (element) observer?.observe(element)
}, { flush: 'post' })

onMounted(() => {
    if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(([entry]) => {
            if (entry.contentRect.width === width) return
            width = entry.contentRect.width
            measure()
            void fitChips()
        })
        if (field.value) observer.observe(field.value)
    }
    measure()
    void fitChips()
    if (isDev() && !props.label && !props.ariaLabel && !props.skeleton) {
        console.warn('[FwMultiSelect] A multi-select without a label needs an aria-label.')
    }
    if (isDev() && props.clearable && !props.clearLabel) {
        console.warn('[FwMultiSelect] A clearable multi-select needs a clear-label for its clear button.')
    }
    if (isDev() && props.chips && !props.removeLabel) {
        console.warn('[FwMultiSelect] Chips need a remove-label for their remove buttons.')
    }
    if (isDev() && props.searchable && !props.searchLabel) {
        console.warn('[FwMultiSelect] A searchable multi-select needs a search-label for its search input.')
    }
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-multi-select-control {
    position: relative;
}

.fw-multi-select-field {
    cursor: pointer;

    .fw-multi-select-disabled & {
        cursor: not-allowed;
    }
}

.fw-multi-select-value {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.fw-multi-select-measure {
    position: absolute;
    width: 0;
    height: 0;
    overflow: hidden;
    white-space: nowrap;
    visibility: hidden;
}

.fw-multi-select-placeholder {
    color: var(--color-text-muted);
}

.fw-multi-select-has-chips {
    padding-block: var(--space-1);

    .fw-multi-select-button {
        position: absolute;
        inset: 0;
        padding: 0;
        border-radius: inherit;
    }
}

.fw-multi-select-chips {
    position: relative;
    z-index: 1;
    display: flex;
    flex: 1;
    flex-wrap: wrap;
    gap: var(--space-1);
    min-width: 0;
    margin: 0;
    padding: 0 0 0 var(--space-3);
    list-style: none;
}

.fw-multi-select-chip {
    display: inline-flex;
    gap: var(--space-1);
    align-items: center;
    min-width: 0;
    max-width: 100%;
    padding: var(--space-0-5) var(--space-2);
    font: var(--type-body-sm);
    color: var(--color-text-default);
    background: var(--color-bg-muted);
    border-radius: var(--radius-sm);
}

.fw-multi-select-chip-label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.fw-multi-select-chip-remove {
    display: grid;
    flex: none;
    place-items: center;
    width: var(--size-icon-md);
    height: var(--size-icon-md);
    margin-block: calc((var(--type-body-sm-line-height) - var(--size-icon-md)) / 2);
    margin-inline-end: calc(var(--space-1) * -1);
    padding: 0;
    color: var(--color-icon-default);
    cursor: pointer;
    background: none;
    border: 0;
    border-radius: var(--radius-sm);

    @include focus-ring($offset: 0);
}

.fw-multi-select-clear {
    position: relative;
    z-index: 1;
}

.fw-multi-select-caret {
    .fw-multi-select-open & {
        transform: rotate(180deg);
    }
}

.fw-multi-select-spinner {
    flex: none;
    box-sizing: border-box;
    width: var(--size-icon-sm);
    height: var(--size-icon-sm);
    color: var(--color-icon-default);
    border: var(--border-width-2) solid currentcolor;
    border-top-color: transparent;
    border-radius: var(--radius-circle);

    @include motion {
        animation: fw-multi-select-spin calc(var(--motion-duration-slow) * 1.5) linear infinite;
    }
}

.fw-multi-select-popup {
    position: absolute;
    z-index: 10;
    inset-inline: 0;
    top: 100%;
    width: var(--fw-popup-anchor-width, auto);

    &.fw-multi-select-popup-above {
        top: auto;
        bottom: 100%;
    }
}

.fw-multi-select-list {
    --fw-dropdown-list-bg: var(--fw-field-control-fill, var(--color-bg-field));
}

.fw-multi-select-search {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    min-height: var(--size-control-md);
    padding: 0 var(--space-3);
    box-shadow: inset 0 calc(var(--border-width-1) * -1) 0 var(--color-border-field);

    &:focus-within {
        box-shadow: inset 0 calc(var(--border-width-2) * -1) 0 var(--color-border-field-focus);
    }
}

.fw-multi-select-search-icon {
    flex: none;
    color: var(--color-icon-default);
}

.fw-multi-select-search-input {
    flex: 1;
    align-self: stretch;
    min-width: 0;
    margin: 0;
    padding: 0;
    font: var(--type-body-md);
    color: var(--color-text-default);
    background: none;
    border: 0;
    outline: 0;

    &::placeholder {
        color: var(--color-text-muted);
        opacity: 1;
    }
}

.fw-multi-select-all {
    padding-inline: var(--space-3);
    border-bottom: var(--border-width-1) solid var(--color-border-default-subtle);

    .form-check.fw-checkbox {
        display: flex;
    }
}

@include motion {
    .fw-multi-select-caret {
        transition: transform var(--motion-duration-fast) var(--motion-easing-standard);
    }
}

@media (forced-colors: active) {
    .fw-multi-select-chip {
        border: var(--border-width-1) solid CanvasText;
    }

    .fw-multi-select-search {
        border-bottom: var(--border-width-1) solid CanvasText;

        &:focus-within {
            outline: var(--border-width-2) solid Highlight;
            outline-offset: calc(var(--border-width-2) * -1);
        }
    }
}

@keyframes fw-multi-select-spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
