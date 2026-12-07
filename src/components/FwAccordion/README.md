# FwAccordion

A section with a heading that shows or hides its content: one day in Urenlijsten or Planning ("Dinsdag 10 september"), or a block such as Briefing and Dresscode in a modal. Each FwAccordion opens and closes on its own; stack them for a list of days.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwAccordion`, version 1796639399-fff1 (the old design system's FwExpandToggle with its panel, brought to this system's tokens). It replaces the app's Bootstrap accordion markup and `utility/CollapseWrap.vue`.

## Use

```vue
<FwAccordion v-for="day in days" :key="day.date" v-model:expanded="open[day.date]" :label="formatDay(day.date)">
    <TimeTable v-for="event in day.events" :key="event.id" :event="event" />
</FwAccordion>

<FwAccordion v-model:expanded="briefingOpen" :label="t('event.briefing')" :heading-level="3">…</FwAccordion>
```

- `v-model:expanded` opens and closes it, also from outside ("Alles uitklappen"). Default closed.
- `headingLevel` (2 to 6, default 2) sets the heading around the button.
- The `label` slot replaces `label`, e.g. a date with a count.
- Closed content is `display: none`: nothing in it can be reached or read out.

## Look

A heading-sized text button (`type-heading-sm`, `color-text-default`) with a caret after it that turns over when open. Hover: `color-bg-default-hover`; a negative start margin keeps the text on the content edge. As in the app's accordion, the caret turns counter-clockwise over `motion-duration-fast` and the content slides open with Bootstrap's Collapse over `motion-duration-md`, only with motion allowed.

## Accessibility

A real heading holding a `<button>` with `aria-expanded` and `aria-controls`; the content is a `region` named by the button. The caret is decorative.

## Skeleton

`skeleton`: the heading as a `type-heading-sm` line and a 24px square, `aria-busy`, nothing to click. The content slot still renders, so its own skeletons show under it.

## Differences from the spec

None.
