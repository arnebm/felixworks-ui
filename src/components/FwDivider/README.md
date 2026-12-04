# FwDivider

A thin line between blocks or items: a horizontal rule between stacked sections, or a vertical line between items in a row. It draws the line only, no label or icon.

Built from: old Felixworks design system FwDivider, version 1796371826-542a (code → design). The current [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D) has no FwDivider spec yet.

## Use

```vue
<FwDivider spacing="md" />                                    <!-- between two blocks on a card -->
<FwDivider v-if="hasMore" decorative />                       <!-- only a visual break -->
<div class="d-flex align-items-center">
    <span>Planning</span>
    <FwDivider orientation="vertical" spacing="sm" />          <!-- between items in a row -->
    <span>Events</span>
</div>
<FwDivider orientation="vertical" :length="20" />             <!-- a fixed height, e.g. between icon buttons -->
```

- One line per boundary. Never stack dividers, and never put one at the very top or bottom of a card or list.
- Prefer white space (`space-4` or `space-6`) when the blocks are already clearly different; use a divider when rows of the same kind are grouped.
- `orientation`: `horizontal` (default) is an `<hr>`, full width. `vertical` is a line that stretches to the height of its row, at least 16px (`space-4`); `length` sets a fixed height in px.
- `tone`: `default` (`color-border-default`: cards, lists, popovers), `strong` (`color-border-default-strong`) or `subtle` (`color-border-default-subtle`).
- `spacing`: `none` (default, the parent's gap sets the rhythm), `sm` (`space-2`), `md` (`space-4`) or `lg` (`space-6`) on both sides, across the line's axis.
- The line is `border-width-1`, never coloured by state and not interactive. Bootstrap fades an `hr` to 25%; FwDivider resets that, so the colour is exactly the token. In forced-colors mode it is `CanvasText`.

## Accessibility

Horizontal is a native `<hr>`, announced as a separator. Vertical is a `span` with `role="separator"` and `aria-orientation="vertical"`. `decorative` makes both `role="presentation"` with `aria-hidden="true"`: use it when the line separates nothing a screen reader user needs to notice.

## Skeleton

None: a divider never waits for data. While the blocks around it load, it stays as it is.

## Differences from the spec

- The `on-dark` tone (`border-on-dark-subtle`) is left out: the design system has no on-inverse border token yet. It comes back with that token.
- A new `subtle` tone for `color-border-default-subtle`.
- `decorative` also sets `aria-hidden="true"`, next to `role="presentation"`.
- Tokens are the current names: `color-border-default` (was `border-default`), `color-border-default-strong` (was `border-strong`), `space-2`/`space-4`/`space-6` (was `space-8`/`space-16`/`space-24`).
