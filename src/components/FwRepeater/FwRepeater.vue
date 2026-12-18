<template>
    <div
        ref="root"
        class="fw-repeater"
        :class="{ 'fw-repeater-compact': compact, 'fw-repeater-no-remove': compact && !canRemove }"
        role="group"
        :aria-label="label"
        :aria-describedby="hasListError ? listErrorId : undefined"
        :aria-busy="skeleton ? 'true' : undefined"
        :style="{ '--fw-repeater-columns': gridColumns }"
        tabindex="-1"
    >
        <div
            v-if="columns?.length"
            class="fw-repeater-head"
            aria-hidden="true"
        >
            <span
                v-for="column in columns"
                :key="column.key"
                class="fw-repeater-heading"
            >{{ column.label }}</span>
        </div>

        <div
            v-if="skeleton"
            class="fw-repeater-rows"
        >
            <div
                v-for="n in skeletonRows"
                :key="n"
                class="fw-repeater-line"
            >
                <FwSkeleton
                    v-for="c in columnCount"
                    :key="c"
                    shape="rect"
                    radius="md"
                    height="var(--size-control-md)"
                />
            </div>
        </div>

        <div
            v-else
            class="fw-repeater-rows"
        >
            <div
                v-for="(row, index) in rows"
                :key="keyOf(row)"
                class="fw-repeater-row"
                role="group"
                :aria-label="labelOf(index)"
                :aria-describedby="rowErrors?.[index] ? `${uid}-row-${index}-error` : undefined"
                :data-fw-repeater-row="index"
            >
                <div class="fw-repeater-line">
                    <slot
                        name="row"
                        :row="row"
                        :index="index"
                        :disabled="disabled"
                    />
                    <FwButton
                        v-if="canRemove"
                        class="fw-repeater-remove"
                        variant="clear"
                        :size="compact ? 'sm' : 'md'"
                        icon-left="trash"
                        :aria-label="removeLabel(index)"
                        @click="remove(index)"
                    />
                </div>
                <div aria-live="polite">
                    <p
                        v-if="rowErrors?.[index]"
                        :id="`${uid}-row-${index}-error`"
                        class="fw-repeater-error"
                    >
                        <FwIcon
                            class="fw-repeater-error-icon"
                            name="warning"
                            weight="bold"
                            size="sm"
                        />
                        <span>{{ rowErrors[index] }}</span>
                    </p>
                </div>
            </div>
            <div
                v-if="slots.fixed"
                class="fw-repeater-row fw-repeater-fixed"
                role="group"
                :aria-label="fixedLabel || undefined"
            >
                <div class="fw-repeater-line">
                    <slot
                        name="fixed"
                        :disabled="disabled"
                    />
                </div>
            </div>
        </div>

        <div
            v-if="!skeleton"
            aria-live="polite"
        >
            <p
                v-if="hasListError"
                :id="listErrorId"
                class="fw-repeater-error fw-repeater-list-error"
            >
                <FwIcon
                    class="fw-repeater-error-icon"
                    name="warning"
                    weight="bold"
                    size="sm"
                />
                <span>{{ errorText }}</span>
            </p>
        </div>

        <div
            v-if="skeleton || canAdd"
            ref="addWrap"
            class="fw-repeater-add"
            :class="{ 'fw-repeater-add-after-error': hasListError && !skeleton }"
        >
            <template v-if="compact">
                <span
                    v-if="skeleton"
                    class="fw-repeater-add-skeleton"
                >
                    <FwSkeleton
                        type="label-sm"
                        width="9rem"
                    />
                </span>
                <FwButton
                    v-else
                    variant="text"
                    size="sm"
                    icon-left="plus"
                    :label="addLabel"
                    @click="add"
                />
            </template>
            <FwAddButton
                v-else
                :label="addLabel"
                :skeleton="skeleton"
                @click="add"
            />
        </div>
    </div>
</template>

<script lang="ts" setup generic="T extends object">
import { computed, nextTick, useId, useTemplateRef, watchEffect } from 'vue'
import FwAddButton from '../FwAddButton/FwAddButton.vue'
import FwButton from '../FwButton/FwButton.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'

import type { FwRepeaterProps } from './FwRepeater.types'

const props = withDefaults(defineProps<FwRepeaterProps<T>>(), {
    columns: undefined,
    density: 'default',
    disabled: false,
    errorText: '',
    fixedLabel: '',
    max: undefined,
    min: 0,
    modelValue: () => [],
    rowErrors: undefined,
    rowKey: 'id',
    rowLabel: undefined,
    skeleton: false,
    skeletonRows: 2,
})

const emit = defineEmits<{
    /** A row was added. */
    add: [row: T]
    /** A row was removed. */
    remove: [row: T, index: number]
    /** The rows after an add or a remove. */
    'update:modelValue': [rows: T[]]
}>()

