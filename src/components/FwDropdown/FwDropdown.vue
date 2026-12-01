<template>
    <div
        ref="root"
        class="fw-dropdown"
        :class="{ 'is-open': isOpen, 'fw-dropdown-beige': beige, 'is-disabled': disabled }"
        @focusout="onFocusout"
    >
        <button
            :id="toggleId"
            ref="toggle"
            class="fw-dropdown-trigger"
            type="button"
            :disabled="disabled"
            aria-haspopup="true"
            :aria-expanded="isOpen ? 'true' : 'false'"
            :aria-controls="menuId"
            @click="toggleMenu"
            @keydown="onTriggerKeydown"
        >
            <slot :selected="model">
                <span class="fw-dropdown-value" :class="{ 'is-placeholder': !model }">
                    {{ model ? model.label : placeholder }}
                    <svg
                        v-if="loading"
                        class="fw-dropdown-spinner fw-dropdown-spinner-inline"
                        viewBox="0 0 256 256"
                        aria-hidden="true"
                        focusable="false"
                    >
                        <path fill="currentColor" :d="spinnerPath" />
                    </svg>
                </span>
                <span v-if="showCaretDown" class="fw-dropdown-caret-wrap">
                    <svg
                        class="fw-dropdown-caret"
                        viewBox="0 0 256 256"
                        aria-hidden="true"
                        focusable="false"
                    >
                        <path fill="currentColor" :d="caretPath" />
                    </svg>
                </span>
            </slot>
        </button>
        <div
            v-show="isOpen"
            :id="menuId"
            ref="menu"
            class="fw-dropdown-menu"
            @keydown="onMenuKeydown"
        >
            <ul
                class="fw-dropdown-list"
                role="radiogroup"
                :aria-labelledby="toggleId"
                :aria-busy="loading ? 'true' : 'false'"
            >
                <li v-for="option in options" :key="option.id" class="fw-dropdown-option">
                    <input
                        :id="optionId(option)"
                        type="radio"
                        :name="baseId"
                        :value="option.value"
                        :checked="isSelected(option)"
                        :disabled="option.disabled"
                        :required="required"
                        @change="select(option)"
                    >
                    <label
                        :for="optionId(option)"
                        :class="{ 'is-selected': isSelected(option) }"
                        @click="onOptionClick(option)"
                    >
                        <span class="fw-dropdown-option-text">
                            {{ option.label }}
                            <span v-if="option.description" class="fw-dropdown-description">{{ option.description }}</span>
                        </span>
                    </label>
                </li>
                <li v-if="loading" class="fw-dropdown-loading">
                    <svg
                        class="fw-dropdown-spinner"
                        viewBox="0 0 256 256"
                        aria-hidden="true"
                        focusable="false"
                    >
                        <path fill="currentColor" :d="spinnerPath" />
                    </svg>
                    <span v-if="loadingLabel" class="fw-dropdown-sr">{{ loadingLabel }}</span>
                </li>
            </ul>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { computed, nextTick, onBeforeUnmount, ref, useId, useTemplateRef } from 'vue'

import type { FwDropdownProps, RadioOption } from './FwDropdown.types'

const props = withDefaults(defineProps<FwDropdownProps>(), {
    beige: false,
    disabled: false,
    loading: false,
    required: false,
    showCaretDown: true,
})

const emit = defineEmits<{
    (e: 'change', option: RadioOption): void
    (e: 'open'): void
    (e: 'close'): void
}>()

const model = defineModel<RadioOption | null>({ default: null })

const caretPath = 'M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,48,88H208a8,8,0,0,1,5.66,13.66Z'
const spinnerPath = 'M232,128a104,104,0,0,1-208,0c0-41,23.81-78.36,60.66-95.27a12,12,0,0,1,10,21.81C63.64,68.83,48,94.9,48,128a80,80,0,0,0,160,0c0-33.1-15.64-59.17-42.66-73.46a12,12,0,1,1,10-21.81C208.19,49.64,232,87,232,128Z'

const root = useTemplateRef<HTMLDivElement>('root')
const toggle = useTemplateRef<HTMLButtonElement>('toggle')
const menu = useTemplateRef<HTMLDivElement>('menu')

