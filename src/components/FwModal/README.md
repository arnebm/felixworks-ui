# FwModal

A dialog over the page for a short task that has to be finished or cancelled before you go on: a confirmation, a small form, a choice (Figma: Modal).

> **Design only, for now.** FwModal is used in designs and in the design system, to show how a modal should look and behave. Felixworks-Frontend keeps `BootstrapModal` and the modal markup in `components/popup/modals` for now: don't switch the app to FwModal or rebuild it one to one from a design. Build that part with the app's own version and the content inside it (fields, buttons, texts) with the library components the design uses. FwModal may be merged, released and synced like any other component; that doesn't change this. See "Design-only components" in the [design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) README.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwModal`, version 1796406824-85f3.

It replaces the app's `BootstrapModal` wrapper and the `.modal-dialog` / `.modal-content` / `.modal-header` / `.modal-body` / `.modal-footer` markup that 87 modals in `components/popup/modals` repeat by hand, the `.form-modal` widths (`modal-medium`, `modal-large`, `modal-wide`, `modal-extra-wide`) and the `blue-wall` content class. It stays a Bootstrap modal: Bootstrap's plugin opens it, draws the backdrop, locks the page scroll and traps focus, as in the app today. Long forms belong on a page, not in a modal.

## Use

```vue
<FwModal v-model:open="deleteOpen" :title="t('event.deletePosting.title')" :close-label="t('general.buttons.close')"
    initial-focus="[data-initial-focus]">
    {{ t('event.deletePosting.description') }}
    <template #footer-start><FwButton variant="accent" :label="t('general.buttons.cancel')" data-initial-focus @click="deleteOpen = false" /></template>
    <template #footer-end><FwButton variant="danger" :label="t('general.buttons.delete')" @click="remove" /></template>
</FwModal>

<FwModal v-model:open="formOpen" as="form" size="md" :title="t('pool.add')" :description="t('pool.addHint')"
    :close-label="t('general.buttons.close')" :loading="saving" @submit="save" @hidden="reset">
    <FwSelect v-model="pool" :label="t('fields.pool')" :options="pools" />
    <template #footer-start><FwButton variant="accent" :label="t('general.buttons.cancel')" :disabled="saving" @click="formOpen = false" /></template>
    <template #footer-end><FwButton type="submit" :label="t('general.buttons.save')" :loading="saving" /></template>
</FwModal>
```

| Prop | | |
| --- | --- | --- |
| `v-model:open` | boolean | Open or closed. The modal sets it to `false` when the user closes it. |
| `title` | string | The title, and the dialog's name. The `title` slot replaces it. |
| `description` | string | A line under the title, read out with it (`aria-describedby`). |
| `closeLabel` | string | The name of the close button ("Sluiten"). Needed while it is `dismissible`. |
| `size` | `sm` (default), `md`, `lg`, `xl` | 400, 540, 800 or 1200px wide, never wider than the screen. `sm` for confirmations and short forms, `md` for forms, `lg` for two columns, `xl` for overviews. |
| `dismissible` | boolean, default `true` | Escape, the backdrop and the close button close it. Off for a choice that has to be made in the footer: no close button, and Escape or the backdrop give the dialog a small bounce. |
| `loading` | boolean | Busy saving: nothing closes it until it is done, `aria-busy`. Put `loading` on the footer button too. |
| `as` | `div` (default), `form` | `form`: the dialog box is one form, so a `type="submit"` button in the footer submits it (Enter in a field too); the modal emits `submit`. |
| `initialFocus` | string | A CSS selector inside the modal that gets focus when it opens: the first field, or Annuleren in a danger confirm. Default: the dialog itself. |
| `inline` | boolean | The dialog box in place, open, without backdrop, focus trap or Bootstrap: for docs, previews and Claude designs. |
| `skeleton` | boolean | See Skeleton. |

Events: `update:open`, `close` (the user closed it: Escape, the backdrop, the close button or a `data-bs-dismiss="modal"` button; not when the owner sets `open`), `shown` and `hidden` (after the transition; reset a form on `hidden`), `submit` (`as="form"`).

Slots: default (the body), `title`, `footer-start` (the way out: FwButton `accent` "Annuleren"), `footer-end` (the main action: FwButton `primary`, `danger` for a destructive one, `success` to confirm). Without footer slots there is no footer.

## Look

