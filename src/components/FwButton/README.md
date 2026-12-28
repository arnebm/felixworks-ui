# FwButton

The button of Felixworks: ten variants, two sizes, a link mode, loading and toggle states. Renders a `<button>`, or an `<a>` with `href`. Built on Bootstrap's `.btn`.

Built from spec: [old Felixworks design system](https://claude.ai/artifact/88rPANmhLE7giGajJbHE55), `components/FwButton`, version 1796294604-fef3. Tokens: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), version of 2026-12-03. Icon toggle (`pressedTone`): [Felixworks Sync PoC](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), version 1796895526-582c. `outline-inverse`: Felixworks Sync PoC, version 1797428624-1a1d. Icon tones: Felixworks Sync PoC, version 1797926156-49cd.

## Use

```vue
<FwButton :label="t('actions.save')" @click="save" />
<FwButton variant="secondary" :label="t('actions.post')" icon-right="arrow-right" />
<FwButton variant="tertiary" size="sm" icon-left="plus" :aria-label="t('actions.add')" />
<FwButton :label="t('actions.save')" :loading="saving" :loading-label="t('states.saving')" type="submit" />
<FwButton variant="danger" :label="t('actions.delete')" />
<FwButton variant="tertiary" :label="t('actions.filter')" :pressed="open" @click="open = !open" />
<FwButton variant="text" icon-left="heart" pressed-tone="danger" :aria-label="t('actions.favourite')" :pressed="favourite" @click="favourite = !favourite" />
<FwButton variant="text" icon-left="x" tone="danger" :aria-label="t('actions.reject')" @click="reject" />
<FwButton variant="text" icon-left="trash" hover-tone="danger" :aria-label="t('actions.delete')" @click="remove" />
<FwButton :label="t('actions.open')" href="/events" />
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
| `outline-inverse` | Page actions on a dark surface (`color-bg-inverse`): the navbar's "Nieuw evenement" and "Exporteren", the app's `btn-outline-light`. **Dark surfaces only:** its white text disappears on a page or card | transparent / `color-text-default-on-inverse`; hover and pressed: `color-text-default-hover-on-inverse` (cyan) for the text and a 1px frame, no fill. Focus ring `color-border-default-focus-on-inverse` |

`outline-inverse` looks the same on every wall, because `color-bg-inverse` is navy on every wall: white 16.1:1, cyan 10.1:1. Its frame is always there, transparent at rest, so nothing shifts on hover.

On hover a button with dark text gets lighter and one with light text darker, so the text never loses contrast. Pressed keeps the hover fill and moves the button 1px down.

## Icon tones

For an icon-only button with variant `text` or `clear`, in rows and tables. On any other button they do nothing and warn in development.

| Prop | Use for | Rest | Hover and pressed |
| --- | --- | --- | --- |
| `tone="danger"` | Reject | `color-icon-danger` | `color-text-danger` on `color-bg-danger-subtle` |
| `tone="success"` | Approve | `color-icon-success` | `color-text-success` on `color-bg-success-subtle` |
| `hoverTone="danger"` | A trash button that is quiet at rest | the variant's colour | as `tone="danger"` |

`tone` wins when both are set. `pressedTone` is something else: the colour of a toggle's icon while it is on. Colour is never the only cue: the icon and the `aria-label` say what the button does. Contrast of the icon: at rest 3.2:1 or more, on its hover fill 3.7:1 or more, in every theme.

## Sizes

`md` is 40px (default), `sm` 32px: label 16 / 14px medium (`type-label-md` / `type-label-sm`), icons 24 / 16px. Both meet the 24px target of WCAG 2.2 AA; use `md` on touch screens. An icon-only button is square. A `text` button with a label has no minimum height, so it sits in a line of copy.

## States

| State | How |
| --- | --- |
| Hover | The variant's hover fill |
| Pressed | The hover fill, 1px down |
| Focus | `@include focus-ring`: 2px `color-border-default-focus`, 2px away; `Highlight` in forced-colors mode |
| Disabled | Native `disabled`, `opacity-disabled`, skipped by Tab. A disabled link loses `href`, gets `aria-disabled` and `tabindex="-1"` |
| Loading | A centred spinner, the whole button at `opacity-disabled`; the label and icons stay in place but invisible, so the width and the accessible name don't change. Blocks the click (and a form submit), keeps focus, sets `aria-busy` and `aria-disabled`; `loading-label` is read out. Without motion the spinner stands still |
| Toggle | `pressed` sets `aria-pressed` and shows the pressed fill. Leave it out for a normal button |
| Icon toggle | An icon-only button with `pressed` (favourite, note): no pressed fill, only the hover fill. Its icon is the regular weight while off and the fill weight while pressed. `pressedTone="danger"` colours the pressed icon `color-icon-danger` (the red favourite heart: 3.5:1 on white, 3.2:1 on beige, 4.2:1 on the Blue card) |

## Accessibility

- Every label and `aria-label` is translated and passed in; the button has no text of its own.
- An icon-only button needs `aria-label`; without one it warns in development. Wrap it in a tooltip with the same text so sighted users see what it does.
- Other attributes, such as `aria-describedby` or `data-*`, go to the root element.
- Contrast, text on fill, in every theme: primary 16.1 (beige) / 10.1 (blue), secondary 10.1 / 10.6, tertiary 10.6 / 16.1, dark 17.2, accent 7.6 (Coperama 4.7), danger 4.6, success 5.8. Hover fills only raise these. `clear` is 7.6:1 on the blue wall, 14.8:1 (navy) on beige.
- In forced-colors mode every button keeps a `ButtonText` border and a pressed toggle shows `Highlight`.
- An icon toggle's state is never colour alone: the icon's weight changes (outline to filled), and `aria-pressed` tells screen readers.

## Differences from the spec

- **Classes:** `fw-button-<variant>` instead of Bootstrap's `btn-<variant>`. Felixworks-Frontend still styles `.btn.btn-primary` and friends globally; those rules would override the button during the migration.
- **`ghost` is gone:** it was another name for `clear`.
- **Hover and pressed:** explicit hover tokens per variant instead of mixing the fill with the text colour (that lowered the contrast of the dark-text variants). Pressed is the hover fill, not a third colour.
- **Focus ring:** the shared `focus-ring` mixin, without the extra light gap: the 2px offset already shows the surface between the button and the ring.
- **Reduced motion:** the spinner stands still instead of pulsing.
