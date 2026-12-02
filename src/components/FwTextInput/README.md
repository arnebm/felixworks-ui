# FwTextInput

A single-line text field with a label: the same underlined field as `FwDropdown`. Covers text, e-mail, number, phone, date and time, a search field with a clear button and a password field with a show toggle, plus error and confirmed states.

Built from spec: [Felixworks Sync PoC](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwTextInput`, version 1796203523-226b (2026-12-02).

## Use

```vue
<FwTextInput
    v-model="hourlyRate"
    :label="t('rates.hourly')"
    type="number"
    inputmode="decimal"
    required
    :error="rateError"
    aria-describedby="rate-error"
/>
<p v-if="rateError" id="rate-error">{{ t('rates.hourlyError') }}</p>
```

## When to use

- Typing a short free value: a name, an amount, an e-mail address, a search term.
- For choosing from a known list, use `FwDropdown`.

## What you provide

- `v-model`: the value.
- A name: `label` (shown above the field) or `aria-label`. One of them is required. Prefer `label`.
- `placeholder`, translated, as an example of the format. It disappears while typing, so it never replaces the label.
- `required`: the native `required` and a `*` after the label.
- `error` and `confirmed`: set by the app's validation. The component does not validate. Show the error message yourself and link it with `aria-describedby`.
- `clearLabel` for `type="search"` and `showPasswordLabel` / `hidePasswordLabel` for `type="password"`, translated.
- `surface="card"` when the field sits on a white card.
- Other input attributes (`autocomplete`, `inputmode`, `min`, `max`, `step`, `maxlength`, `name`, `aria-describedby`) go straight to the `<input>`, as do `class` and `style`.

## Field

- `input-height` high, `space-3` side padding, `space-2` gap between icons and text, value and placeholder in `type-body-sm`.
- Top corners `radius-md`, 1px bottom line in `color-border-field`. Placeholder in `color-text-placeholder`.
- Hover fills the field with `color-bg-field-hover` and grows a 2px `color-border-focus` line from the left; focus shows the same line.
- `disabled` uses `opacity-disabled`.
- The label sits above the field, `space-2` apart, in `type-label-sm`.

## States

- **Error:** the 2px line turns `color-border-error` and stays, a bold warning icon in `color-icon-error` sits at the start, and the input gets `aria-invalid`. The field shakes once when the error appears (not with reduced motion).
- **Confirmed:** a white check on a `color-bg-success` disc at the end. Not shown while there is an error.
- **Search:** a magnifying glass at the start; a clear button (×) at the end once there is a value. Clearing puts focus back in the field.
- **Password:** an eye button at the end shows and hides the password (`aria-pressed`).
- The red is 3:1 or more on the resting fields (4.7:1 on white, 4.3:1 on beige, 3.1:1 on blue-800) and 3.9:1 on the beige-wall hover fill, but 2.3:1 on the blue-wall hover fill. The green is 3:1 or more on the resting fields but 2.9–3.0:1 on the hover fills. The icon and `aria-invalid` carry the meaning as well, never the colour alone.

## Keyboard and screen readers

- A native `<input>`: everything works as usual. The clear and password buttons are in the tab order after the input.
- Icons are hidden from screen readers. The confirmed check is visual only: announce a successful check in the app if it matters.

## Differences from the spec

- Class names follow this repo's convention (`.fw-text-input-field`, `.fw-text-input-on-card`) instead of the spec's BEM names (`.fw-text-input__field`, `.is-card`).
- Icons are `FwIcon` (Phosphor web font) instead of inline SVG paths. The check in the confirmed disc is 12px.
- The label uses the `type-label-sm` token and the value `type-body-sm`, where the spec's CSS spells out the same sizes.
- Transitions and the shake sit inside `prefers-reduced-motion: no-preference`, instead of being switched off under `reduce`.
