<template>
    <div
        class="fw-dropdown-list"
        :class="[`fw-dropdown-list-${placement}`, { 'fw-dropdown-list-multiple': !single }]"
        @mousedown="onMousedown"
    >
        <div
            v-if="slots.header"
            class="fw-dropdown-list-header"
        >
            <slot name="header" />
        </div>
        <div class="fw-dropdown-list-body">
            <!-- The field keeps the focus: mousedown is cancelled, so a press on the list doesn't blur it. -->
            <ul
                v-show="!loading"
                :id="listId"
                ref="list"
                class="fw-dropdown-list-options"
                role="listbox"
                :aria-label="ariaLabelledby ? undefined : ariaLabel"
                :aria-labelledby="ariaLabelledby"
                :aria-multiselectable="single ? undefined : 'true'"
                :aria-activedescendant="tabbable && activeIndex >= 0 ? optionId(activeIndex) : undefined"
                :tabindex="tabbable ? 0 : undefined"
            >
                <li
                    v-for="(section, sectionIndex) in sections"
                    :key="`${sectionIndex}-${section.group ?? ''}`"
                    class="fw-dropdown-list-section"
                    :class="{ 'fw-dropdown-list-grouped': section.group !== undefined }"
                    role="none"
                >
                    <ul
                        class="fw-dropdown-list-rows"
                        :role="section.group === undefined ? 'none' : 'group'"
                        :aria-labelledby="section.group === undefined ? undefined : headingId(sectionIndex)"
                    >
                        <li
                            v-if="section.group !== undefined"
                            :id="headingId(sectionIndex)"
                            class="fw-dropdown-list-heading"
                            role="presentation"
                        >
                            {{ section.group }}
                        </li>
                        <li
                            v-for="{ option, index } in section.rows"
                            :id="optionId(index)"
                            :key="option.value"
                            class="fw-dropdown-list-option"
                            :class="{
                                'fw-dropdown-list-active': index === activeIndex,
                                'fw-dropdown-list-chosen': isChosen(option),
                                'fw-dropdown-list-disabled': option.disabled,
                                'fw-dropdown-list-preview': previewOf(option) !== undefined,
                                'fw-dropdown-list-ticked': previewOf(option) ?? isChosen(option),
                            }"
                            role="option"
                            :aria-selected="isChosen(option) ? 'true' : 'false'"
                            :aria-disabled="option.disabled ? 'true' : undefined"
                            @click="onClick(option)"
                            @mouseenter="onEnter(option, index)"
                        >
                            <span
                                v-if="!single"
                                class="fw-dropdown-list-box"
                                aria-hidden="true"
                            >
                                <FwIcon
                                    class="fw-dropdown-list-box-check"
                                    name="check"
                                    weight="bold"
                                    size="sm"
                                />
                            </span>
                            <span class="fw-dropdown-list-text">
                                <span class="fw-dropdown-list-label">{{ option.label }}</span>
                                <span
                                    v-if="option.description"
                                    class="fw-dropdown-list-description"
                                >{{ option.description }}</span>
                            </span>
                            <FwIcon
                                v-if="single && isChosen(option)"
                                class="fw-dropdown-list-check"
                                name="check"
                                size="sm"
                            />
                        </li>
                    </ul>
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
    preview: undefined,
    single: true,
    tabbable: false,
})

const emit = defineEmits<{
    /** An enabled row was clicked: its value. In multiple mode the field toggles it. */
    choose: [value: FwDropdownListValue]
    /** The pointer entered an enabled row: its index, so the field can make it active. */
    hover: [index: number]
}>()

const slots = defineSlots<{
    /** Rows that stay at the top while the options scroll, such as a search row and "select all". A press there is not cancelled, so its inputs take the focus. */
    'header'?(): unknown
}>()

const list = useTemplateRef<HTMLElement>('list')

interface Section {
    group?: string
    rows: { index: number, option: FwDropdownListOption }[]
}

const sections = computed(() => props.options.reduce<Section[]>((result, option, index) => {
    const last = result[result.length - 1]
    if (last && last.group === option.group) last.rows.push({ index, option })
    else result.push({ group: option.group, rows: [{ index, option }] })
    return result
}, []))

const status = computed(() => {
    if (props.loading) return props.loadingLabel
    return props.options.length ? '' : props.noResultsLabel
})

function optionId(index: number): string {
    return `${props.idPrefix}-opt-${index}`
}

function headingId(sectionIndex: number): string {
    return `${props.idPrefix}-group-${sectionIndex}`
}

function isChosen(option: FwDropdownListOption): boolean {
    return props.modelValue.includes(option.value)
}

function previewOf(option: FwDropdownListOption): boolean | undefined {
    if (props.single || !props.preview || option.disabled) return undefined
    const target = props.preview === 'select'
    return target === isChosen(option) ? undefined : target
}

