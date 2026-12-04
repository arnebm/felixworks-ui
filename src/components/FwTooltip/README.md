# FwTooltip

A dark bubble with an arrow that explains the element it hangs on, shown on hover and focus. Use the built-in icon trigger (`icon="info"` or `"question"` with a `label`) for help icons, or wrap the app's own focusable trigger (an icon-only button, a status icon) in the default slot. It replaces the native `title`.

Built from: old Felixworks design system `components/FwTooltip`, version 1796371826-542a (code → design). The current [design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) has no FwTooltip spec yet; design adds it after this is merged.

## Use

```vue
<!-- Icon trigger: the common case -->
<FwTooltip icon="info" size="sm" :label="t('common.moreInfo')" :text="t('fields.rateHelp')" placement="bottom" />
<FwTooltip icon="question" :label="t('hours.toProcessHelpLabel')" :text="t('hours.toProcessHelp')" />

<!-- The app's own trigger: the same text as the button's aria-label -->
<FwTooltip :text="t('hours.send')" placement="bottom">
    <FwButton variant="text" icon-left="paper-plane-tilt" :aria-label="t('hours.send')" />
</FwTooltip>

<!-- A status icon: it carries its own label -->
<FwTooltip :text="t('hours.approvedOn', { date })">
    <FwIcon name="check-circle" weight="fill" :label="t('hours.approved')" />
</FwTooltip>

<!-- Text that may be cut off in a table cell -->
<td style="max-width: 10rem">
    <FwTooltip truncate>{{ row.agency }}</FwTooltip>
</td>
```

| Prop | Default | |
| --- | --- | --- |
| `text` | | The bubble's text (translated), one or two short sentences. The `content` slot replaces it. |
| `placement` | `top` | `top` or `bottom`. Flips to the other side when there is no room, and slides sideways at the screen edge while the arrow stays on the trigger. |
| `delay` | `120` | Ms before it opens on hover. Focus and a tap open it at once. |
| `open` | `false` | Keeps it open whatever the pointer and focus do: documentation and onboarding. |
| `icon` | | `info` or `question`: renders the built-in round icon button as the trigger. |
| `label` | | Accessible name of the icon button (translated), such as "Meer informatie". Required with `icon`; without it a warning shows in development. |
| `size` | `md` | The icon trigger: `md` a 24px icon, `sm` a 16px icon next to text (field labels, table headers). The hit area is 32px for both; the icon keeps its own footprint in the layout. |
| `truncate` | `false` | The default slot becomes one line cut off with an ellipsis, and the bubble opens only while it is actually cut off. See below. |

Slots: `default` (the trigger, not used with `icon`), `content` (replaces `text`; text only). No events. Other attributes (`class`, `id`, `data-*`) go to the root `<span>`.

## Look

