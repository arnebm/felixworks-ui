# FwRadio

One option of a choice where exactly one applies: a 20px ring with a dot that grows in when chosen, a label, optional helper text and an `aside` slot. Renders a native `<input type="radio">` with Bootstrap's `.form-check` classes. The radios of one choice share a `name` and a `v-model`.

Built from spec: [old Felixworks design system](https://claude.ai/artifact/88rPANmhLE7giGajJbHE55), `components/FwRadio`, version 1796371826-542a, brought to the rules of the [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwRadio`, version 1796634058-fefd.

## Use

```vue
<!-- one choice: the same name and v-model on every radio -->
<div role="radiogroup" :aria-label="t('distribution.title')">
    <FwRadio v-model="mode" name="distribution" value="event" :label="t('distribution.byEvent')"
        :description="t('distribution.byEventHelp')" />
    <FwRadio v-model="mode" name="distribution" value="function" :label="t('distribution.byFunction')" />
</div>

<!-- a card with a price -->
<FwRadio v-model="shift" variant="card" name="shift" value="evening" :label="t('shift.evening')" description="18:00 – 02:00">
    <template #aside>€ 24</template>
</FwRadio>
```

- Use it when exactly one of a few options applies, and all of them fit on screen. Several may apply: FwCheckbox. Many options: FwSelect. A setting that applies at once: FwToggle.
- Give every radio of one choice the same `name`: that is what lets the arrow keys move between them. It warns in development without one.
- Put the radios of one choice in an element with `role="radiogroup"` and a name (or a `<fieldset>` with a `<legend>`), so screen readers read the question with each option. FwRadioGroup will do this, with the error and helper text.
- Radios stack by default; short options such as languages can sit side by side.

## Variants

| Variant | Use for |
| --- | --- |
| `default` | Ring and label. The whole row is the target, at least 40px high; the ring is 20px. |
| `card` | A bordered card is the target, with the label in medium weight. Put a price, badge or icon in the `aside` slot. |

## States

| State | How |
| --- | --- |
| Empty | 2px ring in `color-border-field-strong` |
| Hover | A round 40px halo in `color-bg-default-hover` behind the ring; an empty ring turns `color-border-field-strong-hover`. A card takes the halo colour as its background. Pressed keeps the hover look, as buttons do |
| Chosen | The ring turns `color-bg-accent-selected` (navy on Beige and Coperama, Felix orange on Blue) and a 10px dot in the same colour grows from the centre. A chosen card gets a 2px `color-border-accent-selected` border |
| Focus | `@include focus-ring` around the ring; around the card for `card` |
| Disabled | Native `disabled`, the whole radio at `opacity-disabled`, skipped by the arrow keys |
| Error | Ring in `color-border-danger-strong`; chosen, ring and dot in `color-bg-danger`. `aria-invalid` is set. Colour is never the only cue: show an error text |

With motion the dot grows in over `motion-duration-md` with `motion-easing-enter` and shrinks over `motion-duration-fast`; the ring and halo fade in `motion-duration-fast`. Without motion the state changes at once.

**On a dark surface** (FwMenu): the colours are the `--fw-radio-ring`, `--fw-radio-ring-hover`, `--fw-radio-fill`, `--fw-radio-halo`, `--fw-radio-text` and `--fw-radio-text-muted` variables on `.fw-radio`. The parent sets them to its own tokens; the radio never checks the surface.

## Accessibility

- A native radio: Tab into the choice, the arrow keys move and choose, Space chooses the focused one. The label, the description and the aside all choose it.
- `aria-describedby` points at the description.
- Without a visible label, pass `aria-label`; without either it warns in development.
- Contrast is FwCheckbox's, in every theme, on the wall and on a card: the empty ring 4.7:1 or more, the chosen ring and dot 6.9:1 or more, the error ring 4.2:1.
- In forced-colors mode the ring is `CanvasText`, `Highlight` with a `Highlight` dot when chosen, and `GrayText` when disabled.

## Skeleton

`skeleton`: a 20px circle and a label line (and a description line) from FwSkeleton in the real sizes, `aria-busy` on the root, nothing to click. See the Skeleton story.

## Differences from the spec

- **Bootstrap:** a `.form-check` with a `.form-check-input` and `.form-check-label`, restyled through tokens, as FwCheckbox. The input is the ring, so focus, forced colours and hit testing are the browser's own.
- **Tokens:** `radio-mark` and `text-muted` became the semantic tokens FwCheckbox uses (`color-bg-accent-selected`, `color-border-field-strong` with `-hover`, `color-border-accent-selected`, `color-bg-danger`, `color-border-danger-strong`). No new tokens.
- **Hover:** the halo is `color-bg-default-hover` instead of the text colour at 8% (16% pressed); pressed keeps the hover look.
- **Motion:** the dot's 200ms and 120ms are `motion-duration-md` and `motion-duration-fast`.
- **No FwRadioGroup yet:** the group (legend, helper and error text, shared name and `v-model`) is its own component, next.