// Only a text field in the header (the search input) needs the press itself. Anywhere else, such as the label of a
// "select all" checkbox, the press would blur the field, which closes the popup before the click arrives.
function onMousedown(event: MouseEvent) {
    if (!(event.target as Element).closest('input:not([type="checkbox"], [type="radio"]), textarea')) event.preventDefault()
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
        const row = index < 0 ? undefined : list.value?.querySelector(`[id="${optionId(index)}"]`)
        row?.scrollIntoView?.({ block: 'nearest' })
    })
})

defineExpose({
    /** Focuses the listbox (with `tabbable`). */
    focus: () => list.value?.focus(),
})
</script>

<style lang="scss">
@use '../../tokens' as *;

// The panel takes its field's fill through --fw-dropdown-list-bg, so field and list read as one piece.
.fw-dropdown-list {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    max-height: var(--dropdown-list-max-height);
    padding-bottom: var(--space-2);
    overflow: hidden;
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

.fw-dropdown-list-header {
    flex: none;
}

.fw-dropdown-list-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;

    &:has(> .fw-dropdown-list-options:focus-visible) {
        outline: var(--focus-ring-width) solid var(--color-border-default-focus);
        outline-offset: calc(var(--focus-ring-width) * -1);
    }
}

.fw-dropdown-list-options,
.fw-dropdown-list-section,
.fw-dropdown-list-rows {
    margin: 0;
    padding: 0;
    list-style: none;
}

.fw-dropdown-list-options:focus-visible {
    outline: 0;
}

.fw-dropdown-list-section + .fw-dropdown-list-grouped {
    margin-top: var(--space-1);
}

.fw-dropdown-list-heading {
    position: sticky;
    z-index: 1;
    top: 0;
    padding: var(--space-2) var(--space-3);
    font: var(--type-label-sm);
    color: var(--color-text-muted);
    background: var(--fw-dropdown-list-bg, var(--color-bg-field));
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

.fw-dropdown-list:not(.fw-dropdown-list-multiple) .fw-dropdown-list-chosen .fw-dropdown-list-label {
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

.fw-dropdown-list-box {
    --fw-dropdown-list-box-fill: var(--color-bg-accent-selected);

    display: grid;
    flex: none;
    place-items: center;
    box-sizing: content-box;
    width: var(--size-icon-sm);
    height: var(--size-icon-sm);
    color: var(--color-icon-default-selected);
    border: var(--border-width-2) solid var(--color-border-field-strong);
    border-radius: var(--radius-sm);
}

.fw-dropdown-list-box-check {
    clip-path: inset(0 100% 0 0);
}

.fw-dropdown-list-option:not(.fw-dropdown-list-disabled, .fw-dropdown-list-ticked):is(:hover, .fw-dropdown-list-active) .fw-dropdown-list-box {
    border-color: var(--color-border-field-strong-hover);
}

.fw-dropdown-list-ticked {
    .fw-dropdown-list-box {
        background: var(--fw-dropdown-list-box-fill);
        border-color: var(--fw-dropdown-list-box-fill);
    }

    .fw-dropdown-list-box-check {
        clip-path: inset(0);
    }
}

.fw-dropdown-list-preview .fw-dropdown-list-box {
    color: var(--fw-dropdown-list-box-fill);
    background: transparent;
    border-color: var(--fw-dropdown-list-box-fill);
}

.fw-dropdown-list-preview:not(.fw-dropdown-list-ticked) .fw-dropdown-list-box {
    background: color-mix(in srgb, var(--fw-dropdown-list-box-fill) 20%, transparent);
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

    .fw-dropdown-list-box {
        transition:
            background-color var(--motion-duration-fast) var(--motion-easing-standard),
            border-color var(--motion-duration-fast) var(--motion-easing-standard);
    }

    .fw-dropdown-list-box-check {
        transition: clip-path var(--motion-duration-fast) var(--motion-easing-enter);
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

    .fw-dropdown-list-body:has(> .fw-dropdown-list-options:focus-visible) {
        outline-color: Highlight;
    }

    .fw-dropdown-list-box {
        forced-color-adjust: none;
        color: HighlightText;
        border-color: CanvasText;
    }

    .fw-dropdown-list-ticked .fw-dropdown-list-box {
        background: Highlight;
        border-color: Highlight;
    }

    .fw-dropdown-list-active .fw-dropdown-list-box,
    .fw-dropdown-list-option:hover .fw-dropdown-list-box {
        color: Highlight;
        border-color: HighlightText;
    }

    .fw-dropdown-list-active.fw-dropdown-list-ticked .fw-dropdown-list-box,
    .fw-dropdown-list-option.fw-dropdown-list-ticked:hover .fw-dropdown-list-box {
        background: HighlightText;
        border-color: HighlightText;
    }

    .fw-dropdown-list-preview .fw-dropdown-list-box,
    .fw-dropdown-list-preview:not(.fw-dropdown-list-ticked) .fw-dropdown-list-box {
        color: CanvasText;
        background: transparent;
        border-color: CanvasText;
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