| Part | How |
| --- | --- |
| Dialog | the wall it is opened from: `color-bg-page` (beige on Beige and Coperama, navy on Blue), text `color-text-default`, `radius-2xl` (32px), no border, no shadow (depth is flat: the backdrop sets it apart). Width `modal-width-sm` 400, `-md` 540, `-lg` 800, `-xl` 1200px; centred, `space-8` from the screen edges. |
| Padding | `space-8` (32px) around, `space-6` (24px) between the header, the body and the footer. |
| Title | `type-heading-md` (24/30px, regular) in `color-text-accent`: navy on Beige and Coperama, orange on Blue, as the app's form modals. An `h2`. |
| Description | `type-body-sm` in `color-text-muted`, `space-1` under the title. |
| Close button | FwButton `text`, icon-only `x` (`size-icon-md`) on a 40px hit area, top right; the icon sits on the content edge and on the title's first line. Focus ring as every button. |
| Body | `type-body-md`. Scrolls when the dialog is taller than the screen; the header and footer stay. A 1px `color-border-default` line under the header and above the footer shows while there is more to scroll to on that side. |
| Footer | `footer-start` on the left, `footer-end` on the right, `space-4` between buttons. |
| Backdrop | Bootstrap's: black at 50%, the app's backdrop today. |
| Phone (under 576px) | full width with `space-4` (16px) from the edges, `space-6` padding, `space-4` between the parts; the footer buttons are full width and stacked, the main action on top. Not full screen: the app has none. |

**Motion:** the backdrop and the dialog fade in (`motion-duration-fast`, `motion-easing-standard`) and the dialog rises `space-2` into place (`motion-duration-md`, `motion-easing-enter` in, `motion-easing-exit` out). Not dismissible: Escape or the backdrop scale it to 102% and back. With reduced motion it appears and goes at once, and there is no bounce animation.

**Forced colours:** the fill vanishes against the backdrop, so the dialog gets a 1px `CanvasText` frame. The scroll lines are a hint only.

## Skeleton

The modal frame never waits for data: it opens at once. The content can, when it is fetched after opening (an overview, a list to pick from). `skeleton`: three `body-md` skeleton lines in the body (the last at 60%), a `heading-md` bar of 12rem in the title when there is no `title`, no footer, `aria-busy` on the dialog. The close button stays, so there is always a way out. Use it only for content that loads; `loading` is for saving.

## Behaviour and accessibility

- **Bootstrap's modal plugin** (`Modal.getOrCreateInstance`), with a static backdrop and its own keyboard close off: Escape and a click on the backdrop come to the modal, which closes when it is `dismissible` and not `loading`, and otherwise lets Bootstrap bounce. `v-model:open` follows Bootstrap's `show`, `shown`, `hide` and `hidden` events, also for a `data-bs-dismiss="modal"` button inside.
- **Dialog:** `role="dialog"`, `aria-modal="true"` (set by Bootstrap while open), named by the title (`aria-labelledby`), described by `description` (`aria-describedby`), `aria-busy` while `loading` or `skeleton`.
- **Focus:** moves into the dialog on open (to `initialFocus`, else the dialog), Tab and Shift+Tab stay inside, and focus returns to the element that opened it when it closes (if that is still on the page).
- **Escape** closes it, unless something inside already used it: a select closing its list.
- **Teleported** to the end of `body`, as Bootstrap wants, so no parent clips it or stacks above it. It takes the `data-theme` of the place it is used, so a modal opened on the Blue wall is blue.
- **Content** is mounted only while open, so a form starts fresh every time.
- **Unmounted while open** (a route change): it closes first, so the backdrop goes and the page scrolls again.
- **Danger confirm:** start focus on Annuleren (`initialFocus`), so Enter doesn't delete.
- Contrast: the title is 14.8:1 navy on beige and 7.6:1 orange on navy; body text 4.5:1 or more on both walls; the close icon 3:1 or more.

## Baseline components

FwButton (close button and the footer actions), FwSkeleton. Bootstrap's modal plugin and markup (`.modal`, `.modal-dialog-centered`, `.modal-dialog-scrollable`, `.modal-content`), restyled through its `--bs-modal-*` variables.

## Tokens

`color-bg-page`, `color-text-default`, `color-text-accent`, `color-text-muted`, `color-border-default`, `radius-2xl`, `space-1`, `space-2`, `space-4`, `space-6`, `space-8`, `type-heading-md`, `type-body-md`, `type-body-sm`, `size-control-md`, `size-icon-md`, `border-width-1`, `motion-duration-fast`, `motion-duration-md`, `motion-easing-standard`, `motion-easing-enter`, `motion-easing-exit`. New component tokens: `modal-width-sm` (400px), `modal-width-md` (540px), `modal-width-lg` (800px), `modal-width-xl` (1200px).

## Differences from the spec

Built from a new spec, written with this build; it differs from the old design system's FwModal (the earlier artifact) on purpose:

- **Bootstrap's modal plugin** opens it, draws the backdrop, locks the scroll and traps focus, as the app's modals do today, instead of its own backdrop, focus trap and scroll lock.
- **Sizes** follow the app's widths (400, 540, 800, 1200px) instead of 400, 460 and 640px; there is no `width` prop and no `radius` prop (always `radius-2xl`).
- **The title** is `type-heading-md` (regular) in `color-text-accent`, as the type scale says for modal titles, not 24px medium.
- **No `error` banner** yet: field errors stay on the fields, and a form-level message waits for an alert component.
- **`dismissible`, `as="form"`, `skeleton`, `shown` and `hidden`** are new.
- The phone breakpoint (576px, Bootstrap's `sm`) is a literal until the layout tokens are in.
