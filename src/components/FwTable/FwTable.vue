<template>
    <div
        ref="root"
        class="fw-table"
        :class="{
            'fw-table-compact': compact,
            'fw-table-no-row-lines': !rowLines,
            'fw-table-sticky': stickyFirstColumn,
            'fw-table-scrolled': scrolled,
        }"
        role="region"
        :aria-labelledby="captionId"
        :aria-busy="skeleton ? 'true' : undefined"
        :tabindex="scrollable ? 0 : undefined"
        :style="visibleWidth ? { '--fw-table-visible': `${visibleWidth}px` } : undefined"
        @scroll="onScroll"
    >
        <table
            ref="table"
            class="fw-table-table"
        >
            <caption
                :id="captionId"
                class="fw-table-caption visually-hidden"
            >
                {{ caption }}
            </caption>
            <colgroup v-if="hasWidths">
                <col
                    v-for="column in columns"
                    :key="column.key"
                    :style="column.width ? { width: column.width } : undefined"
                >
            </colgroup>
            <thead>
                <tr>
                    <th
                        v-for="column in columns"
                        :key="column.key"
                        scope="col"
                        :class="alignClass(column)"
                    >
                        <span :class="{ 'visually-hidden': column.hideLabel }">
                            <slot
                                :name="`header-${column.key}`"
                                :column="column"
                            >
                                {{ column.label }}
                            </slot>
                        </span>
                    </th>
                </tr>
            </thead>
            <tbody v-if="skeleton">
                <tr
                    v-for="n in skeletonRows"
                    :key="n"
                    class="fw-table-row"
                >
                    <td
                        v-for="column in columns"
                        :key="column.key"
                        :class="alignClass(column)"
                    >
                        <FwSkeleton
                            class="fw-table-skeleton"
                            type="body-md"
                            width="60%"
                        />
                    </td>
                </tr>
            </tbody>
            <tbody v-else-if="rows.length">
                <template
                    v-for="(row, index) in rows"
                    :key="keyOf(row, index)"
                >
                    <tr class="fw-table-row">
                        <component
                            :is="isRowHeader(column) ? 'th' : 'td'"
                            v-for="column in columns"
                            :key="column.key"
                            :scope="isRowHeader(column) ? 'row' : undefined"
                            :class="alignClass(column)"
                        >
                            <slot
                                :name="`cell-${column.key}`"
                                :row="row"
                                :value="row[column.key]"
                                :index="index"
                            >
                                {{ text(row[column.key]) }}
                            </slot>
                        </component>
                    </tr>
                    <tr
                        v-if="hasDetails(row, index)"
                        class="fw-table-details"
                    >
                        <td :colspan="columns.length">
                            <div class="fw-table-span">
                                <slot
                                    name="details"
                                    :row="row"
                                    :index="index"
                                />
                            </div>
                        </td>
                    </tr>
                </template>
            </tbody>
            <tbody v-else-if="slots.empty || emptyTitle">
                <tr class="fw-table-empty">
                    <td :colspan="columns.length">
                        <div class="fw-table-span">
                            <slot name="empty">
                                <FwEmptyState
                                    surface="none"
                                    :title="emptyTitle ?? ''"
                                    :description="emptyDescription"
                                />
                            </slot>
                        </div>
                    </td>
                </tr>
            </tbody>
            <tfoot v-if="totals && !skeleton && rows.length">
                <tr class="fw-table-totals">
                    <component
                        :is="isRowHeader(column) ? 'th' : 'td'"
                        v-for="column in columns"
                        :key="column.key"
                        :scope="isRowHeader(column) ? 'row' : undefined"
                        :class="alignClass(column)"
                    >
                        <slot
                            :name="`total-${column.key}`"
                            :value="totals[column.key]"
                        >
                            {{ text(totals[column.key]) }}
                        </slot>
                    </component>
                </tr>
            </tfoot>
        </table>
    </div>
</template>

<script lang="ts" setup>
import { Comment, Fragment, Text, computed, onBeforeUnmount, onMounted, ref, useId, useTemplateRef } from 'vue'
import FwEmptyState from '../FwEmptyState/FwEmptyState.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'

import type { FwTableColumn, FwTableProps, FwTableRow } from './FwTable.types'
import type { VNode } from 'vue'

const props = withDefaults(defineProps<FwTableProps>(), {
    compact: false,
    emptyDescription: undefined,
    emptyTitle: undefined,
    rowKey: 'id',
    rowLines: true,
    rows: () => [],
    skeleton: false,
    skeletonRows: 3,
    stickyFirstColumn: false,
    totals: undefined,
})

const slots = defineSlots<{
    [cell: `cell-${string}`]: ((props: { index: number, row: FwTableRow, value: unknown }) => unknown) | undefined
    [header: `header-${string}`]: ((props: { column: FwTableColumn }) => unknown) | undefined
    [total: `total-${string}`]: ((props: { value: unknown }) => unknown) | undefined
    /** A full-width row under a row, for a message. Shown only where the slot renders something. */
    details?(props: { index: number, row: FwTableRow }): unknown
    /** In place of the empty state. */
    empty?(): unknown
}>()

const captionId = `fw-table-caption-${useId()}`

const hasWidths = computed(() => props.columns.some(column => column.width))

const rowHeaderKey = computed(() => (props.columns.find(column => column.rowHeader) ?? props.columns[0])?.key)

function isRowHeader(column: FwTableColumn): boolean {
    return column.key === rowHeaderKey.value
}

function alignClass(column: FwTableColumn): string | undefined {
    return column.align && column.align !== 'start' ? `fw-table-align-${column.align}` : undefined
}

