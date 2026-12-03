# Foundations mapping: Felixworks-Frontend to felixworks-ui

Generated from the audit of Felixworks-Frontend. Every font size, spacing, radius, border width, shadow, focus style, opacity and transition in the app, and the token that replaces it. A value between two steps moves to the nearest step (the smaller one on a tie; 20px radius goes to 24px, by decision). Use the token, never the number.

Bootstrap's spacing utilities already sit on the scale: `1` = `space-1`, `2` = `space-2`, `3` = `space-4`, `4` = `space-6`, `5` = `space-12`. Keep using them.

## Font sizes

Set the whole style with `font: var(--type-…)`, which brings the line height and weight too. Pick the role (heading, body, label, caption) by what the text is, where a size has more than one.

| Value | Token | Uses | Files |
| --- | --- | --- | --- |
| `14px` | `type-body-sm`, `type-label-sm` | 96 | 50 |
| `16px` | `type-body-md`, `type-label-md` | 84 | 48 |
| `20px` | `type-heading-sm` | 64 | 44 |
| `24px` | `type-heading-md` | 63 | 43 |
| `12px` | `type-caption` | 43 | 24 |
| `32px` | `type-heading-lg` | 14 | 14 |
| `12.8px` | `type-caption` | 10 | 9 |
| `13.6px` | `type-body-sm`, `type-label-sm` | 8 | 6 |
| `18px` | `type-body-md`, `type-label-md` | 6 | 6 |
| `14.4px` | `type-body-sm`, `type-label-sm` | 5 | 4 |
| `40px` | `type-heading-lg` | 2 | 2 |
| `320px` | —, not a type size (an icon or illustration size: use `size-icon-*` or the component) | 2 | 2 |
| `224px` | —, not a type size (an icon or illustration size: use `size-icon-*` or the component) | 2 | 2 |
| `17.6px` | `type-body-md`, `type-label-md` | 2 | 2 |
| `22px` | `type-heading-sm` | 2 | 2 |
| `256px` | —, not a type size (an icon or illustration size: use `size-icon-*` or the component) | 2 | 2 |
| `21.28px` | `type-heading-sm` | 2 | 1 |
| `48px` | `type-heading-lg` | 2 | 1 |
| `28px` | `type-heading-md` | 2 | 2 |
| `10.4px` | `type-caption` | 1 | 1 |
| `15.2px` | `type-body-md`, `type-label-md` | 1 | 1 |
| `19.2px` | `type-heading-sm` | 1 | 1 |
| `368px` | —, not a type size (an icon or illustration size: use `size-icon-*` or the component) | 1 | 1 |
| `288px` | —, not a type size (an icon or illustration size: use `size-icon-*` or the component) | 1 | 1 |

## Font weights

Basier Circle has 400, 500 and 600 only. 450 (`--font-medium`) renders as 500 and 700 as 600, so the look stays the same.

| Value | Token | Uses | Files |
| --- | --- | --- | --- |
| `500` | `font-weight-medium` | 98 | 54 |
| `400` | `font-weight-regular` | 52 | 34 |
| `600` | `font-weight-semibold` | 15 | 15 |
| `700` | `font-weight-semibold` | 10 | 9 |
| `var(--font-medium)` | `font-weight-medium` | 8 | 2 |
| `normal` | `font-weight-regular` | 7 | 5 |
| `450` | `font-weight-medium` | 6 | 4 |
| `bold` | `font-weight-semibold` | 3 | 3 |
| `300` | `font-weight-regular` | 1 | 1 |
| `550` | `font-weight-medium` | 1 | 1 |
| `200` | `font-weight-regular` | 1 | 1 |

## Spacing

Margins, paddings and gaps. Negative margins use the same step.

