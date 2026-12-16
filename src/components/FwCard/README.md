# FwCard

The box that groups related content on a page: settings blocks, the client detail, the In-/Uitschrijflijst workplace groups and the Urenlijst events. An optional header with a title and actions on the right, and a body that stacks its content with an even gap.

Built from spec: [Felixworks Sync PoC](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwCard`, version 1797419472-9803.

It replaces the app's `.white-card` (`InvoiceSettings.vue`, backoffice `Client.vue`), the workplace `.card` in `CheckInList.vue` and the Urenlijst `.table-container` (`_timesheets.scss`).

## Use

```vue
<FwCard :title="client.name">
    <template #actions>
        <FwButton variant="clear" icon-left="pencil-simple" :aria-label="t('common.edit')" @click="edit" />
    </template>
    <p>…</p>
    <FwDivider />
    <p>…</p>
</FwCard>

<!-- a closed event in the Urenlijst -->
<FwCard :title="event.name" :heading-level="3" disabled>…</FwCard>

<!-- while the client loads: the body's fields show their own skeleton -->
<FwCard :title="client?.name" :skeleton="loading">…</FwCard>
```

- **Title:** a real heading, `<h2>` by default. Set `headingLevel` (2–6) to fit the page.
- **Sections:** put an FwDivider between them in the body; the body's `space-4` gap is the space around it. `divided` puts one between the header and the body.
- **Dark:** there is no dark prop. On the Blue theme (`data-theme="blue"`) the card is dark through `color-bg-card`, like the old `.table-container` on the blue wall.
- **`disabled`:** only the grey look (`color-bg-muted`). Disable the controls inside yourself and say why in the content ("Afgesloten").
- **`skeleton`:** the title becomes a `heading-sm` skeleton line, the actions are hidden and the root gets `aria-busy`. The body stays, so its content shows its own skeleton.

Other attributes go to the root `<div>`. No border and no shadow, like the app's cards.

## Differences from the spec

None.

## Differences from the app

- Radius `radius-lg` (16px) for every card: the app has 20px (`.white-card`), 10px (workplace card) and 1rem (`.table-container`).
- Padding `space-8` / `space-6` (32 / 24px): the app has `2rem 1.25rem` and `2rem`.
- Disabled grey `color-bg-muted` (`#dde2e6`) instead of `#e5e5e5`.
