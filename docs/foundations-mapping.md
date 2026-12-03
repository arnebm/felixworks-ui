# Foundations mapping: Felixworks-Frontend to felixworks-ui

Generated from the audit of Felixworks-Frontend. Every font size, spacing, radius and border width in the app, and the token that replaces it. A value between two steps moves to the nearest step (the smaller one on a tie; 20px radius goes to 24px, by decision). Use the token, never the number.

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
