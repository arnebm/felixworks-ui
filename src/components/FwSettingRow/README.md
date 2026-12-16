# FwSettingRow

One "label: value" row on a settings or detail page, or the heading of a section in a card with an optional edit button. The label is muted on the left, the value on the right.

Built from spec: [Felixworks Sync PoC](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwSettingRow`, version 1797425221-15b6.

It replaces the app's `.item-value` rows (`_components.scss`) in the client settings (`InvoiceSettings.vue`) and the client and location cards in the backoffice (`Client.vue`).

## Use

```vue
<FwCard :title="client.name">
    <FwSettingRow :label="t('invoice.address')" :value="address" />
    <FwSettingRow :label="t('client.contactName')" :value="client.contact_name" />
    <FwSettingRow :label="t('client.surcharges')">
        <FwButton variant="text" :label="t('client.manageSurcharges')" @click="openSurcharges" />
    </FwSettingRow>

    <FwDivider />

    <FwSettingRow
        variant="title"
        :label="t('travelCosts.title')"
        :action-label="t('travelCosts.edit')"
        :note="location.use_parent_declaration_rules ? t('travelCosts.sameAsClient') : undefined"
        @action="openTravelCosts(location)"
    />
</FwCard>
```

- **Row:** `label` muted on the left, `value` right-aligned on the right; it wraps. An empty value (`undefined`, `null`, `''`) shows `emptyValue` (`-` by default) in the muted colour. The default slot takes a component instead (a text button, a badge).
- **Title:** `variant="title"` makes the label a heading (`<h3>` by default, `headingLevel` 2–6). `actionLabel` adds an icon-only FwButton (`actionIcon`, `pencil-simple` by default) named by that label, and `action` is emitted on click. No `actionLabel`, no button.
- **Note:** `note` (or the `note` slot) is an italic muted line under the row, for inherited or missing settings.
- **Skeleton:** a row keeps its label and shows a skeleton line for the value; a title shows a skeleton line for the heading and hides the action and the note.
- **Spacing:** no margin. Put rows in FwCard (or any column with a gap); FwDivider between sections.

Other attributes go to the root `<div>`.

## Differences from the spec

None.

## Differences from the app

- No `margin-bottom`: the card body's gap spaces the rows.
- The title row is always a heading, and the pencil is an FwButton with a required name (the app's `btn btn-clear` has none).
- The inherited text is the `note` instead of a separate `.line` with `<i>`.
- `emptyValue` replaces `value || '-'` in every template.
- A visually hidden colon after the label, so screen readers pause between label and value (the app reads them as one run).