| Part | How |
| --- | --- |
| Bubble | `color-bg-inverse` (deep blue on every wall), `color-text-default-on-inverse` (white, 16:1) in `type-body-md`, padding `space-4`, `radius-sm`, `shadow-tooltip`, at most `tooltip-max-width` (320px) and `space-4` from each screen edge. |
| Arrow | 12 × 8px in `color-bg-inverse`, under the trigger's centre, also when the bubble slides at the screen edge. |
| Icon trigger | `color-text-muted`; on hover a `color-bg-default-hover` circle and `color-text-default`, and the icon grows to 114% (94% when pressed). Focus: `focus-ring` around the 32px circle. |
| Stacking | `tooltip-z-index` (1080, Bootstrap's tooltip level): above modals and popovers, under toasts. |

**Motion:** the bubble fades in and rises `space-1` from its arrow (`motion-duration-fast`, `motion-easing-enter`) and fades out (`motion-easing-exit`). With reduced motion it just appears and disappears, and the icon doesn't grow.

**Forced colours:** the fill and the shadow vanish, so the bubble gets a 1px `CanvasText` border and the arrow is drawn in `CanvasText`.

On the blue wall the bubble is the page colour itself; the shadow and the arrow carry it there, as in the old design system.

## Behaviour and accessibility

- **Showing:** hover (after `delay`) and focus show it; leaving, blur and Esc hide it.
- **Hoverable** (WCAG 1.4.13): the pointer can move from the trigger onto the bubble without it closing.
- **Dismissable:** Esc hides it while it shows, also when it was opened by hover, and the key stops there, so a modal around it stays open. The next Esc reaches the modal.
- **Touch** has no hover: a tap on the trigger toggles it, a tap anywhere else closes it.
- **Description:** the bubble is `role="tooltip"` and is always in the page (hidden while closed), so the trigger is described by it through `aria-describedby`, open or not. The icon button gets it directly. A slot trigger: the first focusable element in the slot gets it (added to any ids it already has). When the slot has nothing focusable (a FwIcon with a `label`), the trigger wrapper becomes a keyboard stop (`tabindex="0"`, with the focus ring) and carries it.
- **Never clipped:** the bubble is teleported to `<body>` and placed with `position: fixed` against the trigger, so a table, card or scroll container (`overflow: hidden` or `auto`) never cuts it off, and an animating modal (a transformed ancestor) doesn't shift it. It follows the trigger while the page scrolls or resizes. It takes the `data-theme` of the nearest themed ancestor of the trigger, so it keeps the wall's tokens in `<body>`.
- Never put actions or links in a tooltip: it can't be reached by pointer on touch or by keyboard.

## Truncated text

- The trigger is a one-line block (`overflow: hidden`, `text-overflow: ellipsis`) that fills the width its parent allows. In a flex row the parent needs `min-width: 0`, as always with an ellipsis.
- The bubble opens only while the text is cut off: measured on hover and focus, and again when the width changes. Text that fits shows no tooltip.
- The bubble shows the trigger's own text, or `text` when set. Put the full text in the slot and let the width cut it off; text shortened by hand ("AenF Horeca Uit...") isn't cut off as far as the browser can tell.
- Only text that is cut off is a keyboard stop (`tabindex="0"`, with the focus ring) and gets `aria-describedby`; text that fits is read in full anyway.
- One line of plain text only: no links or buttons in it.

## Why not Bootstrap's Tooltip plugin

AGENTS.md allows Bootstrap's JavaScript where it has the behaviour. Its Tooltip takes its content as a `title` string or as HTML (with its sanitizer), so the `content` slot would have to be rendered to an HTML string and lose Vue's reactivity; it keeps the tooltip open on hover over the bubble only with extra handling, has no "only when cut off" mode and puts `aria-describedby` on its own element. FwTooltip owns the behaviour instead; it needs no Popper.

## Skeleton

None: a tooltip never waits for data. While a screen loads, its triggers are skeletons of their own (FwButton, FwIcon), and the tooltip isn't there.

## Tokens

`color-bg-inverse` and `color-text-default-on-inverse` (new in the themes, promoted from provisional), `tooltip-max-width` and `tooltip-z-index` (new component tokens), `color-text-muted`, `color-text-default`, `color-bg-default-hover`, `shadow-tooltip`, `radius-sm`, `radius-circle`, `type-body-md`, `space-1` to `space-4`, `size-control-sm`, `size-icon-sm`, `size-icon-md`, `border-width-1`, `motion-duration-fast`, `motion-easing-enter`, `motion-easing-exit`, `focus-ring`.

## Differences from the spec

- **Radius** `radius-sm` (4px) instead of `radius-md`: the current tokens give tooltips `radius-sm`.
- **Pressed tint:** the old 8% and 16% `currentColor` tints are `color-bg-default-hover` on hover and no extra pressed fill (there is no pressed token); the icon still shrinks when pressed.
- **Teleported** to `<body>` instead of a fixed bubble inside the trigger, so a transformed ancestor needs no correction and it stacks above every container.
- **A slot trigger without a focusable element** becomes a keyboard stop itself and carries `aria-describedby`. In the spec the slot trigger had to be focusable, and the description sat on a wrapper that wasn't.
- **`icon`** takes `info` and `question` only, the two the spec names, instead of any icon name.
