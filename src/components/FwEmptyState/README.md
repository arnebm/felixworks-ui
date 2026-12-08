# FwEmptyState

What a list or table shows when it has nothing to show: a short title that says what is missing, a line on why or what to do, an optional icon and one or two actions that fix it. From the FW-870 boards: "Nog geen aanwezige medewerkers" on the Uitschrijflijst and "Geen uren gevonden" in Urenlijsten.

Built from: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) `components/FwEmptyState`, version 1796739974-222b.

## Use

```vue
<FwEmptyState
    v-if="!present.length"
    :title="t('registration.out.emptyTitle')"
    :description="t('registration.out.emptyText')"
/>

<FwEmptyState v-if="!hours.length" icon="magnifying-glass" :title="t('hours.noResults')" :description="t('hours.noResultsText')">
    <template #actions>
        <FwButton variant="secondary" :label="t('filters.clear')" @click="clearFilters" />
    </template>
</FwEmptyState>

<!-- inside a card or table that already has its own surface -->
<FwEmptyState surface="none" :title="t('hours.noResults')" />
```

| Prop | Default | |
| --- | --- | --- |
| `title` | required | What is missing, in a few words (translated). |
| `description` | | One sentence on why, or what to do to fill it. |
| `icon` | | A Phosphor name, shown above the title (FwIcon `md`, 24px, in `color-icon-default`). Leave it out for a quiet state inside a page. |
| `surface` | `'card'` | `card`: its own box (`color-bg-card`, a `border-width-1` border in `color-border-default`, `radius-md`, padding `space-12` `space-6`), for an empty list on the wall. `none`: no box, padding `space-8` top and bottom, for inside a card or table that already has one. |
| `headingLevel` | | `2` to `6`: the title becomes that heading, when the empty state stands in for a section. Without it the title is a `<p>`. Another value warns in development and falls back to a `<p>`. |

| Slot | |
| --- | --- |
| `description` | In place of the `description` prop, for text with a link in it. |
| `actions` | One or two FwButtons that fix the empty state: "Filters wissen", "Medewerker toevoegen". |

Other attributes go to the root `<div>`. The parts are centred with `space-2` between them and `space-4` above the actions; the text is at most 50ch wide. The title is `type-label-md` in `color-text-default`, the description `type-body-sm` in `color-text-muted`. The description and actions wrappers render only when there is something in them.

## Accessibility

- Plain text, no live region of its own. When it replaces results after a filter or search change, the app announces it: put it in the region the results are announced in (`aria-live="polite"`), or move focus to the filter.
- The icon is decorative (`aria-hidden="true"`): the title carries the meaning.
- In forced-colors mode the `card` box keeps a `CanvasText` border, so it stays visible.

## Skeleton

None, so no `skeleton` prop: an empty state is a result. It shows only once the data has loaded and turned out empty; while the data loads, the list or table shows its own skeleton.

## Differences from the spec

- A dev warning for a `headingLevel` outside 2 to 6 (the title is then a `<p>`).
- A `@media (forced-colors: active)` border on the `card` box, so it stays visible when the fill is dropped.
