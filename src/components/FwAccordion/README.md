# FwAccordion

A section with a heading that shows or hides its content: one day in Urenlijsten or Planning ("Dinsdag 10 september"), a status group inside that day ("Te verwerken", `size="sm"`), or a block such as Briefing and Dresscode in a modal. Each FwAccordion opens and closes on its own; stack them for a list of days.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwAccordion`, version 1796639399-fff1; `size` and the `after` and `actions` slots from version 1796813464-48ad (the old design system's FwExpandToggle with its panel, brought to this system's tokens). It replaces the app's Bootstrap accordion markup and `utility/CollapseWrap.vue`.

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
- `size="sm"`: a group inside a section, such as a status group in a day: a `type-label-md` heading, a 32px button and a 16px caret.
- The `after` slot sits right after the heading (a help tooltip), the `actions` slot at the end of the row (icon buttons for the whole group). Both are outside the button, so they don't toggle it; both are left out while loading.

```vue
<FwAccordion v-model:expanded="open.toProcess" size="sm" :heading-level="3" :label="t('hours.toProcess')">
    <template #after><FwTooltip icon="question" size="sm" :label="t('hours.toProcessHelpLabel')" :text="t('hours.toProcessHelp')" /></template>
    <template #actions><FwButton variant="text" size="sm" icon-left="paper-plane-tilt" :aria-label="t('hours.sendAll')" @click="sendAll" /></template>
    …
</FwAccordion>
```
- Closed content is `display: none`: nothing in it can be reached or read out.

## Look

A heading-sized text button (`type-heading-sm`, `color-text-default`) with a caret after it that turns over when open. Hover: `color-bg-default-hover`; a negative start margin keeps the text on the content edge. As in the app's accordion, the caret turns counter-clockwise over `motion-duration-fast` and the content slides open with Bootstrap's Collapse over `motion-duration-md`, only with motion allowed.

## Accessibility

A real heading holding a `<button>` with `aria-expanded` and `aria-controls`; the content is a `region` named by the button. The caret is decorative.

## Skeleton

`skeleton`: the heading as a `type-heading-sm` line and a 24px square (`sm`: a `label-md` line and a 16px square), `aria-busy`, nothing to click. The content slot still renders, so its own skeletons show under it.

## Differences from the spec

None.
