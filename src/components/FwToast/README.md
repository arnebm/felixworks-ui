# FwToast

A short message that something happened, on a dark bar with a status edge, an icon, an optional action and a close button (Figma: Toast, Type = Success / Error / Notification / Warning). FwToastStack places toasts on the screen and stacks them; `useToasts()` is the queue behind it.

> **Design only, for now.** FwToast is used in designs and in the design system, to show how a toast should look and behave. Felixworks-Frontend keeps `BootstrapToast` through `popupStore.fireToast` for now: don't switch the app to FwToast or rebuild it one to one from a design. Build that part with the app's own version and the content inside it (fields, buttons, texts) with the library components the design uses. FwToast may be merged, released and synced like any other component; that doesn't change this. See "Design-only components" in the [design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) README.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwToast`, version 1796384176-47b1.

It replaces the app's `BootstrapToast` and `ToastDrawerState` with the toast part of `popupStore` (`fireToast`, 151 calls: 94 success, 44 danger, 4 warning, nearly all with a `duration` of 3000 or 5000ms, one with a link to the new invoice) and the styles in `_toast.scss`. The app keeps where its queue lives; the library has no store.

## Use

```ts
// toasts.ts in the app: one queue, imported where toasts are shown
import { useToasts } from 'felixworks-ui'
export const appToasts = useToasts({ max: 4 })

appToasts.show({ variant: 'success', message: t('shifts.saved') })
appToasts.show({ variant: 'danger', title: t('errors.saveFailed'), message: t('errors.tryAgain'), duration: 0 })
appToasts.show({ message: t('invoices.created'), actionLabel: t('common.view'), actionTo: `/backoffice/invoices/${id}` })
```

```vue
<!-- once, in App.vue, with: const { toasts, dismiss } = appToasts -->
<FwToastStack :toasts="toasts" :aria-label="t('toast.region')" :close-label="t('common.close')" @dismiss="dismiss" />
```

```vue
<!-- one toast in place, e.g. in a docs page -->
<FwToast variant="info" :message="t('requests.new')" :close-label="t('common.close')" :duration="0" @close="hide" />
```

**FwToast**

| Prop | | |
| --- | --- | --- |
| `variant` | `success` (default), `danger`, `info`, `warning` | The status: the edge, the icon and the countdown line. |
| `message` | string | The message. The default slot replaces it. |
| `title` | string | A short heading above the message, in `type-label-md`. |
| `closeLabel` | string | Required: the name of the close button ("Sluiten"). |
| `duration` | number, ms, default 5000 | Closes by itself after this time; the countdown line shows what is left. `0` stays until closed. Ignored with an action. |
| `actionLabel` | string | An action button before the close button ("Bekijken", "Ongedaan maken"). A toast with an action never closes by itself. |
| `actionTo` | route | The action goes there, like FwButton `to`. Without it the action only emits `action`. |
| `live` | boolean, default true | The toast is its own live region. FwToastStack turns it off and announces through its own regions. |

Events: `close` (reason `timeout`, `close` for the button or Escape, or `action`: remove the toast), `action` (the action button, then `close`).

**FwToastStack**

| Prop | | |
| --- | --- | --- |
| `toasts` | `{ id, message, title?, variant?, duration?, actionLabel?, actionTo? }[]` | In the order they came in. `duration` defaults to 5000. |
| `ariaLabel` | string | Required: the name of the region ("Meldingen"). |
| `closeLabel` | string | Required: the name of every close button. |
| `position` | `bottom` (default), `top` | Centred at the bottom, the newest lowest; or at the top, the newest highest. |
| `inline` | boolean | In place instead of fixed to the screen, for docs and previews. |

Events: `dismiss(id, reason)`: remove the toast from `toasts`. `action(id)`.

**useToasts(`{ max? }`)** returns `toasts` (to pass to the stack), `show(toast)` (returns the id; a toast with an id already shown replaces it, so a repeated message can reuse one id), `dismiss(id)` and `clear()`. `max` pushes out the oldest. Each call is a new queue.

## Look

| Part | How |
| --- | --- |
| Toast | `toast-width` (520px) wide, shrinks to the screen; at least `size-control-lg` (48px) high. Fill `color-bg-inverse` (navy on every wall), `radius-sm` on the left corners and `radius-md` on the right, no shadow. Padding `space-2`, and `space-4` after the edge. Bootstrap's `.toast` through its `--bs-toast-*` variables. |
| Status edge | `toast-edge-width` (4px) down the left side in the status fill: `color-bg-success`, `color-bg-danger`, `color-bg-info` or `color-bg-warning`. |
| Icon | 24px (`size-icon-md`) in the status fill, `space-2` before the text: `check-circle`, `warning-circle`, `info`, `warning`. 4.6:1 (danger) to 10.1:1 (info) on navy. |
| Title | `type-label-md` in `color-text-default-on-inverse` (white, 16.1:1). |
| Message | `type-body-md` in `color-text-default-on-inverse`; wraps, long words break. |
| Action | FwButton `text`, `sm`: an underlined label in the toast's text colour. |
| Close | FwButton `text`, `sm`, icon-only: an `x` (24px) in a 32px square. |
| Button hover | no fill on the dark bar: a 1px frame in the text colour, as in the app. |
| Focus | the focus ring in `color-border-default-focus-on-inverse` (cyan, 10.1:1 on navy). |
| Countdown | a `toast-edge-width` line along the bottom in the status fill that runs out from right to left over `duration`. It stops while the toast is paused. Not drawn with an action or with `duration` 0. |
| Stack | Bootstrap's `.toast-container` (its z-index), fixed and centred, `space-6` from the bottom (or top) edge plus the safe area, at most the screen less `space-4` on each side. `space-2` between toasts. |

