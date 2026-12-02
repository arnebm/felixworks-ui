<template>
    <div
        ref="root"
        class="fw-dropdown"
        :class="{ 'is-open': open, 'is-disabled': disabled, 'fw-dropdown-on-card': surface === 'card' }"
    >
        <button
            :id="fieldId"
            type="button"
            class="fw-dropdown-control"
            role="combobox"
            aria-haspopup="listbox"
            :aria-expanded="open ? 'true' : 'false'"
            :aria-controls="listId"
            :aria-activedescendant="open && active >= 0 ? optionId(active) : undefined"
            :aria-label="ariaLabel || undefined"
            :disabled="disabled"
            @click="toggle"
            @keydown="onKey"
        >
            <span class="fw-dropdown-value" :class="{ 'is-placeholder': !selected }">{{ selected ? selected.label : placeholder }}</span>
            <FwIcon
                class="fw-dropdown-icon"
                :name="open ? 'caret-up' : 'caret-down'"
                weight="fill"
                size="sm"
            />
        </button>
        <ul
            v-show="open"
            :id="listId"
            ref="list"
            class="fw-dropdown-list"
            role="listbox"
            :aria-label="ariaLabel || undefined"
            :aria-labelledby="ariaLabel ? undefined : fieldId"
        >
            <li
                v-for="(option, index) in options"
                :id="optionId(index)"
                :key="option.value"
                class="fw-dropdown-option"
                :class="{ 'is-selected': option.value === model, 'is-active': index === active, 'is-disabled': option.disabled }"
                role="option"
                :aria-selected="option.value === model ? 'true' : 'false'"
                :aria-disabled="option.disabled ? 'true' : undefined"
                @mousedown.prevent
                @mouseenter="hover(index)"
                @click="choose(index)"
            >
                <span class="fw-dropdown-option-text">
                    <span>{{ option.label }}</span>
                    <span v-if="option.description" class="fw-dropdown-option-description">{{ option.description }}</span>
                </span>
                <FwIcon
                    v-if="option.value === model"
                    class="fw-dropdown-icon"
                    name="check"
                    size="sm"
                />
            </li>
        </ul>
    </div>
</template>

<script lang="ts" setup>
import { computed, nextTick, onBeforeUnmount, ref, useId, useTemplateRef, watch } from 'vue'
import { FwIcon } from '../FwIcon'

import type { FwDropdownProps } from './FwDropdown.types'

const props = withDefaults(defineProps<FwDropdownProps>(), {
    ariaLabel: '',
    disabled: false,
    placeholder: '',
    surface: 'page',
})

/** The chosen option's `value`, or `null`. */
const model = defineModel<number | string | null>({ default: null })
/** Whether the list is open; bind `v-model:open` to show it open in docs and mockups. */
const open = defineModel<boolean>('open', { default: false })

const root = useTemplateRef<HTMLDivElement>('root')
const list = useTemplateRef<HTMLUListElement>('list')

const autoId = useId()
const fieldId = computed(() => props.id || `fw-dropdown-${autoId}`)
const listId = computed(() => `${fieldId.value}-list`)
const optionId = (index: number) => `${fieldId.value}-opt-${index}`

const active = ref(-1)
const selectedIndex = computed(() => props.options.findIndex(option => option.value === model.value))
const selected = computed(() => props.options[selectedIndex.value])

/** The first enabled option from `from`, stepping by `step` and wrapping around; -1 if there is none. */
function firstEnabled(from = 0, step = 1) {
    const count = props.options.length
    for (let k = 0; k < count; k++) {
        const index = (((from + k * step) % count) + count) % count
        if (!props.options[index].disabled) return index
    }
    return -1
}

function scrollToActive() {
    if (active.value < 0) return
    list.value?.children[active.value]?.scrollIntoView?.({ block: 'nearest' })
}

function onOutside(event: PointerEvent) {
    if (root.value && !root.value.contains(event.target as Node)) open.value = false
}

watch(open, (isOpen) => {
    if (isOpen) {
        active.value = selectedIndex.value >= 0 ? selectedIndex.value : firstEnabled()
        document.addEventListener('pointerdown', onOutside, true)
        nextTick(scrollToActive)
    }
    else {
        document.removeEventListener('pointerdown', onOutside, true)
    }
}, { immediate: true })

onBeforeUnmount(() => document.removeEventListener('pointerdown', onOutside, true))

function toggle() {
    if (!props.disabled) open.value = !open.value
}

function choose(index: number) {
    const option = props.options[index]
    if (!option || option.disabled) return
    model.value = option.value
    open.value = false
}

function hover(index: number) {
    if (!props.options[index].disabled) active.value = index
}

function move(index: number) {
    active.value = index
    nextTick(scrollToActive)
}