| Value | Token | Uses | Files |
| --- | --- | --- | --- |
| `16px` | `space-4` | 347 | 119 |
| `8px` | `space-2` | 320 | 118 |
| `4px` | `space-1` | 135 | 75 |
| `12px` | `space-3` | 125 | 71 |
| `32px` | `space-8` | 109 | 59 |
| `24px` | `space-6` | 75 | 46 |
| `20px` | `space-5` | 50 | 26 |
| `48px` | `space-12` | 18 | 14 |
| `6px` | `space-1-5` | 16 | 9 |
| `-16px` | `calc(-1 * var(--space-4))` | 12 | 9 |
| `-12px` | `calc(-1 * var(--space-3))` | 11 | 7 |
| `10px` | `space-2-5` | 10 | 7 |
| `2px` | `space-0-5` | 10 | 8 |
| `-4px` | `calc(-1 * var(--space-1))` | 8 | 7 |
| `-8px` | `calc(-1 * var(--space-2))` | 8 | 8 |
| `40px` | `space-10` | 8 | 6 |
| `5.6px` | `space-1-5` | 7 | 5 |
| `6.4px` | `space-1-5` | 6 | 6 |
| `-9px` | `calc(-1 * var(--space-2))` | 5 | 1 |
| `-10px` | `calc(-1 * var(--space-2-5))` | 5 | 1 |
| `-20px` | `calc(-1 * var(--space-5))` | 4 | 3 |
| `52px` | `space-12` | 4 | 3 |
| `2.4px` | `space-0-5` | 4 | 4 |
| `80px` | `space-20` | 4 | 4 |
| `5px` | `space-1` | 3 | 2 |
| `28px` | `space-6` | 3 | 3 |
| `-48px` | `calc(-1 * var(--space-12))` | 3 | 3 |
| `10.4px` | `space-2-5` | 2 | 1 |
| `4.8px` | `space-1` | 2 | 2 |
| `13.6px` | `space-3` | 2 | 2 |
| `7px` | `space-1-5` | 2 | 2 |
| `128px` | `space-20` | 2 | 2 |
| `7.2px` | `space-2` | 2 | 2 |
| `56px` | `space-12` | 2 | 2 |
| `50px` | `space-12` | 1 | 1 |
| `96px` | `space-20` | 1 | 1 |
| `9.6px` | `space-2-5` | 1 | 1 |
| `1.6px` | `space-0-5` | 1 | 1 |
| `160px` | `space-20` | 1 | 1 |
| `-6px` | `calc(-1 * var(--space-1-5))` | 1 | 1 |
| `-24px` | `calc(-1 * var(--space-6))` | 1 | 1 |
| `192px` | `space-20` | 1 | 1 |
| `-192px` | `calc(-1 * var(--space-20))` | 1 | 1 |
| `14px` | `space-3` | 1 | 1 |
| `64px` | `space-16` | 1 | 1 |
| `26px` | `space-6` | 1 | 1 |
| `36.8px` | `space-10` | 1 | 1 |
| `36px` | `space-8` | 1 | 1 |

## Radius

| Value | Token | Uses | Files |
| --- | --- | --- | --- |
| `8px` | `radius-md` | 100 | 47 |
| `4px` | `radius-sm` | 39 | 23 |
| `50%` | `radius-circle` | 34 | 21 |
| `10px` | `radius-md` | 18 | 10 |
| `16px` | `radius-lg` | 11 | 9 |
| `2px` | `radius-sm` | 10 | 8 |
| `20px` | `radius-xl` | 10 | 8 |
| `24px` | `radius-xl` | 9 | 9 |
| `6px` | `radius-sm` | 7 | 4 |
| `100px` | `radius-pill` | 7 | 4 |
| `1000px` | `radius-pill` | 5 | 4 |
| `5px` | `radius-sm` | 3 | 1 |
| `12px` | `radius-md` | 3 | 2 |
| `100%` | `radius-circle` | 1 | 1 |
| `3.2px` | `radius-sm` | 1 | 1 |
| `15px` | `radius-lg` | 1 | 1 |
| `160px` | `radius-pill` | 1 | 1 |

## Border widths

| Value | Token | Uses | Files |
| --- | --- | --- | --- |
| `1px` | `border-width-1` | 69 | 40 |
| `2px` | `border-width-2` | 37 | 18 |
| `9px` | —, a drawn shape (a triangle or bar), not a border: keep it in the component | 5 | 1 |
| `10px` | —, a drawn shape (a triangle or bar), not a border: keep it in the component | 5 | 1 |
| `5px` | —, a drawn shape (a triangle or bar), not a border: keep it in the component | 4 | 2 |
| `4px` | —, a drawn shape (a triangle or bar), not a border: keep it in the component | 3 | 2 |
| `16px` | —, a drawn shape (a triangle or bar), not a border: keep it in the component | 1 | 1 |
| `1.5px` | `border-width-1` | 1 | 1 |

## Shadows

Depth is flat: `shadow-card` (cards, popovers, dropdown panels) and `shadow-tooltip` (tooltips, the navbar, sticky bars) are the only two, with a value per theme (for now the same on every wall, as in the old design system). A blur of 10px or more becomes `shadow-card`.