**Motion:** a new toast rises `space-4` and fades in while its row grows, so the others slide aside (`motion-duration-md`, `motion-easing-enter`); a closing one fades and its row shrinks (`motion-duration-fast`, `motion-easing-exit`). The countdown line is linear. With reduced motion toasts appear and go at once and the countdown line isn't drawn; the time still runs and pauses.

**Forced colours:** the fill vanishes, so the toast gets a 1px `CanvasText` frame and the edge and the countdown line are drawn in `CanvasText`. The buttons keep FwButton's `ButtonText` frame on hover and the `Highlight` focus ring. The variant still shows by its icon.

## Skeleton

None: a toast never waits for data. It is shown when something has happened, with its text in hand. No `skeleton` prop.

## Behaviour and accessibility

- **Announced, not focused.** FwToastStack holds two visually hidden live regions that exist before any toast: `role="status"` (polite) for success, info and warning, `role="alert"` (assertive) for danger. A new toast's title and message are added there, so screen readers read it out once without moving focus. The visible toasts sit in a `<section>` named by `ariaLabel`, as a list, so a screen reader can find them, the action included. A single FwToast on its own is its own live region (`live`), in the same roles.
- **Time to read** (WCAG 2.2.1): the countdown stops while the pointer is on the toast or focus is inside it, and goes on with the time that was left. A toast with an action never closes by itself. Errors that need reading can pass `duration: 0`.
- **Closing:** the close button, named by `closeLabel`, or Escape while focus is in the toast. When the toast that has focus goes, focus moves to the newest toast that is left instead of falling to the page.
- Never the only place for something important: a toast can be missed. Keep the text short; one message per toast. A repeated message reuses its `id`, so it doesn't stack up.
- Contrast: text 16.1:1, the icons 4.6:1 or more, the focus ring 10.1:1, on every wall.

**Bootstrap:** the toast and the stack build on Bootstrap's `.toast` and `.toast-container` classes, but not its Toast plugin: the plugin restarts the whole delay after a hover instead of going on with what was left, so it can't drive the countdown line; it fades one toast in place rather than moving the stack; and the app, not the plugin, owns which toasts exist.

## Baseline components

FwButton (`text`, `sm`: the action and the icon-only close button), FwIcon. Bootstrap's `.toast` and `.toast-container`.

## Tokens

New semantic tokens (promoted from provisional): `color-bg-inverse`, `color-text-default-on-inverse`, `color-border-default-focus-on-inverse`. New component tokens: `toast-width` (520px), `toast-edge-width` (4px). Also used: `color-bg-success`, `color-bg-danger`, `color-bg-info`, `color-bg-warning`, `type-body-md`, `type-label-md`, `size-control-lg`, `size-icon-md`, `radius-sm`, `radius-md`, `space-1`, `space-1-5`, `space-2`, `space-4`, `space-6`, `border-width-1`, `motion-duration-md`, `motion-duration-fast`, `motion-easing-enter`, `motion-easing-exit`, `motion-easing-standard`, `focus-ring-width`, `focus-ring-offset`.

## Differences from the spec

Against the old spec ([old Felixworks design system](https://claude.ai/artifact/88rPANmhLE7giGajJbHE55), `components/FwToast` and `components/FwToastStack`, version 1796371826-542a), the design input for this build:

- `variant="danger"`, not `error`: the word of the tokens, FwButton and the app's `fireToast` (`type: 'danger'`).
- New: `title`, an action (`actionLabel`, `actionTo`, the `action` event; the app's "open the invoice" toast), Escape, the `close` reason, `position="top"` and the `useToasts()` queue. The old spec had no action on purpose; a toast with one never closes by itself (WCAG 2.2.1).
- FwToastStack is not teleported to `body`: the app places it once in its root, so it stays inside the app's `data-theme`. It announces through two live regions of its own that exist before any toast; the old spec relied on each new toast's own role, which screen readers often miss.
- The close button's hover is a 1px frame (the app's look), not an 8% / 16% tint: there is no token for a tint on the dark fill.
- Without motion the countdown line is not drawn (the time still runs and pauses); the old spec kept it animating.
- On the Blue wall the toast is `color-bg-inverse`, navy like the wall (1.1:1 against it); the old spec used `#162a3f` there. On the wall itself the status edge, the icon and the line set it apart; over a Blue card (`#162a3f`) it is darker. To decide with design.
