# FwSegmentedControl

A pill-shaped switch for one choice out of 2 to 4 short options, such as Alle / Open / Gevuld or Dag / Week / Maand: a thumb slides to the chosen segment, and a pick changes the page at once.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwSegmentedControl`, version 1796650833-ce61 (the old design system's FwSegmentedControl, brought to this system's tokens and to the look of FwPeriodNavigator's Dag / Week / Maand switch). It replaces the app's `.btn-group` of `btn-check` radios and the Dag / Week / Maand router links on Planning.

More than 4 options or long labels: FwSelect. Panels or pages with an underline: FwTabToggle. A choice in a form that is saved later: FwRadio.

## Use

```vue
<FwSegmentedControl v-model="filter" :aria-label="t('timeTable.filter')" :options="[
    { value: 'all', label: t('timeTable.filters.all') },
    { value: 'open', label: t('timeTable.filters.open') },
    { value: 'filled', label: t('timeTable.filters.filled') },
]" />

<!-- in a form -->
<FwSegmentedControl v-model="period" :label="t('planning.period')" required full-width :options="options" />

<!-- icons only: the label is the name and the tooltip -->
<FwSegmentedControl v-model="view" :aria-label="t('events.view')" :options="[
    { value: 'list', icon: 'list', label: t('events.list'), iconOnly: true },
    { value: 'calendar', icon: 'calendar-blank', label: t('events.calendar'), iconOnly: true },
]" />
```

- `v-model` is the chosen `value` (string or number), or `null` while none is chosen. `change` fires when the user picks.
- `options`: `{ value, label, icon?, iconOnly?, disabled? }`, 2 to 4.
- `label`, `required`, `optionalLabel`, `helperText`, `error` + `errorText` for use in a form, as FwInput; without `label`, pass `ariaLabel`.
- `size` `md` (40px track) or `sm` (32px), `surface` `page` or `card`, `fullWidth`, `disabled`, `loading` + `loadingLabel` (a spinner in the chosen segment, picks are ignored).

## Accessibility

Native radios in a `role="radiogroup"`, hidden inside their segment (the segment is the radio's `<label>`): one Tab stop, the arrow keys move and choose, wrapping and skipping disabled segments. The group is named by `label` or `ariaLabel`, with `aria-describedby`, `aria-invalid`, `aria-required` and `aria-busy` while loading. An icon-only segment is named by its `label`, also its `title`. Forced colours: a `CanvasText` border on the track, the chosen segment in `Highlight`.

## Skeleton

`skeleton`: the track with a pill per option, and the label and helper lines, as FwField. `aria-busy`, nothing to click.

## Differences from the spec

None.
