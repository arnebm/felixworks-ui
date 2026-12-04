# FwStatsBar

A compact row of icon and value stats (total hours, number of employees), with an optional title before them. Use it above a list or table to sum it up, such as the week totals on a timesheet.

Built from: old Felixworks design system FwStatsBar, version 1796371826-542a (code → design). The current [design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) has no FwStatsBar spec yet; design adds it after this is merged.

## Use

```vue
<FwStatsBar :stats="stats" />
<FwStatsBar :title="t('hours.weekTotal', { amount })" :stats="stats" />
<FwStatsBar :stats="stats" skeleton />
```

```ts
const stats = computed<FwStatsBarStat[]>(() => [
    { icon: 'clock', value: displayHours(totalMinutes.value), label: t('hours.total') },
    { icon: 'users', value: employees.value.length, label: t('hours.employees') },
])
```

| Prop | Default | |
| --- | --- | --- |
| `stats` | `[]` | `{ icon, label, value }[]`. `icon` is a Phosphor name (`PhosphorIconName`), `label` says what the value is (translated), `value` is formatted by the app (a string or a number). |
| `title` | | Text before the stats (translated), such as "Week totalen: € 76,50". |
| `skeleton` | `false` | Loading, see below. |

No events or slots. Other attributes (`class`, `data-*`) go to the root `<div>`.

## Look

- `type-body-md` in `font-weight-medium` and `color-text-default`, so it follows the wall; the icons are `md` (24px) in the same colour.
- `space-4` between stats and after the title, `space-2` between an icon and its value.
- On a narrow screen the stats wrap onto the next line (`space-2` between lines); a stat itself never breaks.

## Accessibility

- The stats are a list (`<ul role="list">`; the role keeps the list for VoiceOver, which drops it from a list without bullets), one `<li>` per stat. A screen reader announces the count and reads each item as its label and its value: "Totaal uren, afbeelding, 128:30".
- The label is the icon's accessible name (FwIcon `label`, `role="img"`), so it is in the reading order right before the value.
- Each icon sits in an FwTooltip (placement `bottom`) with the label, because the label isn't printed. Following FwTooltip, a slot trigger with nothing focusable is a keyboard stop itself (`tabindex="0"`, focus ring, `aria-describedby` on the bubble), so every stat is one tab stop. That is deliberate: sighted keyboard users can't see the label any other way (WCAG 2.1.1 and 1.4.13). On focus a screen reader reads the label twice, once as the icon's name and once as the description; that is the cost of using FwTooltip unchanged.
- Considered and dropped: one tab stop for the whole bar (the tooltips would no longer be reachable one by one), and a decorative icon with visually hidden label text (the focused tooltip trigger would have no name).

## Skeleton

The root stays, with `aria-busy="true"`. A FwSkeleton line in `type-body-md` per stat (from `stats`, else 3), each as wide as the icon, the gap and its value (at least 4ch), and one line for the title when `title` is set, as wide as the title. No list, no tooltips, nothing to focus.

## Tokens

`type-body-md`, `font-weight-medium`, `color-text-default`, `space-2`, `space-4`, `size-icon-md`; FwTooltip and FwSkeleton bring their own.

## Differences from the spec

- **Tokens:** the old `--space-16`, `--space-8`, `--font-size-16` and `--line-height-20` are `space-4`, `space-2` and `type-body-md` with `font-weight-medium`; `text-default` is `color-text-default`.
- **Wraps:** the old bar was `inline-flex` with `white-space: nowrap` on the whole row. It is now a wrapping flex row, and only a single stat doesn't break.
- **A list:** the stats are a `<ul>` of `<li>`s instead of loose `<span>`s, so a screen reader announces how many there are and reads them one by one.
- **Title weight:** the old README called the title bold, but it had the same medium weight as the stats; it keeps that weight.
- **`value`** takes a number too, not only a string.
- **Type name:** `FwStatsBarStat` instead of `FwStat`, to follow the library's `<Component><Thing>` naming.
- **Skeleton** is new; the old component had none.
