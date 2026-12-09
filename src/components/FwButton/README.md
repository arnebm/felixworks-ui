# FwButton

The button of Felixworks: eleven variants, two sizes, a link mode, loading and toggle states, and an indicator dot. Renders a `<button>`, or an `<a>` with `href`. Built on Bootstrap's `.btn`.

Built from spec: [old Felixworks design system](https://claude.ai/artifact/88rPANmhLE7giGajJbHE55), `components/FwButton`, version 1796294604-fef3. Tokens: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), version of 2026-12-03. Icon toggle (`pressedTone`): [Felixworks Sync PoC](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), version 1796895526-582c. The `subtle` variant and the `indicator`: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) `components/FwButton`, version 1796806167-64f2 (they replace FwChip, from FW-870).

## Use

```vue
<FwButton :label="t('actions.save')" @click="save" />
<FwButton variant="secondary" :label="t('actions.post')" icon-right="arrow-right" />
<FwButton variant="tertiary" size="sm" icon-left="plus" :aria-label="t('actions.add')" />
<FwButton :label="t('actions.save')" :loading="saving" :loading-label="t('states.saving')" type="submit" />
<FwButton variant="danger" :label="t('actions.delete')" />
<FwButton variant="tertiary" :label="t('actions.filter')" :pressed="open" @click="open = !open" />
<FwButton variant="text" icon-left="heart" pressed-tone="danger" :aria-label="t('actions.favourite')" :pressed="favourite" @click="favourite = !favourite" />
<FwButton :label="t('actions.open')" href="/events" />

<!-- on a card: the Inschrijflijst button of an event (FW-870) -->
<FwButton variant="subtle" size="sm" icon-left="clipboard-text" :label="t('planboard.registrationList')" @click="openList(event)" />

<!-- the day of the event: a dot on the icon and a counter in the label -->
<FwButton
    variant="subtle"
    size="sm"
    icon-left="clipboard-text"
    indicator
    :indicator-label="t('planboard.registrationCount', { done: 5, total: 8 })"
    :href="listUrl(event)"
>
    {{ t('planboard.registrationList') }} <span aria-hidden="true">5 / 8</span>
</FwButton>
```

## Variants

| Variant | Use for | Colours (fill / text, hover fill) |
| --- | --- | --- |
| `primary` | The main action of a view, one per view | `color-bg-action-primary` / `color-text-action-primary`, `-hover` |
| `secondary` | A second positive action (Plaatsen) | `color-bg-action-secondary` / `color-text-action-secondary`, `-hover` |
| `tertiary` | Neutral actions (Bekijken) | `color-bg-action-tertiary` / `color-text-action-tertiary`, `-hover` |
| `dark` | Export-type actions, on the beige wall only (it disappears on blue) | `color-bg-action-dark` / `color-text-action-dark`, `-hover` |
| `accent` | Cancel in modals | `color-bg-action-accent` / `color-text-action-accent`, `-hover` |
| `danger` | Destructive actions; confirm them in a modal | `color-bg-action-danger` / `color-text-action-danger`, `-hover` |
| `success` | Confirm actions | `color-bg-action-success` / `color-text-action-success`, `-hover` |
| `clear` | Low emphasis, in the accent text colour (navy on beige, orange on blue) | transparent / `color-text-accent`, `color-bg-default-hover` |
| `text` | Inline actions, and icon buttons in rows and cards; underlined | transparent / `color-text-default`, `color-bg-default-hover` |
| `outline` | A neutral action with a frame, such as the wide "add" row | transparent / `color-text-default` with a 1px frame, `color-bg-default-hover` |
| `subtle` | A small action on a card that opens something of it, such as Inschrijflijst on an event card. For cards: on the Beige and Coperama wall itself the beige fill doesn't show | `button-subtle-bg` (beige on the white card, a raised `blue-700` on Blue) / `color-text-default`; hover and pressed take the primary colours |

On hover a button with dark text gets lighter and one with light text darker, so the text never loses contrast. Pressed keeps the hover fill and moves the button 1px down.

## Indicator

`indicator` puts an accent dot (`color-bg-accent`, `button-indicator-size` 8px) on the top-end corner of the left icon, and the icon switches to its `fill` weight: something on the other side needs attention today, such as the registration list on the day of the event. It needs `icon-left` (it warns in development without one). The dot has a 2px ring in the button's fill, at rest and on hover.

The dot is not read out: say what it means in `indicator-label` (translated), read after the label. A counter such as "5 / 8" goes in the label (the default slot), `aria-hidden` when `indicator-label` already says it. On an icon-only button `aria-label` replaces the content, so say it there instead.

## Sizes

`md` is 40px (default), `sm` 32px: label 16 / 14px medium (`type-label-md` / `type-label-sm`), icons 24 / 16px. Both meet the 24px target of WCAG 2.2 AA; use `md` on touch screens. An icon-only button is square. A `text` button with a label has no minimum height, so it sits in a line of copy.

## States

| State | How |
| --- | --- |
| Hover | The variant's hover fill |
| Pressed | The hover fill, 1px down |
| Focus | `@include focus-ring`: 2px `color-border-default-focus`, 2px away; `Highlight` in forced-colors mode |
| Disabled | Native `disabled`, `opacity-disabled`, skipped by Tab. A disabled link loses `href`, gets `aria-disabled` and `tabindex="-1"` |
| Loading | A centred spinner; the label and icons stay in place but invisible, so the width and the accessible name don't change. Blocks the click (and a form submit), keeps focus, sets `aria-busy` and `aria-disabled`; `loading-label` is read out. Without motion the spinner stands still |
| Toggle | `pressed` sets `aria-pressed` and shows the pressed fill. Leave it out for a normal button |
| Icon toggle | An icon-only button with `pressed` (favourite, note): no pressed fill, only the hover fill. Its icon is the regular weight while off and the fill weight while pressed. `pressedTone="danger"` colours the pressed icon `color-icon-danger` (the red favourite heart: 3.5:1 on white, 3.2:1 on beige, 4.2:1 on the Blue card) |

## Accessibility

- Every label and `aria-label` is translated and passed in; the button has no text of its own.
- An icon-only button needs `aria-label`; without one it warns in development. Wrap it in a tooltip with the same text so sighted users see what it does.
- Other attributes, such as `aria-describedby` or `data-*`, go to the root element.
- Contrast, text on fill, in every theme: primary 16.1 (beige) / 10.1 (blue), secondary 10.1 / 10.6, tertiary 10.6 / 16.1, dark 17.2, accent 7.6 (Coperama 4.7), danger 4.6, success 5.8. Hover fills only raise these. `clear` is 7.6:1 on the blue wall, 14.8:1 (navy) on beige. `subtle` is 14.8:1 (navy on beige) / 10.6:1 (white on `blue-700`), its hover the primary's.
- In forced-colors mode every button keeps a `ButtonText` border, a pressed toggle shows `Highlight` and so does the indicator dot.
- An icon toggle's state is never colour alone: the icon's weight changes (outline to filled), and `aria-pressed` tells screen readers.

## Differences from the spec

- **Classes:** `fw-button-<variant>` instead of Bootstrap's `btn-<variant>`. Felixworks-Frontend still styles `.btn.btn-primary` and friends globally; those rules would override the button during the migration.
- **`ghost` is gone:** it was another name for `clear`.
- **Hover and pressed:** explicit hover tokens per variant instead of mixing the fill with the text colour (that lowered the contrast of the dark-text variants). Pressed is the hover fill, not a third colour.
- **Focus ring:** the shared `focus-ring` mixin, without the extra light gap: the 2px offset already shows the surface between the button and the ring.
- **Reduced motion:** the spinner stands still instead of pulsing.