const slots = defineSlots<{
    /** A last row that is always there and can't be removed. */
    fixed?(props: { disabled: boolean }): unknown
    /** The fields of one row, one element per column. */
    row?(props: { disabled: boolean, index: number, row: T }): unknown
}>()

const uid = useId()
const listErrorId = `${uid}-error`
const root = useTemplateRef<HTMLElement>('root')
const addWrap = useTemplateRef<HTMLElement>('addWrap')

const rows = computed(() => props.modelValue)
const compact = computed(() => props.density === 'compact')
const columnCount = computed(() => props.columns?.length || 1)
const gridColumns = computed(() => props.columns?.length
    ? props.columns.map(column => column.width ?? 'minmax(0, 1fr)').join(' ')
    : 'minmax(0, 1fr)')
const hasListError = computed(() => Boolean(props.errorText))
const canRemove = computed(() => !props.disabled && rows.value.length > props.min)
const canAdd = computed(() => !props.disabled && (props.max === undefined || rows.value.length < props.max))

// Rows without a key of their own get one, kept as long as the row object lives.
const ownKeys = new WeakMap<object, number>()
let nextOwnKey = 0

function keyOf(row: T): number | string {
    if (typeof props.rowKey === 'function') return props.rowKey(row)
    const value = (row as Record<string, unknown>)[props.rowKey]
    if (typeof value === 'string' || typeof value === 'number') return value
    if (!ownKeys.has(row)) ownKeys.set(row, nextOwnKey++)
    return `fw-repeater-${ownKeys.get(row)}`
}

function labelOf(index: number): string {
    return props.rowLabel ? props.rowLabel(index) : `${props.label} ${index + 1}`
}

const focusable = 'input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])'

function focusRow(index: number): boolean {
    const row = root.value?.querySelector<HTMLElement>(`[data-fw-repeater-row="${index}"]`)
    const target = row?.querySelector<HTMLElement>(focusable)
    target?.focus()
    return Boolean(target)
}

function focusAdd(): boolean {
    const button = addWrap.value?.querySelector<HTMLElement>('button')
    button?.focus()
    return Boolean(button)
}

async function add() {
    if (!canAdd.value) return
    const row = props.createRow()
    const index = rows.value.length
    emit('update:modelValue', [...rows.value, row])
    emit('add', row)
    await nextTick()
    focusRow(index)
}

async function remove(index: number) {
    if (!canRemove.value) return
    const row = rows.value[index]
    emit('update:modelValue', rows.value.filter((_, i) => i !== index))
    emit('remove', row, index)
    await nextTick()
    if (index > 0 && focusRow(index - 1)) return
    if (focusAdd()) return
    if (focusRow(0)) return
    root.value?.focus()
}

watchEffect(() => {
    if (isDev() && props.max !== undefined && props.min > props.max) {
        console.warn(`[FwRepeater] min (${props.min}) is larger than max (${props.max}).`)
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-repeater {
    --fw-repeater-remove: var(--size-control-md);

    min-width: 0;

    &:focus {
        outline: none;
    }
}

.fw-repeater-head,
.fw-repeater-line {
    display: grid;
    grid-template-columns: var(--fw-repeater-columns) var(--fw-repeater-remove);
    gap: var(--space-3);
    align-items: center;
}

.fw-repeater-head {
    margin-bottom: var(--space-2);
}

.fw-repeater-heading {
    min-width: 0;
    font: var(--type-caption);
    color: var(--color-text-muted);
}

.fw-repeater-rows {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
}

.fw-repeater-line > * {
    min-width: 0;
}

.fw-repeater-remove {
    grid-column: -2;
}

.fw-repeater-error {
    display: flex;
    gap: var(--space-1);
    align-items: flex-start;
    margin: var(--space-1) 0 0;
    font: var(--type-body-sm);
    color: var(--color-text-danger);
}

.fw-repeater-list-error {
    margin-top: var(--space-3);
}

.fw-repeater-error-icon {
    flex: none;
    margin-top: calc((var(--type-body-sm-line-height) - var(--size-icon-sm)) / 2);
    color: var(--color-icon-danger);
}

.fw-repeater-add {
    margin-top: var(--space-4);
}

// Compact: tighter rows, a small remove column only while a row can be removed, a small text button to add.
.fw-repeater-compact {
    --fw-repeater-remove: var(--size-control-sm);

    .fw-repeater-rows {
        gap: var(--space-2);
    }

    .fw-repeater-add {
        display: flex;
        justify-content: flex-start;
        margin-top: var(--space-3);
    }

    .fw-repeater-add-after-error {
        margin-top: var(--space-2);
    }
}

// At `min` (or disabled) there's nothing to remove: no remove track, the fields use the full width.
.fw-repeater-no-remove {
    .fw-repeater-head,
    .fw-repeater-line {
        grid-template-columns: var(--fw-repeater-columns);
    }
}

.fw-repeater-add-skeleton {
    display: inline-flex;
    align-items: center;
    height: var(--size-control-sm);
}
</style>
