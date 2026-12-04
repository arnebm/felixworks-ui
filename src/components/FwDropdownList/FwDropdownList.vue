<template>
    <div
        class="fw-dropdown-list"
        :class="`fw-dropdown-list-${placement}`"
        @mousedown.prevent
    >
        <!-- The field keeps the focus: mousedown is cancelled, so a press on the list doesn't blur it. -->
        <ul
            v-show="!loading"
            :id="listId"
            ref="list"
            class="fw-dropdown-list-options"
            role="listbox"
            :aria-label="ariaLabelledby ? undefined : ariaLabel"
            :aria-labelledby="ariaLabelledby"
        >
            <li
                v-for="(option, index) in options"
                :id="optionId(index)"
                :key="option.value"
                class="fw-dropdown-list-option"
                :class="{
                    'fw-dropdown-list-active': index === activeIndex,
                    'fw-dropdown-list-chosen': isChosen(option),
                    'fw-dropdown-list-disabled': option.disabled,
                }"
                role="option"
                :aria-selected="isChosen(option) ? 'true' : 'false'"
                :aria-disabled="option.disabled ? 'true' : undefined"
                @click="onClick(option)"
                @mouseenter="onEnter(option, index)"
            >
                <span class="fw-dropdown-list-text">
                    <span class="fw-dropdown-list-label">{{ option.label }}</span>
                    <span
                        v-if="option.description"
                        class="fw-dropdown-list-description"
                    >{{ option.description }}</span>
                </span>
                <FwIcon
                    v-if="isChosen(option)"
                    class="fw-dropdown-list-check"
                    name="check"
                    size="sm"
                />
            </li>
        </ul>
        <!-- Not an option: a status line, so a screen reader hears it. -->
        <div
            v-if="status"
            class="fw-dropdown-list-status"
            role="status"
        >
            <span
                v-if="loading"
                class="fw-dropdown-list-spinner"
                aria-hidden="true"
            ></span>
            {{ status }}
        </div>
    </div>
</template>

<script lang="ts" setup>
import { computed, nextTick, useTemplateRef, watch } from 'vue'
import FwIcon from '../FwIcon/FwIcon.vue'

import type { FwDropdownListOption, FwDropdownListProps, FwDropdownListValue } from './FwDropdownList.types'

const props = withDefaults(defineProps<FwDropdownListProps>(), {
    activeIndex: -1,
    ariaLabel: undefined,
    ariaLabelledby: undefined,
    loading: false,
    loadingLabel: '',
    modelValue: () => [],
    noResultsLabel: '',
    placement: 'below',
    single: true,
})

const emit = defineEmits<{
    /** An enabled row was clicked: its value. */
    choose: [value: FwDropdownListValue]
    /** The pointer entered an enabled row: its index, so the field can make it active. */
    hover: [index: number]
}>()

const list = useTemplateRef<HTMLElement>('list')

const status = computed(() => {
    if (props.loading) return props.loadingLabel
    return props.options.length ? '' : props.noResultsLabel
})

function optionId(index: number): string {
    return `${props.idPrefix}-opt-${index}`
}

function isChosen(option: FwDropdownListOption): boolean {
    return props.modelValue.includes(option.value)
}

function onClick(option: FwDropdownListOption) {
    if (!option.disabled) emit('choose', option.value)
}

function onEnter(option: FwDropdownListOption, index: number) {
    if (!option.disabled) emit('hover', index)
}

// The active row scrolls into view, so the keys never move it out of sight.
watch(() => props.activeIndex, (index) => {
    void nextTick(() => {
        const row = index < 0 ? undefined : list.value?.children[index]
        row?.scrollIntoView?.({ block: 'nearest' })
    })
})
</script>

<style lang="scss">
@use '../../tokens' as *;

// The panel takes its field's fill through --fw-dropdown-list-bg, so field and list read as one piece.
.fw-dropdown-list {
    box-sizing: border-box;
    max-height: var(--dropdown-list-max-height);
    padding-bottom: var(--space-2);
    overflow-y: auto;
    overscroll-behavior: contain;
    font: var(--type-body-md);
    color: var(--color-text-default);
    background: var(--fw-dropdown-list-bg, var(--color-bg-field));
    border-radius: 0 0 var(--radius-md) var(--radius-md);
    box-shadow: var(--shadow-card);

    &.fw-dropdown-list-above {
        padding-top: var(--space-2);
        padding-bottom: 0;
        border-radius: var(--radius-md) var(--radius-md) 0 0;
    }
}

.fw-dropdown-list-options {
    margin: 0;
    padding: 0;
    list-style: none;
}

.fw-dropdown-list-option {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    box-sizing: border-box;
    min-height: var(--size-control-md);
    padding: var(--space-2-5) var(--space-3);
    cursor: pointer;

    &:hover,
    &.fw-dropdown-list-active {
        background: var(--color-bg-field-hover);
    }

    &.fw-dropdown-list-disabled {
        cursor: not-allowed;
        opacity: var(--opacity-disabled);

        &:hover {
            background: none;
        }
    }
}

.fw-dropdown-list-text {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
}

.fw-dropdown-list-chosen .fw-dropdown-list-label {
    font: var(--type-label-md);
}

.fw-dropdown-list-description {
    font: var(--type-body-sm);
    color: var(--color-text-muted);
}

.fw-dropdown-list-check {
    flex: none;
    color: var(--color-icon-default);
}

.fw-dropdown-list-status {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    box-sizing: border-box;
    min-height: var(--size-control-md);
    padding: var(--space-2-5) var(--space-3);
    color: var(--color-text-muted);
}

.fw-dropdown-list-spinner {
    flex: none;
    box-sizing: border-box;
    width: var(--size-icon-sm);
    height: var(--size-icon-sm);
    border: var(--border-width-2) solid currentcolor;
    border-top-color: transparent;
    border-radius: var(--radius-circle);

    // Without motion the spinner stands still: the label still says it is loading.
    @include motion {
        animation: fw-dropdown-list-spin calc(var(--motion-duration-slow) * 1.5) linear infinite;
    }
}

@include motion {
    .fw-dropdown-list {
        animation: fw-dropdown-list-in var(--motion-duration-fast) var(--motion-easing-enter);
    }
}

// High contrast drops the shadow and the fills: a real border, and the active row in Highlight.
@media (forced-colors: active) {
    .fw-dropdown-list {
        border: var(--border-width-1) solid CanvasText;
    }

    .fw-dropdown-list-option:hover,
    .fw-dropdown-list-option.fw-dropdown-list-active {
        forced-color-adjust: none;
        color: HighlightText;
        background: Highlight;
    }

    .fw-dropdown-list-option.fw-dropdown-list-disabled {
        color: GrayText;
    }
}

@keyframes fw-dropdown-list-in {
    from {
        opacity: 0;
    }
}

@keyframes fw-dropdown-list-spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
