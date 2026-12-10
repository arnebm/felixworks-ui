# FwRating

A smiley rating: two or three faces (sad, neutral, happy) to rate an employee on one point, such as being on time, grooming, skill or attitude. Chosen as a radio group, or shown read-only as the one face that was given.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwRating`, version 1796384003-10a8; orange neutral face and `md` in tables from version 1796895526-582c; 4px between the faces from version 1796896108-027c.

It replaces the hand-built smiley rows in the app: the four ratings per employee in the check-in list (`CheckInList`, `on_time` with two faces, `grooming`, `skill` and `attitude` with three), the same four in `CheckInListNoteModal` (input, and read-only once the list is closed) and the smileys in the statistics tables (`TopAgenciesCard`). The app stores the faces as 1, 2 and 3 (0 or `null` is not rated). The 1–10 score next to them is a number field, not this component.

## Use

```vue
<FwRating v-model="onTime" :count="2" :legend="t('client.checkInList.onTime')" :labels="ratingLabels" />
<FwRating v-model="grooming" :legend="t('client.checkInList.grooming')" :labels="ratingLabels" />
<FwRating v-model="row.skill" size="sm" :aria-label="t('client.checkInList.skill')" :labels="ratingLabels" :disabled="row.delivered" />
<FwRating readonly :model-value="rating.attitude" :legend="t('client.checkInList.attitude')" :labels="ratingLabels" :empty-label="t('rating.none')" />
```

`ratingLabels` is `{ sad: t('rating.bad'), neutral: t('rating.neutral'), happy: t('rating.good') }` ("Onvoldoende", "Voldoende", "Goed"). Map the app's numbers where the data comes in: 1 is `sad`, 2 `neutral`, 3 `happy`.

| Prop | | |
| --- | --- | --- |
| `v-model` | `'sad'`, `'neutral'`, `'happy'` or `null` | The chosen face; `null` while none is chosen. |
| `labels` | `{ sad, neutral?, happy }` | The name of each face (translated). Read out for each radio, and as the read-only image. `neutral` is needed with three faces. |
| `count` | `3` (default), `2` | Two faces (sad, happy) for yes-or-no points such as "Op tijd". |
| `legend` | string | The point being rated, above the faces ("Verzorging"): the fieldset's legend. Without one, pass `ariaLabel`. |
| `ariaLabel` | string | The name when there is no visible legend, e.g. in a table row under a column head. |
| `size` | `md` (default), `sm` | 24px faces for forms, modals and tables (the In-/uitschrijflijst rows), 16px only where a row has no room. Both keep a 24px target. |
| `required` | boolean | A face must stay chosen: the radios are `required` and a click on the chosen face doesn't clear it. |
| `disabled` | boolean | Locked, e.g. once the list is delivered: the faces keep showing the value, faded, and can't be changed. |
| `readonly` | boolean | Display only: the chosen face alone, filled, as an image. |
| `emptyLabel` | string | Read-only without a value: what is read out ("Niet beoordeeld"); a dash is shown. |
| `name` | string | The radios' form name. Generated when empty. |
| `skeleton` | boolean | See Skeleton. |

Events: `update:modelValue`, `change` (the user chose a face or cleared it, not when the owner sets the value).

## Look

| Part | How |
| --- | --- |
| Faces | Phosphor `smiley-sad`, `smiley-meh` and `smiley`: bold while not chosen, fill once chosen. `size-icon-md` (24px) or `size-icon-sm` (16px), each in a 24px (`size-icon-md`) round target, `space-1` (4px) apart. |
| Not chosen | `color-icon-default`: navy on Beige and Coperama, white on Blue. |
| Chosen, sad | `color-icon-danger` (red-500). |
| Chosen, neutral | `rating-color-neutral` (orange-500) on every wall, as in the app. Below 3:1 on Beige and Coperama, kept on request (see the contrast table). |
| Chosen, happy | `color-icon-success` (green-600 on Beige and Coperama, green-300 on Blue). |
| Hover | Shows what a click will do: the face under the pointer as chosen (filled, in its colour, the chosen face back to bold), or, on the chosen face, the faces cleared. Not on touch. After a click the preview has come true; it shows again when the pointer comes back. |
| Focus | `focus-ring` around the face's round target. |
| Disabled | The faces at `opacity-disabled`, cursor `not-allowed`, no hover. The legend stays readable. |
| Legend | `type-body-sm` in `color-text-default`, `space-1` above the faces, as the FwCheckboxGroup legend. |
| Read-only | The chosen face alone, filled, in its colour. Without a value a dash in `type-body-md`, `color-text-muted`. |

Contrast of the faces, 3:1 needed:

| | Beige page | Card (white) | Blue page | Blue card |
| --- | --- | --- | --- | --- |
| Not chosen (`color-icon-default`) | 14.8:1 | 16.1:1 | 16.1:1 | 14.6:1 |
| Sad (`color-icon-danger`) | 3.2:1 | 3.5:1 | 4.6:1 | 4.2:1 |
| Neutral (`rating-color-neutral`) | 1.9:1 (known gap) | 2.1:1 (known gap) | 7.6:1 | 6.9:1 |
| Happy (`color-icon-success`) | 3.3:1 | 3.5:1 | 8.6:1 | 7.8:1 |

Coperama is Beige for every face. The shape (and fill) tells the faces apart, so colour is never the only cue. That is why the orange neutral face may stay below 3:1 on the light walls: a deliberate design choice, as with `back-link-color`.

**Motion:** the colour changes in `motion-duration-fast` with `motion-easing-standard`; the glyph swaps at once. With reduced motion all of it is instant.

**Forced colours:** the faces are `CanvasText`, the chosen (or previewed) face `Highlight`, disabled faces `GrayText`; focus is a `Highlight` outline. Bold against filled still tells the chosen face apart.

## Skeleton

`skeleton`: a `body-sm` line for the legend (as wide as the legend, else 8rem), then a skeleton circle per face in the face size, each in its 24px target; read-only shows one circle. Same size as the rating, `aria-busy` on the root, nothing to click or focus.

## Behaviour and accessibility

The [radio group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) pattern, with native radios.

- **Group:** a `<fieldset role="radiogroup">` with the legend (or `aria-label`), `aria-required` with `required`, `disabled` with `disabled`.
- **Faces:** a native `<input type="radio">` per face, sharing one name, laid over the face as an invisible round target; the label holds the face and its name from `labels`, visually hidden.
- **Keyboard:** one tab stop. Tab goes to the chosen face, else the first. The arrow keys move and choose (wrapping), as native radios do; they never clear, also when they land on the chosen face. Space on the chosen face clears it, like a click, unless `required`.
- **Pointer:** a click chooses; a click on the chosen face clears it (`null`), unless `required`.
- **Read-only:** no radios. A `role="img"` named by the legend (or `ariaLabel`) and the face's label: "Verzorging, Voldoende", or the `emptyLabel` without a value.
- A target is 24px for both sizes (WCAG 2.5.8).
- In development it warns without a legend or `ariaLabel`, without a `neutral` label for three faces, and for the value `neutral` with two faces.

## Baseline components

FwIcon (the faces), FwSkeleton. Not FwButton: the faces are radios with a filled and a bold state, and the group is a fieldset like FwCheckboxGroup.

## Tokens

`color-icon-default`, `color-icon-danger`, `color-icon-success`, `rating-color-neutral`, `color-text-default`, `color-text-muted`, `size-icon-sm`, `size-icon-md`, `space-1`, `radius-circle`, `type-body-sm`, `type-body-md`, `opacity-disabled`, `motion-duration-fast`, `motion-easing-standard`, `focus-ring-width`, `focus-ring-offset`, `color-border-default-focus`. Component token: `rating-color-neutral` (`{orange.500}`).

## Differences from the spec

None from the new spec. Against the old design system's FwRating (1796371826-542a), which this replaces:

- **Native radios** instead of `role="radio"` buttons, so the arrow keys, the one tab stop and form submission come from the browser.
- **Bold** faces when not chosen (the app's look) instead of regular; the old spec's 8% / 16% halo on hover and press is replaced by the hover preview.
- **Neutral** is `rating-color-neutral` (orange-500 on every wall, below 3:1 on the light walls on request); **happy** is `color-icon-success` (3.3:1 or more), not the app's success fill at 1.9:1.
- New: `legend`, `size`, `required`, `readonly` with `emptyLabel`, `name`, `change` and `skeleton`.
