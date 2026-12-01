<template>
    <div class="fw-dropdown-list">
        <div v-if="searchPlaceholder && query === undefined" class="fw-dropdown-list-search">
            <FwIcon name="magnifying-glass" size="md" />
            <input
                v-model="innerQuery"
                type="search"
                class="form-control fw-dropdown-list-search-input"
                :placeholder="searchPlaceholder"
                :aria-label="searchPlaceholder"
            >
        </div>

        <template v-if="!single && selectAllLabel && !activeQuery.trim() && options.length">
            <div class="fw-dropdown-list-row">
                <FwCheckbox
                    :model-value="allOn"
                    :indeterminate="someOn && !allOn"
                    :label="selectAllLabel"
                    @update:model-value="toggleAll"
                />
            </div>
            <hr class="fw-dropdown-list-divider">
        </template>

        <ul
            v-if="single"
            :id="listId"
            class="fw-dropdown-list-items"
            role="listbox"
            :aria-label="ariaLabel"
            :aria-labelledby="ariaLabelledby"
        >
            <li
                v-for="(option, index) in visible"
                :id="idPrefix ? `${idPrefix}-opt-${index}` : undefined"
                :key="option.value"
                class="fw-dropdown-list-option"
                :class="{ 'is-selected': isOn(option.value), 'is-active': index === activeIndex, 'is-disabled': option.disabled }"
                role="option"
                :aria-selected="isOn(option.value)"
                :aria-disabled="option.disabled || undefined"
                @mousedown.prevent
                @mouseenter="onHover(option, index)"
                @click="pick(option)"
            >
                <span class="fw-dropdown-list-option-text">
                    <span class="fw-dropdown-list-option-label">{{ option.label }}</span>
                    <span v-if="option.description" class="fw-dropdown-list-option-description">{{ option.description }}</span>
                </span>
                <FwIcon
                    v-if="isOn(option.value)"
                    class="fw-dropdown-list-check"
                    name="check"
                    size="sm"
                />
            </li>
            <li v-if="!visible.length && noResultsLabel" class="fw-dropdown-list-empty" role="presentation">
                {{ noResultsLabel }}
            </li>
        </ul>
        <ul
            v-else
            class="fw-dropdown-list-items"
            role="listbox"
            aria-multiselectable="true"
            :aria-label="ariaLabel"
            :aria-labelledby="ariaLabelledby"
        >
            <li
                v-for="option in visible"
                :key="option.value"
                class="fw-dropdown-list-row"
                role="option"
                :aria-selected="isOn(option.value)"
            >
                <FwCheckbox
                    :model-value="isOn(option.value)"
                    :label="option.label"
                    :disabled="option.disabled"
                    @update:model-value="toggle(option.value, $event as boolean)"
                />
            </li>
            <li v-if="!visible.length && noResultsLabel" class="fw-dropdown-list-empty" role="presentation">
                {{ noResultsLabel }}
            </li>
        </ul>
    </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import FwCheckbox from '../FwCheckbox/FwCheckbox.vue'
import FwIcon from '../FwIcon/FwIcon.vue'

import type { FwDropdownListProps, FwDropdownOption, FwDropdownValue } from './FwDropdownList.types'

const props = withDefaults(defineProps<FwDropdownListProps>(), {
    activeIndex: -1,
    query: undefined,
    single: false,
})

const emit = defineEmits<{
    (e: 'choose', value: FwDropdownValue): void
    (e: 'hover', index: number): void
}>()

const model = defineModel<FwDropdownValue[]>({ default: () => [] })

const innerQuery = ref('')
const activeQuery = computed(() => props.query ?? innerQuery.value)

const visible = computed(() => {
    const search = activeQuery.value.trim().toLowerCase()
    return search ? props.options.filter(option => option.label.toLowerCase().includes(search)) : props.options
})

const isOn = (value: FwDropdownValue) => model.value.includes(value)
const enabled = computed(() => props.options.filter(option => !option.disabled))
const allOn = computed(() => enabled.value.length > 0 && enabled.value.every(option => isOn(option.value)))
const someOn = computed(() => enabled.value.some(option => isOn(option.value)))

function toggle(value: FwDropdownValue, on: boolean) {
    const rest = model.value.filter(item => item !== value)
    model.value = on ? [...rest, value] : rest
}

function toggleAll() {
    const locked = props.options.filter(option => option.disabled && isOn(option.value)).map(option => option.value)
    model.value = allOn.value ? locked : [...locked, ...enabled.value.map(option => option.value)]
}

