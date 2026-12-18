# FwTable

A data table: column headers in the caption style, rows with a line between them, alignment per column, an optional totals row and a full-width row under a row for a message. Cells can hold components (avatar, buttons, inputs, tooltip). For the Urenlijst, the Uitschrijflijst and the travel cost and default break tables in the settings.

Built from spec: [Felixworks Sync PoC](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwTable`, version 1797424809-53dd.

It replaces the Urenlijst table (`TimeTable.vue`, `PlacementInTimesheetsPosting.vue`, `.table-container` in `_timesheets.scss`) and `.white-card-table` (`_components.scss`).

## Use

```vue
<FwCard :title="event.name">
    <FwTable
        :caption="t('hours.tableCaption', [event.name])"
        :columns="[
            { key: 'name', label: t('hours.employee') },
            { key: 'start', label: t('hours.start') },
            { key: 'hours', label: t('hours.worked'), align: 'end' },
            { key: 'amount', label: t('hours.amount'), align: 'end' },
            { key: 'actions', label: t('common.actions'), align: 'end', hideLabel: true },
        ]"
        :rows="placements"
        :totals="{ name: t('hours.total'), hours: '42,5', amount: '€ 1.094,60' }"
        :empty-title="t('hours.emptyTitle')"
        :skeleton="loading"
        sticky-first-column
    >
        <template #cell-name="{ row }">
            <FwAvatar :name="row.name" size="sm" /> {{ row.name }}
        </template>
        <template #cell-start="{ row, value }">
            <FwButton variant="text" :label="value" @click="editStart(row)" />
        </template>
        <template #cell-actions="{ row }">
            <FwButton variant="clear" icon-left="pencil-simple" :aria-label="t('common.edit')" @click="edit(row)" />
        </template>
        <template #details="{ row }">
            <FwNotice v-if="row.rejection" variant="info">{{ row.rejection }}</FwNotice>
        </template>
    </FwTable>
</FwCard>
```

- **Columns:** `key` (the field and the slot name), `label`, `align` (`end` for amounts: tabular figures), `width`, `hideLabel` (read, not shown: a checkbox or actions column) and `rowHeader` (default: the first column).
- **Cells:** `row[key]` as text, or the `cell-<key>` slot with `row`, `value` and `index`. `header-<key>` and `total-<key>` work the same way.
- **Totals:** `totals` by column key, in a `<tfoot>`, in `font-weight-medium` with a 2px line (`border-width-2`) above it.
- **Details:** the `details` slot is a full-width row under a row, drawn only where the slot renders something. While the table scrolls sideways it stays in view, as wide as the visible part.
- **Row lines:** `rowLines` (default `true`) draws a line under the header and between rows. `false` takes those away but keeps the default padding and the totals line, for the Urenlijst. A details row follows it: never a line between a row and its details row.
- **Compact:** no lines (not even above the totals) and less space, for a short table in a card. With `compact`, `rowLines` changes nothing.
- **Scroll:** the root scrolls sideways when the columns don't fit, and is then focusable for the arrow keys. `stickyFirstColumn` keeps the first column in place; set `--fw-table-surface` when the table is not on `color-bg-card` (default).
- **Dark:** no prop. On the Blue theme the card is dark and the table follows.
- **Skeleton and empty:** `skeleton` keeps the headers and shows `skeletonRows` rows of skeleton lines; with no rows, `emptyTitle` and `emptyDescription` show an FwEmptyState under the headers (or the `empty` slot).

Other attributes go to the root `<div>`.

## Differences from the spec

None.

## Differences from the app

- The table and its dark card are separate: FwCard (or any surface) around FwTable.
- A line between every row, `type-caption` headers in `color-text-muted` and `type-body-md` cells.
- Editable cells become an FwButton `variant="text"` in a cell slot, so they are real buttons with focus and a name.
- The rejection notice is the `details` slot instead of `<td colspan="100%"><div class="alert">`.
- `.white-card-table` is `compact`.
- `.table-borderless` with `.table-border` on the totals row is `:row-lines="false"`.