function onKey(event: KeyboardEvent) {
    if (props.disabled) return
    const count = props.options.length

    switch (event.key) {
        case 'ArrowDown':
        case 'ArrowUp': {
            event.preventDefault()
            if (!open.value) {
                open.value = true
                return
            }
            if (!count) return
            const step = event.key === 'ArrowDown' ? 1 : -1
            move(firstEnabled(active.value + step, step))
            break
        }
        case 'Home':
        case 'End':
            if (!open.value || !count) return
            event.preventDefault()
            move(event.key === 'Home' ? firstEnabled(0, 1) : firstEnabled(count - 1, -1))
            break
        case 'Enter':
        case ' ':
            event.preventDefault()
            if (open.value && active.value >= 0) choose(active.value)
            else open.value = true
            break
        case 'Escape':
            if (!open.value) return
            event.preventDefault()
            open.value = false
            break
        case 'Tab':
            open.value = false
            break
    }
}
</script>

<style lang="scss">
.fw-dropdown {
    --fw-dropdown-bg: var(--color-bg-field);
    --fw-dropdown-line: var(--color-border-field);
    --fw-dropdown-hover: var(--color-bg-field-hover);

    position: relative;
    width: 100%;
    color: var(--color-text-default);
    font-family: var(--font-sans);

    *,
    *::before,
    *::after {
        box-sizing: border-box;
    }

    &.is-disabled {
        opacity: var(--opacity-disabled);
    }
}

// On a white card: beige fill and a lighter line; the list follows the field.
.fw-dropdown-on-card {
    --fw-dropdown-bg: var(--color-bg-field-on-card);
    --fw-dropdown-line: var(--color-border-field-on-card);
    --fw-dropdown-hover: var(--color-bg-field-hover-on-card);
}

.fw-dropdown-control {
    position: relative;
    display: flex;
    gap: var(--space-2);
    align-items: center;
    width: 100%;
    min-height: var(--dropdown-height);
    margin: 0;
    padding: 0 var(--space-3);
    border: 0;
    border-bottom: 1px solid var(--fw-dropdown-line);
    border-radius: var(--radius-md) var(--radius-md) 0 0;
    background: var(--fw-dropdown-bg);
    color: var(--color-text-default);
    font: var(--text-type-body-sm);
    text-align: left;
    cursor: pointer;

    &:disabled {
        cursor: not-allowed;
    }

    &:hover:not(:disabled, :focus) {
        background: var(--fw-dropdown-hover);
    }

    &:focus {
        outline: 0;
    }

    // The hover and focus line: 2px in color-border-focus, grown from the left.
    &::after {
        position: absolute;
        right: 0;
        bottom: -1px;
        left: 0;
        height: 2px;
        background: var(--color-border-focus);
        content: '';
        transform: scaleX(0);
        transform-origin: left center;
        pointer-events: none;
    }

    &:hover:not(:disabled, :focus)::after,
    &:focus::after,
    .is-open > &::after {
        transform: scaleX(1);
    }
}

.fw-dropdown-value {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    &.is-placeholder {
        color: var(--color-text-placeholder);
    }
}

.fw-dropdown-icon {
    flex: none;
}

// Attached under the field: square top, rounded bottom.
.fw-dropdown-list {
    position: absolute;
    top: 100%;
    right: 0;
    left: 0;
    z-index: 10;
    max-height: var(--dropdown-menu-max-height);
    margin: 0;
    padding: 0 0 var(--space-3);
    overflow-y: auto;
    border-radius: 0 0 var(--radius-md) var(--radius-md);
    background: var(--fw-dropdown-bg);
    color: var(--color-text-default);
    font: var(--text-type-body-md);
    list-style: none;
    box-shadow: var(--shadow-overlay);
}

.fw-dropdown-option {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    min-height: var(--dropdown-height);
    padding: var(--space-2-5) var(--space-3);
    cursor: pointer;

    &:hover:not(.is-disabled),
    &.is-active {
        background: var(--fw-dropdown-hover);
    }

    &.is-selected {
        font: var(--text-type-label-md);
    }

    &.is-disabled {
        opacity: var(--opacity-disabled);
        cursor: not-allowed;
    }
}

.fw-dropdown-option-text {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
}

.fw-dropdown-option-description {
    color: var(--color-text-secondary);
    font: var(--text-type-body-sm);
}

@media (prefers-reduced-motion: no-preference) {
    .fw-dropdown-control {
        transition: background-color 120ms ease;

        // Shrinks back to the left more slowly than it grows.
        &::after {
            transition: transform 250ms cubic-bezier(0.4, 0, 0.2, 1);
        }

        &:hover:not(:disabled, :focus)::after {
            transition: transform 200ms cubic-bezier(0.2, 0, 0, 1);
        }

        &:focus::after,
        .is-open > &::after {
            transition: transform 250ms cubic-bezier(0.2, 0, 0, 1);
        }
    }
}

// High contrast: the line and fills vanish, so the field gets a real border and focus and the active option an outline.
@media (forced-colors: active) {
    .fw-dropdown-control {
        border: 1px solid CanvasText;
        border-radius: var(--radius-md);

        &::after {
            display: none;
        }

        &:hover:not(:disabled, :focus) {
            border-color: Highlight;
        }

        &:focus,
        .is-open > & {
            outline: 2px solid Highlight;
            outline-offset: 1px;
        }

        &:disabled {
            border-color: GrayText;
        }
    }

    .fw-dropdown-list {
        border: 1px solid CanvasText;
    }

    .fw-dropdown-option.is-active {
        outline: 2px solid Highlight;
        outline-offset: -2px;
    }
}
</style>