function pick(option: FwDropdownOption) {
    if (option.disabled) return
    model.value = [option.value]
    emit('choose', option.value)
}

function onHover(option: FwDropdownOption, index: number) {
    if (!option.disabled) emit('hover', index)
}
</script>

<style lang="scss">
.fw-dropdown-list {
    --fw-dd-bg: var(--field-bg-ctx, var(--field-bg));
    --fw-dd-fg: var(--text-default);
    --fw-dd-line: var(--field-line-ctx, var(--field-line));
    --fw-dd-hover: var(--field-hover-ctx, var(--field-hover));
    --fw-dd-focus: var(--field-focus);

    display: flex;
    flex-direction: column;
    padding-bottom: var(--space-12);
    border-radius: 0 0 var(--radius-md) var(--radius-md);
    background: var(--fw-dd-bg);
    color: var(--fw-dd-fg);
    font-family: var(--font-sans);
    font-size: var(--font-size-16);
    line-height: var(--line-height-20);
}

.fw-dropdown-list-search {
    position: relative;
    display: flex;
    gap: var(--space-8);
    align-items: center;
    min-height: var(--size-control-md);
    padding: 0 var(--space-12);
    border-bottom: 1px solid var(--fw-dd-line);

    &::after {
        position: absolute;
        right: 0;
        bottom: -1px;
        left: 0;
        height: 2px;
        background: var(--fw-dd-focus);
        content: '';
        pointer-events: none;
        transform: scaleX(0);
        transform-origin: left center;
    }

    &:hover::after,
    &:focus-within::after {
        transform: scaleX(1);
    }
}

.fw-dropdown-list-search-input.form-control {
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;

    &::placeholder {
        color: var(--text-placeholder);
        opacity: 1;
    }

    &:focus {
        background: transparent;
        color: inherit;
        box-shadow: none;
    }
}

.fw-dropdown-list-divider {
    margin: var(--space-8) var(--space-12);
    border: 0;
    border-top: 1px solid var(--border-default);
    opacity: 1;
}

.fw-dropdown-list-items {
    margin: 0;
    padding: 0;
    list-style: none;
}

.fw-dropdown-list-row {
    display: flex;
    gap: var(--space-8);
    align-items: center;
    width: 100%;
    min-height: var(--size-control-md);
    padding: 0 var(--space-12);

    &:hover,
    &:focus-within {
        background: var(--fw-dd-hover);
    }

    .fw-checkbox,
    .fw-checkbox-body {
        flex: 1 1 auto;
        min-height: var(--size-control-md);
    }

    .fw-checkbox-control::before {
        display: none;
    }
}

.fw-dropdown-list-option {
    display: flex;
    gap: var(--space-8);
    align-items: center;
    min-height: var(--size-control-md);
    padding: var(--space-10) var(--space-12);
    cursor: pointer;

    &:hover:not(.is-disabled),
    &.is-active {
        background: var(--fw-dd-hover);
    }

    &.is-selected {
        font-weight: var(--font-weight-medium);
    }

    &.is-disabled {
        cursor: not-allowed;
        opacity: var(--opacity-disabled);
    }
}

.fw-dropdown-list-option-text {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: var(--space-4);
    min-width: 0;
}

.fw-dropdown-list-option-description {
    color: var(--text-secondary);
    font-size: var(--font-size-14);
    font-weight: var(--font-weight-regular);
    line-height: var(--line-height-16);
}

.fw-dropdown-list-check {
    flex: none;
}

.fw-dropdown-list-empty {
    padding: var(--space-10) var(--space-12);
    color: var(--text-placeholder);
}

@media (prefers-reduced-motion: no-preference) {
    .fw-dropdown-list-search {
        &::after {
            transition: transform 250ms cubic-bezier(0.4, 0, 0.2, 1);
        }

        &:hover:not(:focus-within)::after {
            transition: transform 200ms cubic-bezier(0.2, 0, 0, 1);
        }

        &:focus-within::after {
            transition: transform 250ms cubic-bezier(0.2, 0, 0, 1);
        }
    }
}

@media (forced-colors: active) {
    .fw-dropdown-list-row:hover,
    .fw-dropdown-list-row:focus-within,
    .fw-dropdown-list-option:hover:not(.is-disabled),
    .fw-dropdown-list-option.is-active {
        outline: 1px solid Highlight;
        outline-offset: -1px;
    }
}
</style>
