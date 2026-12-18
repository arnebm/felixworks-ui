# FwRepeater

A list of rows with fields that people add and remove: travel cost rules, the default break ladder, breaks (Van–Tot). Optional column headers, a remove button per row, FwAddButton under the list, errors per row and for the whole list.

Built from spec: [Felixworks Sync PoC](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwRepeater`, version 1797425850-0645.

It replaces the `flex-table` in `DeclarationRulesModal.vue` and the break rows in the settings.

## Use

```vue
<FwRepeater
    v-model="rules"
    :label="t('travelCosts.rules')"
    :columns="[
        { key: 'type', label: t('travelCosts.type'), width: '2fr' },
        { key: 'rate', label: t('travelCosts.ratePer') },
        { key: 'max', label: t('travelCosts.maxAmount') },
    ]"
    :create-row="() => ({ id: crypto.randomUUID(), type: null, rate: null, max: null })"
    :add-label="t('travelCosts.add')"
    :row-label="i => t('travelCosts.rule', [i + 1])"
    :remove-label="i => t('travelCosts.removeRule', [i + 1])"
    :row-errors="ruleErrors"
    :error-text="overlapError"
    :disabled="!differFromClient"
>
    <template #row="{ row, disabled }">
        <FwSelect v-model="row.type" surface="card" :aria-label="t('travelCosts.type')" :options="types" :disabled="disabled" />
        <FwInput v-model="row.rate" surface="card" :aria-label="t('travelCosts.ratePer')" prefix="€" :disabled="disabled" />
        <FwInput v-model="row.max" surface="card" :aria-label="t('travelCosts.maxAmount')" :disabled="disabled" />
    </template>
</FwRepeater>
```

- **Rows:** `v-model` is the list. FwRepeater adds (`createRow`) and removes rows; the `row` slot (`{ row, index, disabled }`) changes a row's fields, one element per column.
- **Surface:** the fields in the slots keep their own `surface`: pass `surface="card"` to FwInput, FwSelect and FwTimePicker when the repeater sits on a card (a modal or FwCard).
- **Columns:** `columns` gives the headers and the grid (`width` is a grid track, `1fr` by default). The headers are visual only, so name every field (`ariaLabel`).
- **Limits:** `min` hides the remove buttons at the minimum (with `min` 1 the last row stays); `max` hides the add button at the maximum.
- **Errors:** `rowErrors` (by index) under each row, `errorText` under the list, both linked with `aria-describedby` and announced politely.
- **Fixed last row:** the `fixed` slot, named by `fixedLabel`, with no remove button ("Diensten langer dan 9 uur").
- **Disabled:** no add or remove, and the slots get `disabled`. To show the parent's setting, pass the parent's rows as `v-model` while it's on.
- **Focus:** after adding, the first field of the new row; after removing, the first field of the row above, or the add button when the first row was removed.
- **Skeleton:** the headers stay, `skeletonRows` rows of field-sized blocks and FwAddButton's skeleton.
- **Keys:** rows are kept apart by `rowKey` (`'id'` by default, or a function); rows without one get a key of their own.

FwRepeater is a generic component: the slot's `row` has the type of your rows.

## Density

`density` sets how much room the repeater takes. Props, events and slots are the same in both.

| | `default` | `compact` |
| --- | --- | --- |
| Use it for | Settings ladders in modals and cards: travel cost rules, standard breaks | Popovers and other narrow forms where there's mostly one row: break times (van–tot) in a 380px FwPopover |
| Add | FwAddButton, full width, `space-4` under the rows | FwButton `text`, `sm`, with a plus icon and `addLabel`, left-aligned, `space-3` under the rows (`space-2` under a list error) |
| Remove | A `size-control-md` column on every row; at `min` the column stays, empty | FwButton `clear`, `sm`, in a `size-control-sm` column, only while there are more rows than `min`. At `min` (and when `disabled`) there is no remove column and the fields use the full width; it comes back on every row as soon as a row is added |
| Row gap | `space-3` | `space-2` |
| Skeleton | FwAddButton's skeleton | A text-button skeleton (`sm`) |

The header (`columns`) follows the same grid, so it has no remove track at `min` either. Errors look and sit the same in both. Focus follows the same rules: after the remove column appears or disappears, focus still goes to the new row's first field, the row above or the add button.

```vue
<FwPopover v-model:open="open" :title="t('breaks.title')">
    <FwRepeater v-model="breaks" density="compact" :min="1" :label="t('breaks.title')" :columns="[{ key: 'start', label: t('breaks.from') }, { key: 'end', label: t('breaks.to') }]" :create-row="newBreak" :add-label="t('breaks.add')" :remove-label="i => t('breaks.remove', [i + 1])">
        <template #row="{ row, index }">
            <FwTimePicker v-model="row.start" surface="card" :aria-label="t('breaks.fromN', [index + 1])" … />
            <FwTimePicker v-model="row.end" surface="card" :aria-label="t('breaks.toN', [index + 1])" … />
        </template>
    </FwRepeater>
</FwPopover>
```

## Differences from the spec

None.

## Differences from the app

- A grid instead of the `flex-table` with `role="table"`: rows are named groups, and the trash button has a name.
- One `v-model` list instead of existing and new rules in two lists.
- FwAddButton instead of `btn btn-dotted`.
- Focus moves after adding and removing.
