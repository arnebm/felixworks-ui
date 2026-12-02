<template>
    <div
        class="dropdown fw-dropdown"
        :class="{ 'is-open': open, 'is-disabled': disabled, 'fw-dropdown-on-card': surface === 'card' }"
    >
        <button
            :id="fieldId"
            ref="control"
            type="button"
            class="fw-dropdown-control"
            data-bs-toggle="dropdown"
            aria-expanded="false"
            :aria-controls="listId"
            :aria-label="ariaLabel || undefined"
            :aria-labelledby="`${fieldId} ${fieldId}-value`"
            :disabled="disabled"
        >
            <!-- The name is the field's own label (aria-label or <label for>) followed by the value, so screen readers hear both. -->
            <span :id="`${fieldId}-value`" class="fw-dropdown-value" :class="{ 'is-placeholder': !selected }">{{ selected ? selected.label : placeholder }}</span>
            <FwIcon
                class="fw-dropdown-icon"
                :name="open ? 'caret-up' : 'caret-down'"
                weight="fill"
                size="sm"
            />
        </button>
        <ul
            :id="listId"
            class="dropdown-menu fw-dropdown-list"
            :aria-label="ariaLabel || undefined"
            :aria-labelledby="ariaLabel ? undefined : fieldId"
        >
            <li v-for="option in options" :key="option.value">
                <button
                    type="button"
                    class="dropdown-item fw-dropdown-option"
                    :class="{ 'is-selected': option.value === model }"
                    role="menuitemradio"
                    :aria-checked="option.value === model ? 'true' : 'false'"
                    :disabled="option.disabled"
                    @click="choose(option)"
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
                </button>
            </li>
        </ul>
    </div>
</template>

<script lang="ts" setup>
import { Dropdown } from 'bootstrap'
import { computed, onBeforeUnmount, onMounted, useId, useTemplateRef, watch } from 'vue'
import { FwIcon } from '../FwIcon'

import type { FwDropdownOption, FwDropdownProps } from './FwDropdown.types'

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

const control = useTemplateRef<HTMLButtonElement>('control')

const autoId = useId()
const fieldId = computed(() => props.id || `fw-dropdown-${autoId}`)
const listId = computed(() => `${fieldId.value}-list`)

const selected = computed(() => props.options.find(option => option.value === model.value))

// Bootstrap's Dropdown owns opening, closing, outside clicks, Escape, the arrow keys and placement (Popper).
// v-model:open follows its shown and hidden events, and drives it when the parent changes `open`.
let dropdown: Dropdown | null = null

const onShown = () => {
    open.value = true
}
const onHidden = () => {
    open.value = false
}

function sync(isOpen: boolean) {
    if (!dropdown || !control.value || props.disabled) return
    const shown = control.value.classList.contains('show')
    if (isOpen && !shown) dropdown.show()
    else if (!isOpen && shown) dropdown.hide()
}

onMounted(() => {
    const element = control.value!
    dropdown = Dropdown.getOrCreateInstance(element, { autoClose: true, offset: [0, 0] })
    element.addEventListener('shown.bs.dropdown', onShown)
    element.addEventListener('hidden.bs.dropdown', onHidden)
    sync(open.value)
})

onBeforeUnmount(() => {
    control.value?.removeEventListener('shown.bs.dropdown', onShown)
    control.value?.removeEventListener('hidden.bs.dropdown', onHidden)
    dropdown?.dispose()
    dropdown = null
})

watch(open, sync)
watch(() => props.disabled, (disabled) => {
    if (disabled) open.value = false
})

function choose(option: FwDropdownOption) {
    if (option.disabled) return
    model.value = option.value
    dropdown?.hide()
    control.value?.focus()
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

// Bootstrap's .dropdown-menu, restyled through its --bs-dropdown-* variables: attached under the field and as wide
// as it, square top, rounded bottom. style.css loads after Bootstrap's CSS, so these rules win at equal specificity.
.fw-dropdown-list {
    --bs-dropdown-zindex: 10;
    --bs-dropdown-min-width: 0;
    --bs-dropdown-padding-x: 0;
    --bs-dropdown-padding-y: 0;
    --bs-dropdown-spacer: 0;
    --bs-dropdown-bg: var(--fw-dropdown-bg);
    --bs-dropdown-color: var(--color-text-default);
    --bs-dropdown-border-width: 0;
    --bs-dropdown-border-radius: 0 0 var(--radius-md) var(--radius-md);
    --bs-dropdown-item-padding-x: var(--space-3);
    --bs-dropdown-item-padding-y: var(--space-2-5);
    --bs-dropdown-link-color: var(--color-text-default);
    --bs-dropdown-link-hover-color: var(--color-text-default);
    --bs-dropdown-link-hover-bg: var(--fw-dropdown-hover);
    --bs-dropdown-link-active-color: var(--color-text-default);
    --bs-dropdown-link-active-bg: var(--fw-dropdown-hover);
    --bs-dropdown-link-disabled-color: var(--color-text-default);

    width: 100%;
    max-height: var(--dropdown-menu-max-height);
    padding-bottom: var(--space-3);
    overflow-y: auto;
    font: var(--text-type-body-md);
    box-shadow: var(--shadow-overlay);

    // Flipped above the field by Popper when there is no room below.
    &[data-popper-placement^="top"] {
        --bs-dropdown-border-radius: var(--radius-md) var(--radius-md) 0 0;

        padding: var(--space-3) 0 0;
    }
}

.fw-dropdown-option {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    min-height: var(--dropdown-height);
    font: inherit;
    white-space: normal;
    cursor: pointer;

    &:focus {
        outline: 0;
    }

    &.is-selected {
        font: var(--text-type-label-md);
    }

    &:disabled {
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

// High contrast: the line and fills vanish, so the field gets a real border and focus and the focused option an outline.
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

    .fw-dropdown-option:focus {
        outline: 2px solid Highlight;
        outline-offset: -2px;
    }
}
</style>
