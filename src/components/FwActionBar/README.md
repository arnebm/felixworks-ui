# FwActionBar

The bar that floats up at the bottom of the screen once rows in a list are selected: how many are selected, a button to clear the selection, and the actions for the selection, with at most one primary action (Figma: FW-870 handoff, selection bar).

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwActionBar`, version 1796383882-72a4; `shadow-floating` from version 1796906588-a34c.

It replaces nothing one to one: today the app has no selection bar. Bulk work goes through a button in the page header that opens a modal (`BatchActionModal` in Facturatie) or one row at a time. The FW-870 handoff boards (in- and out-registration lists 1.3, 1.5, 1.6, 1.8, Te verwerken uren 2.2 and the agency variants) draw a hand-built bar for it; this is that bar. Actions on the whole list (Alles opsturen, Alles goedkeuren) are not selection actions and stay as buttons in the page header.

## Use

```vue
<FwActionBar
    :count="selected.length"
    :label="t('hours.selected', selected.length)"
    :description="t('hours.total', { hours: total })"
    :clear-label="t('common.clearSelection')"
    :primary-label="t('hours.send')"
    primary-icon="paper-plane-tilt"
    :primary-loading="sending"
    :primary-loading-label="t('hours.sending')"
    @clear="clearSelection"
    @primary="send"
>
    <template #actions>
        <FwButton variant="tertiary" :label="t('checkOut.meal')" @click="toggleMeal" />
    </template>
</FwActionBar>
```

| Prop | | |
| --- | --- | --- |
| `count` | number | Required. The number of selected rows. The bar shows while it is above 0 and hides at 0; the app owns the selection. |
| `label` | string | Required. The selection text, translated with the plural done by the app: "3 medewerkers geselecteerd". Announced politely when it changes, and the bar's accessible name unless `ariaLabel` is set. |
| `description` | string | A second line under the label: "Totaal 24:30 uur". |
| `clearLabel` | string | Required. The clear button: "Selectie wissen". |
| `primaryLabel` | string | The one primary action: "Opsturen", "Goedkeuren". Leave it out when the bar has none (the in-registration list). |
| `primaryIcon` | Phosphor icon name | An icon before the primary label. |
| `primaryDisabled` | boolean | The primary action can't be used for this selection. |
| `primaryLoading`, `primaryLoadingLabel` | boolean, string | The primary action is busy: FwButton's spinner, clicks blocked; `primaryLoadingLabel` is read out ("Bezig met opsturen"). |
| `ariaLabel` | string | The bar's accessible name when the label alone doesn't say it: "Acties voor de selectie". |
| `inline` | boolean | In place in the page flow instead of floating: documentation, previews and the footer of a side panel. |

Slot `actions`: the app's own buttons, before the primary action (Eindtijd en pauze, Maaltijd and Beoordelen in the out-registration list). FwButton `tertiary`; a button that opens a menu of more actions goes here too.

Events: `clear` (the clear button), `primary` (the primary action; not while it is disabled or loading). Other attributes (`id`, `class`, `data-*`) go to the bar.

## Look

| Part | How |
| --- | --- |
| Bar | Fill `color-bg-card` (white on Beige and Coperama, deep blue on Blue), `shadow-floating` (15% black on all four sides, so the bar stands clearly on top of the page; the same as FwPopover), `radius-lg`, padding `space-4` by `space-6`, text `color-text-default`. |
| Place | Fixed to the bottom centre of the screen, `action-bar-offset` (`space-8`, 32px) up plus the phone's safe area, at most `action-bar-max-width` (960px) wide and `space-4` from each screen edge. Stacks at `action-bar-z-index` (1030, Bootstrap's fixed level): above the page and sticky headers, under modals and toasts. |
| Selection | The label in `type-label-md`, the description under it in `type-body-sm` and `color-text-muted`; then the clear button, FwButton `text` (underlined), `space-6` away. |
| Actions | On the right, `space-3` apart: the `actions` slot, then the primary action, FwButton `primary`. |
| Too narrow | The two groups sit `space-6` apart in one row; when they don't fit, the actions wrap under the selection, `space-4` lower, and stay on the right. Next the clear button wraps under the text, then the action buttons under each other. The text keeps its content width up to the width of the bar, so the label only wraps inside itself when it is wider than the bar, and nothing ever overlaps. No breakpoint: it follows the room it has. |
| Inline | Static, the full width of its container, no z-index. |

**Motion:** the bar slides up `space-3` and fades in (`motion-duration-md`, `motion-easing-enter`), and leaves the same way, quicker (`motion-duration-fast`, `motion-easing-exit`). With reduced motion it just appears and disappears.

**Forced colours:** the fill and the shadow vanish, so the bar gets a 1px `CanvasText` outline. The buttons keep FwButton's own forced-colours look.

## Skeleton

None: the bar only shows once the user has selected rows, so it never waits for data. While the list loads, the bar is not there. A busy primary action uses `primaryLoading`.

## Behaviour and accessibility

- **Landmark:** a `<section>` named by its label (`aria-labelledby`) or `ariaLabel`, so it is a region screen reader users can jump to.
- **Announcement:** a visually hidden `role="status"` outside the bar is always in the page and carries the label while the bar shows, so "3 medewerkers geselecteerd" is read when the bar appears and every time the count changes, without moving focus.
- **Focus** stays where the user is: the bar never takes focus when it appears. Place it in the DOM right after the list, so Tab reaches it after the rows.
- **Clearing:** the clear button emits `clear`; the app empties the selection and moves focus back to the list (the select-all checkbox), because the bar and its focused button disappear.
- **Esc** does nothing: a stray key press never throws the selection away.
- What an action does next (a confirm modal, a toast with Ongedaan maken) is the app's.
- With a toast stack at the bottom centre too, lift the stack above the bar while it shows (the bar's height plus `action-bar-offset`), so the two never overlap.
- Keep page content clear of the floating bar: give the list's page bottom padding of the bar's height plus the offset while it shows.
- Contrast: the label 14:1 on white (Beige), white on deep blue (Blue); the description `color-text-muted` 4.5:1 or more on both cards.

## Baseline components

[FwButton](../FwButton/README.md) for the clear button (`text`) and the primary action (`primary`, with its `loading`). The `actions` slot takes FwButtons.

## Tokens

`color-bg-card`, `color-text-default`, `color-text-muted`, `shadow-floating`, `radius-lg`, `space-3`, `space-4`, `space-6`, `type-label-md`, `type-body-sm`, `border-width-1`, `motion-duration-md`, `motion-duration-fast`, `motion-easing-enter`, `motion-easing-exit`, and three new component tokens:

| Token | Value | |
| --- | --- | --- |
| `action-bar-max-width` | 960px | The widest the floating bar gets. |
| `action-bar-offset` | `{space.8}` (2rem) | The distance from the bottom of the screen. |
| `action-bar-z-index` | 1030 | Bootstrap's fixed level; moves to the layout family's z-index scale when that comes in. |

## Differences from the spec

None.
