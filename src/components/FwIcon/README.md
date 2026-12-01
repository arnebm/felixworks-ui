# FwIcon

Renders one Phosphor 2.1 icon from the web font, sized to the icon tokens.

Built from the earlier Felixworks design system spec (`components/FwIcon`, version 1796134864-20f0). The current spec, [Felixworks Sync PoC](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), has no FwIcon yet: it names Phosphor (`@phosphor-icons/web`) as the icon set.

## Use

```vue
<FwIcon name="calendar-blank" />
<FwIcon name="caret-down" weight="fill" size="sm" />
<FwIcon name="info" :label="t('common.moreInfo')" />
```

- `name` is typed as `PhosphorIconName`, generated from the installed `@phosphor-icons/web` with `yarn icons`.
- `weight`: `regular` (default), `bold`, `fill`. `size`: `sm` (16px), `md` (24px) or a number of pixels.
- Colour comes from `currentColor`: set `color` on the parent with a token.
- Decorative by default (`aria-hidden`). Pass a translated `label` when the icon carries meaning on its own.
- The app loads the Phosphor CSS for each weight it uses (`@phosphor-icons/web/regular`, `/bold`, `/fill`).

## Differences from the spec

- Without icon size tokens in the current spec, `sm` and `md` fall back to 16px and 24px.
- `PhosphorIconName` is generated from the installed package instead of copied from the spec's `phosphor-icons.ts`.
