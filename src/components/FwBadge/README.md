# FwBadge

A small label that marks a status or something new: "Nieuw" next to Felix Connect on the Planbord (FW-870, board 0.1), and the Felix Connect applicant statuses "Voorgesteld", "Shortlist", "Interview", "Aangenomen", "Teruggetrokken" and "Afgewezen". One API for the app's badge-like elements (`StatusBadge`, `event-badge`, `tag`, `chain-badge`, the Felix Connect "Nieuw" badge), with a `tone` for the meaning.

Built from: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) `components/FwBadge`, version 1796805344-b089.

## Use

```vue
<!-- on the orange Felix Connect promo -->
<FwBadge tone="plain" :label="t('common.new')" />

<!-- statuses -->
<FwBadge tone="progress" :label="t('applicant.status.interview')" />
<FwBadge tone="success" :label="t('applicant.status.hired')" />
<FwBadge tone="danger" icon="x-circle" :label="t('applicant.status.declined')" />
<FwBadge size="sm" :label="t('event.chain')" />

<!-- while the row loads -->
<FwBadge skeleton />
```

| Prop | Default | |
| --- | --- | --- |
| `label` | required (not with `skeleton`) | Short text (translated), one or two words. |
| `tone` | `'neutral'` | What it means: `neutral`, `info`, `progress`, `success`, `warning`, `danger`, `accent` (something new or highlighted), or `plain` (the card fill, for a badge on a coloured surface such as the orange promo). |
| `icon` | | A Phosphor name before the label, for when the tone needs a second cue. Decorative. |
| `size` | `'md'` | `md` 24px (`type-body-sm`), `sm` 20px (`type-caption`) for dense tables and lists. |
| `skeleton` | `false` | Loading state (see below). |

Not interactive: a `<span>`. Other attributes go to the root. For a badge you click, use FwButton `subtle`.

Felix Connect statuses: Voorgesteld `neutral`, Shortlist `info`, Uitgenodigd and Interview `progress`, Aangenomen `success`, Teruggetrokken `warning`, Afgewezen `danger`.

## Look

- `inline-flex`, `radius-md`, no border, one line; a label too long for its container is cut off with an ellipsis. `md`: padding `space-0-5` `space-2`, `type-body-sm`, so 24px high. `sm`: padding `space-0-5` `space-1-5`, `type-caption`, so 20px high.
- Icon: FwIcon `sm` (16px) in the text colour, 12px in `sm`.
- Text: `color-text-default` on every tone except `accent` (`color-text-action-accent`) and `warning` (`color-text-warning`, orange): navy on the light fills of Beige and Coperama, white on the dark fills of Blue.
- Every status fill is a tint of a primitive: the tone's base at 20% over white on Beige and Coperama, and at 20% over the `blue-850` card on Blue (40% for `jade-700`, the only dark base).

| Tone | Fill token | Base | Beige / Coperama | Blue |
| --- | --- | --- | --- | --- |
| `neutral` | `color-bg-muted` | | `grey-250` | `blue-700` |
| `info` | `color-bg-info-subtle` | `sky-400` | `sky-100` | `sky-900` |
| `progress` | `color-bg-progress-subtle` | `jade-700` | `jade-100` | `jade-800` (40%) |
| `success` | `color-bg-success-subtle` | `green-500` | `green-100` | `green-900` |
| `warning` | `color-bg-warning-subtle` | `orange-500` | `orange-100` | `orange-900` |
| `danger` | `color-bg-danger-subtle` | `red-500` | `red-100` | `red-900` |
| `accent` | `color-bg-accent` | | `orange-500` (Coperama `teal-500`) | `orange-500` |
| `plain` | `color-bg-card` | | `white` | `blue-850` |

## Skeleton

The badge keeps its height and the width of a 4rem label; one FwSkeleton `rect` in `radius-md` fills it instead of the tone fill. The root gets `aria-busy="true"`. `label` is not needed while loading.

## Accessibility

- Plain text in a `<span>`: a screen reader reads the label in place. The tone is never the only cue: the label says what it means, and `icon` adds a second cue where colour carries extra weight, such as `danger`.
- Text contrast (`warning` excepted, see below): 11.9:1 or more on every light fill (Beige, Coperama), 9.4:1 or more on every dark fill (Blue); `accent` 7.6:1 (navy on orange), 4.7:1 on Coperama's teal.
- **Known gap, a style decision (Mika, 2026-12-16):** `warning` text is `color-text-warning`, orange-700 on Beige and Coperama: 3.6:1 on the warning fill, below 4.5:1. The words carry the meaning and an icon (`warning`) adds a second cue. On Blue it's orange-500, 4.8:1.
- **Counter:** a one-digit label is at least as wide as the badge is high, so `label="4"` reads as a counter (`tone="accent"`, like the new applicants next to Felix Connect). A bare number says little to a screen reader: add what it counts as visually hidden text next to it.
- Forced colours: a 1px `CanvasText` border, so the badge keeps its shape without its fill.

## Tokens

`color-bg-muted`, `color-bg-info-subtle` (promoted), `color-bg-progress-subtle` (new), `color-bg-success-subtle`, `color-bg-warning-subtle`, `color-bg-danger-subtle`, `color-bg-accent`, `color-bg-card`, `color-text-default`, `color-text-action-accent`, `color-text-warning` (new), `radius-md`, `space-0-5`, `space-1`, `space-1-5`, `space-2`, `type-body-sm`, `type-caption`, `size-icon-sm`, `color-bg-skeleton`.

New primitives: `jade-700` (alt green, `#006d5b`) and `sky-400` (the app's light blue, `#6fcce7`), with their tints `jade-100`, `jade-800`, `sky-100` (was `cyan-50`), `sky-900`, plus `green-900`, `orange-100` and `orange-900`. `green-100` and `red-900` move to their tint values; `teal-900` is removed (`green-900` replaces it).

## Differences from the spec

- The `sm` icon is 12px through FwIcon's pixel size: there is no 12px icon token.

## Differences from the app

- **Felix Connect statuses:** on light walls Shortlist, Interview, Aangenomen and Afgewezen are exactly the app's fills; Teruggetrokken is a shade stronger (`orange-500` at 20%, the app has about 15%). On Blue the fills follow the same tint rule instead of the app's mixed agency values.
- **Text colour:** the app's `StatusBadge` colours the text per tone (green on light green is about 2.5:1). FwBadge keeps the text in the text colour and puts the tone in the fill, so every tone passes 4.5:1.
- **One size scale:** the app's badges use about ten paddings; FwBadge has two sizes.
- **Board 0.1:** the "Nieuw" badge on the Felix Connect promo is `tone="plain"`, 24px high instead of the board's 20px line.
