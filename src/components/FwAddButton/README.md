# FwAddButton

The full-width row at the end of a list that adds an item to it: "Nieuwe locatie", "Werkadres manager toevoegen", "Tarief toevoegen". A bold plus and the label at the start, in an outlined row 48px high.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwAddButton`, version 1796657104-3f2a, rebuilt from the [old Felixworks design system](https://claude.ai/artifact/88rPANmhLE7giGajJbHE55)'s FwAddButton.

## Use

```vue
<FwAddButton :label="t('backoffice.newLocation')" @click="openCreateLocationModal" />
<FwAddButton :label="t('rates.add')" :loading="saving" :loading-label="t('states.adding')" @click="addRate" />

<!-- while the list loads -->
<FwAddButton skeleton :label="t('backoffice.newLocation')" />
```

- Once per list, after the last item, for "add one more". The main action of a page is FwButton `primary`; an outlined button elsewhere is FwButton `outline`.
- A thin wrapper around FwButton `outline` `block`: hover, focus, disabled, loading and forced colours are FwButton's.
- `icon` (default `plus`): change it only when the action is not "add".
- A long label wraps next to the icon, which stays on the first line.

## Accessibility

- A native `<button>`, named by its visible label; the icon is decorative.
- 48px high and full width, above the 24px and 44px target sizes.
- Loading keeps focus and the name; `loadingLabel` is read out.

## Skeleton

`skeleton`: a skeleton rect in the row's size (full width, 48px, `radius-md`). `aria-busy`, nothing to click or focus.

## Differences from the spec

None.
