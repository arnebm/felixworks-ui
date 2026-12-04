# FwTabToggle

A row of text tabs with a sliding underline, for switching between views of the same page.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwTabToggle`, version 1796379306-bef2.

## Use

```vue
<FwTabToggle v-model="view" id="checkin" :aria-label="t('checkIn.lists')" :options="[
    { value: 'registered', label: t('checkIn.registerList'), panelId: 'panel-registered' },
    { value: 'unregistered', label: t('checkIn.unregisterList'), panelId: 'panel-unregistered' },
]" />
<section id="panel-registered" role="tabpanel" aria-labelledby="checkin-registered">…</section>

<FwTabToggle :model-value="route.name" layout="start" :aria-label="t('profile.sections')" :options="[
    { value: 'profile', label: t('profile.title'), to: { name: 'profile' } },
    { value: 'documents', label: t('documents.title'), to: { name: 'documents' } },
]" />
```

- **Tabs** (no `to`): `role="tablist"`, arrow keys, Home and End; pair each tab with a `role="tabpanel"` (`panelId`, and the tab id `{id}-{value}` for `aria-labelledby`).
- **Route links** (options with `to`): a `<nav>` of links with `aria-current="page"`, navigating through vue-router. Set `v-model` from the route.
- `layout`: `fill` (equal width, default) or `start` (content width, scrolls sideways when too narrow).
- `skeleton`: while the tabs load, the track with a bar per tab (per option, or 2), in the real height, with `aria-busy`.
- The underline is `color-border-accent-selected` (navy on Beige and Coperama, orange on Blue) and slides between tabs, without motion when reduced motion is on.

## Differences from the spec

- The focus ring sits inside the tab (negative offset): the scrolling list of the `start` layout would clip a ring outside it.
