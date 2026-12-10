# FwPageHeader

The top of a page: the page title as a heading, an intro text that says what the page is for, and a row of details with icons (location, date, how many are present). Every page with a title can use it; it comes from the FW-870 In-/uitschrijflijst boards.

Built from: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) `components/FwPageHeader`, version 1796739974-222b; full-width description from version 1796895526-582c.

## Use

```vue
<FwBackLink :label="t('event.backToPlanning')" to="/client/planning" />
<FwPageHeader
    :title="t('registration.title')"
    :description="t('registration.intro')"
    :details="[
        { icon: 'signpost', label: t('event.location'), value: event.location },
        { icon: 'clock', label: t('event.date'), value: formatDate(event.date) },
        { icon: 'users', label: t('registration.present'), value: t('registration.presentCount', { count }) },
    ]"
/>

<!-- text with a link in it -->
<FwPageHeader :title="t('hours.title')">
    <template #description>
        {{ t('hours.intro') }} <RouterLink to="/help/hours">{{ t('hours.howItWorks') }}</RouterLink>
    </template>
</FwPageHeader>

<!-- while the page loads -->
<FwPageHeader :title="t('hours.title')" skeleton />
```

| Prop | Default | |
| --- | --- | --- |
| `title` | | The page title (translated), rendered as the page's `<h1>`. Required; optional in the type only so a skeleton can go without it. Warns in development when it is missing outside the skeleton. |
| `description` | | One or two sentences under the title on what the page is for. |
| `details` | `[]` | `FwStatsBarStat[]` (`{ icon, label, value }`), shown with FwStatsBar. `label` names the value for a screen reader and in the tooltip; `value` is what the row shows. |
| `headingLevel` | `1` | `1` to `3`, for a header inside a page that already has an `<h1>`. The look stays the same. |
| `skeleton` | `false` | Loading, see below. |

| Slot | |
| --- | --- |
| `description` | In place of the `description` prop, for text with a link in it. |

No events. Other attributes (`class`, `id`, `data-*`) go to the root `<header>`. The description is only rendered when the prop or the slot is there, FwStatsBar only when `details` has entries. FwBackLink stays its own component, above the header.

## Look

- A column with `space-4` between title, description and details. No padding or surface: the header sits on the wall, in the page's own gutter.
- Title: `type-heading-sm` in `color-text-muted`, a quiet label for where you are; the page's content carries the weight.
- Description: `type-body-md` in `color-text-default`, the full width of the header (no 70ch limit since the FW-870 Sync PoC review). Keep the text short: one or two lines on a desktop.
- Details: FwStatsBar, unchanged.

## Accessibility

- A `<header>` with the title as `<h1>` (or `headingLevel`): one heading, the one a screen reader user jumps to first. Use one `<h1>` per page.
- The details follow FwStatsBar: a list, each icon named by its `label`, each item one tab stop with a tooltip.
- The muted title is above 4.5:1 on every wall and on a card (the spec lists the ratios).

## Skeleton

`skeleton`: the `<header>` stays, with `aria-busy="true"`. A FwSkeleton line in `type-heading-sm` for the title (as wide as `title` in `ch` when given, else 12rem), two `type-body-md` lines for the description (the second at 60%) when `description` is set or a `description` slot is passed, and FwStatsBar's own skeleton for the details (one item per entry in `details`, else 3). No heading, nothing to click or focus.

## Tokens

`type-heading-sm`, `type-body-md`, `color-text-muted`, `color-text-default`, `space-4`; FwStatsBar and FwSkeleton bring their own.

## Differences from the spec

- **`title` in the type:** optional, following the rule that data props a skeleton does not need become optional; it warns in development when it is missing outside the skeleton.
- **Title skeleton width:** uses the library's `skeletonWidth`, so it is the title's length in `ch`, between 4 and 40ch.