const isOpen = ref(false)
const autoId = useId()
const baseId = computed(() => props.id || `fw-dropdown-${autoId}`)
const toggleId = computed(() => `dropdown-toggle-${baseId.value}`)
const menuId = computed(() => `dropdown-menu-${baseId.value}`)

const optionId = (option: RadioOption) => `radio-${baseId.value}-${option.id}`
const isSelected = (option: RadioOption) => !!model.value && model.value.id === option.id

function focusOption() {
    const target = menu.value?.querySelector<HTMLInputElement>('input:checked:not(:disabled)')
      ?? menu.value?.querySelector<HTMLInputElement>('input:not(:disabled)')
    target?.focus()
}

function onOutside(event: PointerEvent) {
    if (root.value && !root.value.contains(event.target as Node)) close()
}

function open(focusFirst = false) {
    if (props.disabled || isOpen.value) return
    isOpen.value = true
    emit('open')
    document.addEventListener('pointerdown', onOutside, true)
    if (focusFirst) nextTick(focusOption)
}

function close(returnFocus = false) {
    if (!isOpen.value) return
    isOpen.value = false
    emit('close')
    document.removeEventListener('pointerdown', onOutside, true)
    if (returnFocus) toggle.value?.focus()
}

function toggleMenu() {
    if (isOpen.value) close()
    else open()
}

function select(option: RadioOption) {
    model.value = option
    emit('change', option)
}

function onOptionClick(option: RadioOption) {
    if (option.disabled) return
    setTimeout(() => close(true), 0)
}

function onTriggerKeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        if (isOpen.value) focusOption()
        else open(true)
    }
    else if (event.key === 'Escape' && isOpen.value) {
        event.preventDefault()
        close(true)
    }
}

function onMenuKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
        event.preventDefault()
        close(true)
    }
    else if (event.key === 'Enter') {
        event.preventDefault()
        const input = event.target as HTMLInputElement
        if (input.tagName === 'INPUT' && !input.checked && !input.disabled) input.click()
        close(true)
    }
}

function onFocusout(event: FocusEvent) {
    const next = event.relatedTarget as Node | null
    if (isOpen.value && root.value && next && !root.value.contains(next)) close()
}

onBeforeUnmount(() => document.removeEventListener('pointerdown', onOutside, true))

defineExpose({ open, close })
</script>

<style lang="scss">
:root,
[data-theme="light"] {
    --fw-dropdown-trigger-corners: var(--dropdown-trigger-radius) var(--dropdown-trigger-radius) 0 0;
    --fw-dropdown-trigger-underline: 1px;
    --fw-dropdown-menu-corners: 0 0 var(--dropdown-menu-radius) var(--dropdown-menu-radius);
    --fw-dropdown-menu-offset: 2px;
    --fw-dropdown-beige-bg: var(--color-bg-page);
}

[data-theme="dark"] {
    --fw-dropdown-trigger-corners: var(--dropdown-trigger-radius-blue-wall);
    --fw-dropdown-trigger-underline: 0px;
    --fw-dropdown-menu-corners: var(--dropdown-menu-radius-blue-wall);
    --fw-dropdown-menu-offset: var(--space-2);
    --fw-dropdown-beige-bg: var(--color-bg-field);
}

.fw-dropdown {
    position: relative;
    width: 100%;
    color: var(--color-text-default);
    font: var(--text-type-body-md);

    *,
    *::before,
    *::after {
        box-sizing: border-box;
    }
}

