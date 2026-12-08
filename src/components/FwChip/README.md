# FwChip

A small beige button with an icon and a short label that opens something related to a card, such as the "Inschrijflijst" chip at the top right of an event card on the Planbord (FW-870, board 0.1). On the day it needs doing it gets an accent dot, a filled icon and a counter: "Inschrijflijst 5 / 8". Rebuilt from the old design system's FwRegistrationButton, made generic.

Built from: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) `components/FwChip`, version 1796747189-bf52.

## Use

```vue
<!-- before the day of the event -->
<FwChip icon="clipboard-text" :label="t('planboard.registrationList')" @click="openList(event)" />

<!-- the day of the event: dot, filled icon and the counter -->
<FwChip
    icon="clipboard-text"
    :label="t('planboard.registrationList')"
    attention
    :done="5"
    :total="8"
    :count-label="t('planboard.registrationCount', { done: 5, total: 8 })"
    :href="listUrl(event)"
/>

<!-- while the card loads -->
<FwChip skeleton />
```

| Prop | Default | |
| --- | --- | --- |
| `label` | required (not with `skeleton`) | Short text (translated): "Inschrijflijst". |
| `icon` | | A Phosphor name, shown before the label. |
| `attention` | `false` | Something to do now: the icon turns to its `fill` weight and gets an 8px dot in `color-bg-accent`. |
| `done`, `total` | | A counter after the label, "5 / 8", shown when both are set. |
| `countLabel` | | What a screen reader hears for the counter (translated): "5 van 8 ingeschreven". Without it, it hears "5 / 8". |
| `href` | | Renders an `<a>` instead of a `<button type="button">`, for a chip that goes to another page. |
| `skeleton` | `false` | Loading state: the chip keeps its 32px height and the width of a 7rem label, and one FwSkeleton `rect` fills it instead of the chip fill, as in FwAvatar. `aria-busy="true"`; a button is `disabled` and a link loses its `href`. |

Emits the native `click`. Other attributes go to the root. No slots and no tooltip: the label says what it does. For router links, pass the resolved URL to `href`.

## Look

32px high (`size-control-sm`), padding 0 `space-3`, `space-2` between the parts, `radius-md`. At rest the fill is the new component token `chip-bg`: beige on the white card (Beige, Coperama), a raised `blue-700` on the `blue-850` card (Blue) with `type-label-sm` text in `color-text-default` and the icon in `color-icon-default`. Hover and pressed take the primary button colours: `color-bg-action-primary` with `color-text-action-primary` for text and icon (navy with white on Beige and Coperama, cyan with navy on Blue), and 1px down when pressed. The dot has a 2px ring in the chip's current fill.

Made for cards: on the Beige and Coperama wall itself the beige fill doesn't show.

## Accessibility

- A native `<button type="button">` or `<a href>`. Its name is the label plus the counter, or the label plus `countLabel`.
- The icon and dot are decorative (`aria-hidden`). `attention` is never shown by colour alone: the icon fills too. The orange dot is 2.0:1 on the beige fill, so it is an extra cue only there (5.0:1 on Blue).
- Text: 14.8:1 at rest on Beige and Coperama, 10.6:1 at rest on Blue (white on `blue-700`); on hover 16.1:1 (white on navy) and 10.1:1 (navy on cyan).
- The beige fill is 1.1:1 against the white card: the label and icon say it is a control and the hover fill confirms it, as on the board.
- Forced colours: a 1px `ButtonText` border, the dot in `Highlight`. Reduced motion: no colour transition and no 1px move.

## Tokens

`chip-bg` (new), `color-bg-action-primary`, `color-text-action-primary`, `color-text-default`, `color-icon-default`, `color-bg-accent`, `size-control-sm`, `space-2`, `space-3`, `radius-md`, `type-label-sm`, `motion-duration-fast`, `motion-easing-standard`.

New component token `chip-bg`, one value per theme: `beige-50` on Beige and Coperama, `blue-700` on Blue. No existing semantic token is beige on the light walls and lighter than the card on Blue; `color-bg-field-on-card` is `blue-900` on Blue, darker than the card, so the chip looked sunken there.

## Differences from the board

- The board colours the icon orange on the event day. Orange on the beige fill is 2.0:1, under the 3:1 icons need, so the icon stays in the text colour (filled) and the orange is in the dot only. The design system spec says the same.
