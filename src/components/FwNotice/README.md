# FwNotice

A short message that stays in place inside a page, a modal or a form: what the person should know before they act. In FW-870 it heads the correction modals: info "Deze uren zijn goedgekeurd, maar nog niet gefactureerd" and warning "Deze uren zijn al gefactureerd".

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwNotice`, version 1796814495-d313.

For a reply to something the person just did, use FwToast; for a field's own problem, the field's `error` and `errorText`; for an empty list, FwEmptyState.

## Use

```vue
<FwNotice variant="warning" :title="t('correction.invoicedTitle')">
    {{ t('correction.invoicedText', { party }) }}
</FwNotice>
```

- `variant`: `info` (default), `warning`, `success` or `danger`. The icon's shape and colour both change, so colour is never the only cue.
- `title`: an optional bold first line that names the situation. The text goes in the default slot and may hold a link.
- `action` slot: one follow-up action under the text, usually an FwButton `text` ("Markeer als afgehandeld" on a rejected time sheet). Keep it to one; a notice is not a dialog.
- `surface`: `page` (default) is a card-coloured box on the page or in a modal; `card` a page-coloured box on a card or panel.
- `role="note"`: read in place, not announced. A message that must be heard when it appears is a toast.
- New tokens: `color-icon-info` (navy `blue.900`; `cyan.400` on the Blue wall) and `color-icon-warning` (`orange.500` in every theme).
- Known gap: the warning icon is 2.1:1 on white in Beige and Coperama, under the 3:1 for icons, chosen to keep one brand orange. The triangle shape and the title carry the meaning, so colour is never the only cue.

## Skeleton

None: a notice never waits for data. Show it once you know it applies.

## Differences from the spec

None.