| Value | Token | Uses |
| --- | --- | --- |
| `0 0 0 0.25rem rgb(254 154 40 / 30%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 15 |
| `0 0 0 0.25rem rgb(254 154 40 / 40%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 7 |
| `inset 0px -1px 0px var(--orange)` | — an underline drawn as a shadow: the component draws a `border-width-*` line instead | 6 |
| `0 0 0 0.25rem rgba(255, 255, 255, 0.3)` | `@include focus-ring` (a focus or selection ring: see Focus) | 4 |
| `0 0 0 0.25rem rgb(255 255 255 / 30%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 3 |
| `0 0 0 0.25rem rgb(5 106 178 / 30%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 3 |
| `0 1px 8px rgba(0, 0, 0, 0.12)` | `shadow-tooltip` | 2 |
| `0 0 0 4px rgb(254 154 40 / 30%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 2 |
| `0 0 0 4px rgba(254, 154, 40, 0.25)` | `@include focus-ring` (a focus or selection ring: see Focus) | 2 |
| `inset 0 0 0 2px var(--dark-blue)` | `@include focus-ring` (a focus or selection ring: see Focus) | 2 |
| `0 0 0 3px rgb(254 154 40 / 50%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 2 |
| `0 0 0 0.25rem rgb(255 255 255 / 40%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 2 |
| `0 0 0 2px var(--cyan)` | `@include focus-ring` (a focus or selection ring: see Focus) | 2 |
| `0 0 0 0.25rem rgb(255 255 255 / 50%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 2 |
| `0 0 0 0.25rem rgb(3 35 58 / 10%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 2 |
| `0 0 0 3px rgb(254 154 40 / 35%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 2 |
| `0 0 0 0.25rem currentColor` | `@include focus-ring` (a focus or selection ring: see Focus) | 2 |
| `0 0 0 0.25rem rgba(254, 154, 40, 0.3)` | `@include focus-ring` (a focus or selection ring: see Focus) | 2 |
| `0 1px 6px rgb(0 0 0 / 25%)` | `shadow-tooltip` | 1 |
| `0px 12px 28px 0px rgba(0, 0, 0, 0.2), 0px 2px 4px 0px rgba(0, 0, 0, 0.1), 0px 0px 0px 1px ` | `shadow-card` | 1 |
| `0 1px 6px rgba(0, 0, 0, 0.16)` | `shadow-tooltip` | 1 |
| `0 0.25rem 1rem rgb(0 0 0 / 10%)` | `shadow-card` | 1 |
| `inset 0 0 0 1px transparent` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `inset 0 0 0 2px var(--orange)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 0 0 2px rgb(220 53 69 / 15%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 0 0 0.25rem rgb(220 53 69 / 25%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 0 0 3px rgb(254 154 40 / 33%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 0 0 1.25rem rgb(254 154 40 / 5%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `inset 0 0 0 3px rgb(255 255 255 / 75%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `inset 15px 0 10px -10px rgb(0 0 0 / 10%)` | — an underline drawn as a shadow: the component draws a `border-width-*` line instead | 1 |
| `inset 0 0 0 2px rgb(255 255 255 / 75%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0px 8px 16px rgba(0, 0, 0, 0.2)` | `shadow-card` | 1 |
| `0 0 0 .25rem rgba(var(--bs-danger-rgb),.25)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 0 0 2px var(--orange)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 0 0 0.25rem rgb(82 151 88 / 30%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 0 0 0.25rem rgb(82 151 88 / 40%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 0 0 2px rgba(254, 154, 40, 0.5)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 0 0 4px rgb(254 154 40 / 20%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 0 0 2px rgb(254 154 40 / 50%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 0 0 0 rgb(254 154 40 / 25%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 0 0 2px rgb(254 154 40 / 25%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 0 0 0.25rem var(--btn-clear-visible-shadow)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 0 0 0.25rem var(--btn-clear-focus-shadow)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 0 0 4px rgb(3 35 58 / 25%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 3px 6px rgb(0 0 0 / 15%)` | `shadow-tooltip` | 1 |
| `0 0 0 4px rgb(255 255 255 / 15%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 1px 6px rgb(0 0 0 / 16%)` | `shadow-tooltip` | 1 |
| `0 0 0 3px rgb(3 35 58 / 35%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 0 0 3px rgb(254 154 40 / 75%)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |
| `0 0 3px rgb(134 206 143 / 33%)` | `shadow-tooltip` | 1 |
| `0 0 0 4px rgba(254, 154, 40, 0.3)` | `@include focus-ring` (a focus or selection ring: see Focus) | 1 |

## Focus

Every glow, ring and focus outline in the app becomes the shared ring: `@include focus-ring` (a 2px outline in `color-border-default-focus`, 2px away, `Highlight` in forced-colors mode). `outline: none` without a replacement goes: the ring is never removed. The app has 103 `:focus` and 90 `:focus-visible` rules; use `:focus-visible` (the mixin does), so a mouse click shows no ring.

| Value | Token | Uses |
| --- | --- | --- |
| `outline: none` | — remove, and use `@include focus-ring` | 32 |
| `outline: 1px` | `@include focus-ring` | 1 |
| `outline: 2px solid var(--orange)` | `@include focus-ring` | 1 |
| `outline: solid 2px #4BE1E1` | `@include focus-ring` | 1 |

## Opacity

`opacity-disabled` (0.5) is the only opacity token. 0 and 1 are states (hidden, shown), not tokens; other values belong to the component that draws them (a fade, a watermark).

| Value | Token | Uses |
| --- | --- | --- |
| `0` | — a state, no token | 74 |
| `1` | — a state, no token | 42 |
| `0.5` | `opacity-disabled` | 17 |
| `0.3` | `opacity-disabled` | 11 |
| `.5` | `opacity-disabled` | 5 |
| `0.6` | — the component's own value | 4 |
| `0.4` | — the component's own value | 2 |
| `0.8` | — the component's own value | 2 |
| `0.75` | — the component's own value | 2 |
| `0.15` | — the component's own value | 2 |
| `0.7` | — the component's own value | 2 |
| `10%` | — the component's own value | 1 |
| `0.25` | — the component's own value | 1 |
| `20%` | — the component's own value | 1 |
| `0.2` | — the component's own value | 1 |

## Motion

Up to 200ms becomes `motion-duration-fast`, up to 400ms `motion-duration-md`, longer `motion-duration-slow`. No curve given (`ease`) is `motion-easing-standard`. Put every transition inside `@include motion { … }`; today 13 files check for reduced motion. Spinners and skeleton loops keep their own duration in the component.

| Value | Token | Uses |
| --- | --- | --- |
| `transform 0.3s, opacity 0.3s` | `motion-duration-md`, `motion-easing-standard` | 10 |
| `transform 0.3s` | `motion-duration-md`, `motion-easing-standard` | 8 |
| `all 0.5s ease` | `motion-duration-slow`, `motion-easing-standard` | 5 |
| `opacity 0.5s` | `motion-duration-slow`, `motion-easing-standard` | 5 |
| `background-color 0.3s` | `motion-duration-md`, `motion-easing-standard` | 4 |
| `opacity 0.5s, transform 0.3s` | `motion-duration-slow`, `motion-easing-standard` | 4 |
| `background-color 0.2s` | `motion-duration-fast`, `motion-easing-standard` | 4 |
| `opacity 0.3s` | `motion-duration-md`, `motion-easing-standard` | 4 |
| `color 0.2s` | `motion-duration-fast`, `motion-easing-standard` | 3 |
| `transform 0.5s, opacity 0.5s` | `motion-duration-slow`, `motion-easing-standard` | 3 |
| `grid-template-rows 0.5s` | `motion-duration-slow`, `motion-easing-standard` | 3 |
| `opacity 0.5s ease, transform 0.5s ease` | `motion-duration-slow`, `motion-easing-standard` | 3 |
| `opacity 0.15s` | `motion-duration-fast`, `motion-easing-standard` | 3 |
| `width 0.8s` | `motion-duration-slow`, `motion-easing-standard` | 3 |
| `box-shadow 0.3s` | `motion-duration-md`, `motion-easing-standard` | 3 |
| `background-color 0.3s, opacity 0.3s` | `motion-duration-md`, `motion-easing-standard` | 3 |
| `background-color 0.15s` | `motion-duration-fast`, `motion-easing-standard` | 3 |
| `background-color 0.15s ease` | `motion-duration-fast`, `motion-easing-standard` | 2 |
| `opacity 0.2s ease` | `motion-duration-fast`, `motion-easing-standard` | 2 |
| `transform 0.5s ease` | `motion-duration-slow`, `motion-easing-standard` | 2 |
| `opacity 0.3s ease` | `motion-duration-md`, `motion-easing-standard` | 2 |
| `opacity 0.3s, transform 0.3s` | `motion-duration-md`, `motion-easing-standard` | 2 |
| `.3s` | `motion-duration-md`, `motion-easing-standard` | 2 |
| `color .15s ease-in-out` | `motion-duration-fast`, `motion-easing-standard` | 2 |
| `opacity 0.2s` | `motion-duration-fast`, `motion-easing-standard` | 2 |
| `filter 0.3s, box-shadow 0.15s` | `motion-duration-md`, `motion-easing-standard` | 2 |
| `all 0.8s ease` | `motion-duration-slow`, `motion-easing-standard` | 2 |
| `height 0.8s` | `motion-duration-slow`, `motion-easing-standard` | 2 |
| `opacity 0.3s ease, transform 0.3s ease` | `motion-duration-md`, `motion-easing-standard` | 2 |
| `color 0.3s, background-color 0.3s` | `motion-duration-md`, `motion-easing-standard` | 2 |
| `transform 0.3s, background-color 0.3s` | `motion-duration-md`, `motion-easing-standard` | 2 |
| `border-color 0.3s` | `motion-duration-md`, `motion-easing-standard` | 2 |
| `text-underline-offset 0.15s ease` | `motion-duration-fast`, `motion-easing-standard` | 2 |
| `transform 0.5s` | `motion-duration-slow`, `motion-easing-standard` | 2 |
| `all 0.2s ease-in-out` | `motion-duration-fast`, `motion-easing-standard` | 2 |
| `scale .15s ease` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `opacity 0.3s ease-in-out` | `motion-duration-md`, `motion-easing-standard` | 1 |
| `box-shadow 0.2s` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `transform 0.2s cubic-bezier(0, 0, 0, 1)` | `motion-duration-fast`, `motion-easing-enter` | 1 |
| `all 450ms cubic-bezier(0.23, 1, 0.32, 1) 0ms` | `motion-duration-slow`, `motion-easing-enter` | 1 |
| `transform 300ms cubic-bezier(0.6, 0.18, 0.42, 1.25) 10ms,` | `motion-duration-md`, `motion-easing-enter` | 1 |
| `all 0.3s ease` | `motion-duration-md`, `motion-easing-standard` | 1 |
| `background 0.3s, box-shadow 0.3s` | `motion-duration-md`, `motion-easing-standard` | 1 |
| `border-color 0.15s ease, background-color 0.15s ease` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `color 0.15s ease` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `opacity 0.2s ease, transform 0.2s ease` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `box-shadow 0.15s, opacity 0.15s` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `background-color 0.15s ease, box-shadow 0.15s ease` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `border-color 0.15s ease, box-shadow 0.15s ease` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `color 0.15s` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `stroke-dasharray 0.3s linear 0s` | `motion-duration-md`, `motion-easing-standard` | 1 |
| `background-color 0.8s cubic-bezier(0,.01,0,.97), width 0.8s` | `motion-duration-slow`, `motion-easing-enter` | 1 |
| `background-color 0.2s ease` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `grid-template-rows 0.3s` | `motion-duration-md`, `motion-easing-standard` | 1 |
| `border-color 0.2s` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `color 0.2s, transform 0.2s` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `background 0.3s` | `motion-duration-md`, `motion-easing-standard` | 1 |
| `background-color 0.3s, border-color 0.3s` | `motion-duration-md`, `motion-easing-standard` | 1 |
| `background-color 0.15s, border-color 0.15s, box-shadow 0.15s` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `color .15s, background-color .15s, border-color .15s, box-shadow .15s, opacity .` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `transform 0.2s ease` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `background-color 0.3s, box-shadow 0.3s` | `motion-duration-md`, `motion-easing-standard` | 1 |
| `width 0.3s` | `motion-duration-md`, `motion-easing-standard` | 1 |
| `0.5s ease` | `motion-duration-slow`, `motion-easing-standard` | 1 |
| `opacity 0.5s, transform 0.5s` | `motion-duration-slow`, `motion-easing-standard` | 1 |
| `opacity 0.25s` | `motion-duration-md`, `motion-easing-standard` | 1 |
| `outline-width .15s` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `background 0.2s, opacity 0.2s` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `background-color 0.3s, box-shadow 0.3s, border-color 0.3s` | `motion-duration-md`, `motion-easing-standard` | 1 |
| `border-color 0.3s, background-color 0.3s` | `motion-duration-md`, `motion-easing-standard` | 1 |
| `filter 0.15s` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `margin 0.3s, opacity 0.3s` | `motion-duration-md`, `motion-easing-standard` | 1 |
| `background-color 0.3s, color 0.3s, box-shadow 0.3s, border-color 0.3s` | `motion-duration-md`, `motion-easing-standard` | 1 |
| `background-color 0.2s, color 0.2s, box-shadow 0.2s` | `motion-duration-fast`, `motion-easing-standard` | 1 |
| `transform 0.2s` | `motion-duration-fast`, `motion-easing-standard` | 1 |