.fw-dropdown-trigger {
    display: flex;
    gap: var(--space-1);
    align-items: center;
    justify-content: space-between;
    width: 100%;
    margin: 0;
    padding: var(--space-3);
    border: 0 solid transparent;
    border-bottom: var(--fw-dropdown-trigger-underline) solid var(--color-border-field);
    border-radius: var(--fw-dropdown-trigger-corners);
    background: var(--color-bg-field);
    color: var(--color-text-default);
    font: inherit;
    text-align: left;
    white-space: normal;
    cursor: pointer;

    &:hover {
        border-color: var(--color-border-focus);
        background: var(--color-bg-field-hover);
        box-shadow: var(--shadow-field-hover);
    }

    &:focus,
    &:active {
        border-color: var(--color-border-focus);
        outline: none;
        background: var(--color-bg-field-pressed);
    }

    &:focus-visible {
        border-color: var(--color-border-focus);
        background: var(--color-bg-field-hover);
        box-shadow: var(--shadow-focus-field);
    }

    &:active {
        transform: translateY(1px);
    }

    &:disabled {
        border-color: transparent;
        box-shadow: none;
        cursor: not-allowed;
        opacity: 0.3;
        transform: none;
    }

    &:disabled:hover {
        background: var(--color-bg-field);
    }

    .fw-dropdown-beige &:not(:hover, :focus, :active) {
        background: var(--fw-dropdown-beige-bg);
    }
}

.fw-dropdown-value {
    display: inline-flex;
    gap: var(--space-1);
    align-items: center;
    min-width: 0;
}

.fw-dropdown-caret-wrap {
    display: inline-flex;
    flex: none;
}

.fw-dropdown-caret {
    display: block;
    width: 1em;
    height: 1em;
}

.fw-dropdown-menu {
    position: absolute;
    top: 100%;
    left: 0;
    z-index: 1000;
    width: 100%;
    max-height: var(--dropdown-menu-max-height);
    margin-top: var(--fw-dropdown-menu-offset);
    padding: var(--space-2) 0;
    overflow-y: auto;
    border-radius: var(--fw-dropdown-menu-corners);
    background: var(--color-bg-menu);
    color: var(--color-text-default);
    box-shadow: var(--shadow-overlay);
}

.fw-dropdown-list {
    margin: 0;
    padding: 0;
    list-style: none;
}

.fw-dropdown-option {
    position: relative;

    input {
        position: absolute;
        top: 0;
        left: 0;
        width: 0;
        height: 0;
        margin: 0;
        opacity: 0;
    }

    label {
        display: flex;
        align-items: center;
        width: 100%;
        margin: 0;
        padding: var(--space-2) var(--space-4);
        background: none;
        color: var(--color-text-default);
        cursor: pointer;
        user-select: none;
    }

    label:hover,
    input:focus-visible + label {
        background: var(--color-bg-option-hover);
    }

    label:active,
    input:focus-visible:hover + label {
        background: var(--color-bg-option-pressed);
    }

    input:disabled + label {
        background: var(--color-bg-option-disabled);
        cursor: not-allowed;
    }

    label.is-selected {
        font-weight: 500;
    }
}

.fw-dropdown-description {
    margin-left: var(--space-1);
    color: var(--color-text-muted);
}

.fw-dropdown-spinner {
    display: block;
    color: var(--color-icon-accent);
    animation: fw-dropdown-spin 3s linear infinite;
}

.fw-dropdown-spinner-inline {
    display: inline-block;
    width: 1em;
    height: 1em;
}

.fw-dropdown-loading {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--space-1);

    .fw-dropdown-spinner {
        width: 16px;
        height: 16px;
    }

    &:first-child {
        padding: var(--space-2) var(--space-4);
    }

    &:first-child .fw-dropdown-spinner {
        width: 32px;
        height: 32px;
    }
}

.fw-dropdown-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
}

@keyframes fw-dropdown-spin {
    from {
        transform: rotate(0deg);
    }

    to {
        transform: rotate(360deg);
    }
}

@media (prefers-reduced-motion: no-preference) {
    .fw-dropdown-trigger {
        transition: color 0.15s, background-color 0.15s, border-color 0.15s, box-shadow 0.15s, opacity 0.15s;
    }

    .fw-dropdown-option label {
        transition: background-color 0.15s;
    }

    .fw-dropdown-spinner {
        animation-duration: 1s;
    }
}

@media (forced-colors: active) {
    .fw-dropdown-trigger {
        border: 1px solid ButtonText;
    }

    .fw-dropdown-trigger:focus-visible {
        outline: 2px solid Highlight;
    }

    .fw-dropdown-menu {
        border: 1px solid CanvasText;
    }

    .fw-dropdown-option input:focus-visible + label {
        outline: 2px solid Highlight;
        outline-offset: -2px;
    }
}
</style>