function keyOf(row: FwTableRow, index: number): PropertyKey {
    if (typeof props.rowKey === 'function') {
        return props.rowKey(row)
    }
    const key = row[props.rowKey]
    return typeof key === 'string' || typeof key === 'number' ? key : index
}

function text(value: unknown): string {
    return value === undefined || value === null ? '' : String(value)
}

// The details row is drawn only when the slot renders something for that row.
function rendersContent(nodes: unknown): boolean {
    if (!Array.isArray(nodes)) {
        return false
    }
    return (nodes as VNode[]).some(node => {
        if (node.type === Comment) {
            return false
        }
        if (node.type === Text) {
            return String(node.children ?? '').trim() !== ''
        }
        if (node.type === Fragment) {
            return rendersContent(node.children)
        }
        return true
    })
}

function hasDetails(row: FwTableRow, index: number): boolean {
    return slots.details ? rendersContent(slots.details({ index, row })) : false
}

// Sideways scrolling: focusable while it scrolls, so keyboard users can scroll it.
const root = useTemplateRef<HTMLElement>('root')
const table = useTemplateRef<HTMLElement>('table')
const scrollable = ref(false)
const scrolled = ref(false)
const visibleWidth = ref<number>()
let observer: ResizeObserver | undefined

function measure(): void {
    if (root.value) {
        scrollable.value = root.value.scrollWidth > root.value.clientWidth
        visibleWidth.value = scrollable.value ? root.value.clientWidth : undefined
    }
}

function onScroll(): void {
    scrolled.value = Math.abs(root.value?.scrollLeft ?? 0) > 0
}

onMounted(() => {
    measure()
    if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(measure)
        if (root.value) {
            observer.observe(root.value)
        }
        if (table.value) {
            observer.observe(table.value)
        }
    }
})

onBeforeUnmount(() => {
    observer?.disconnect()
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-table {
    --fw-table-line: var(--border-width-1) solid var(--color-border-default);
    --fw-table-total-line: var(--border-width-2) solid var(--color-border-default);
    --fw-table-cell-block: var(--space-3);

    // Room for the focus ring of a control in the first or last row, which the scroll container would clip.
    --fw-table-ring-room: calc(var(--focus-ring-width) + var(--focus-ring-offset));

    position: relative;
    padding-block: var(--fw-table-ring-room);
    margin-block: calc(var(--fw-table-ring-room) * -1);
    overflow: auto hidden;
    color: var(--color-text-default);
    scrollbar-color: var(--color-border-default-strong) transparent;

    @include focus-ring;
}

.fw-table-compact {
    --fw-table-line: none;
    --fw-table-total-line: none;
    --fw-table-cell-block: var(--space-2);
}

// No lines under the header or between rows, with the default padding. The totals row keeps its line.
.fw-table-no-row-lines {
    --fw-table-line: none;
}

// The hidden caption sits at the top, so it never makes the scroll container taller.
.fw-table-caption {
    inset-block-start: 0;
    inset-inline-start: 0;
}

// A details or empty row spans the columns but doesn't widen the table. While the table scrolls it stays in view,
// as wide as the visible part, so a message can be read without scrolling.
.fw-table-span {
    position: sticky;
    inset-inline-start: 0;
    width: 0;
    min-width: min(100%, var(--fw-table-visible, 100%));
}

.fw-table-table {
    width: 100%;
    min-width: max-content;
    border-collapse: collapse;
}

.fw-table th,
.fw-table td {
    padding: var(--fw-table-cell-block) var(--space-3);
    text-align: start;
    vertical-align: middle;
}

.fw-table thead th {
    padding-block: var(--space-2);
    font: var(--type-caption);
    color: var(--color-text-muted);
    white-space: nowrap;
    border-bottom: var(--fw-table-line);
}

.fw-table tbody th,
.fw-table tbody td,
.fw-table tfoot th,
.fw-table tfoot td {
    font: var(--type-body-md);
    color: var(--color-text-default);
}

.fw-table tbody tr + .fw-table-row > *,
.fw-table tbody tr + .fw-table-empty > * {
    border-top: var(--fw-table-line);
}

.fw-table .fw-table-details > td {
    padding-top: 0;
}

.fw-table tfoot th,
.fw-table tfoot td {
    font-weight: var(--font-weight-medium);
    border-top: var(--fw-table-total-line);
}

.fw-table tr > :first-child {
    padding-inline-start: 0;
}

.fw-table tr > :last-child {
    padding-inline-end: 0;
}

.fw-table .fw-table-align-end {
    font-variant-numeric: tabular-nums;
    text-align: end;
}

.fw-table .fw-table-align-center {
    text-align: center;
}

.fw-table-align-end .fw-table-skeleton {
    margin-inline-start: auto;
}

.fw-table-align-center .fw-table-skeleton {
    margin-inline: auto;
}

.fw-table-sticky tr:not(.fw-table-details, .fw-table-empty) > :first-child {
    position: sticky;
    inset-inline-start: 0;
    z-index: 1;
    background: var(--fw-table-surface, var(--color-bg-card));
}

.fw-table-sticky.fw-table-scrolled tr:not(.fw-table-details, .fw-table-empty) > :first-child {
    border-inline-end: var(--border-width-1) solid var(--color-border-default);
}

@media (forced-colors: active) {
    .fw-table {
        --fw-table-line: var(--border-width-1) solid CanvasText;
        --fw-table-total-line: var(--border-width-2) solid CanvasText;
    }

    .fw-table-no-row-lines {
        --fw-table-line: none;
    }

    .fw-table-compact {
        --fw-table-line: none;
        --fw-table-total-line: none;
    }
}
</style>
