# FwSkeleton

A placeholder shape for content that is still loading, in exactly the room of the text, image or control it stands in for, with the shimmer sweep.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwSkeleton`, version 1796378122-9da4.

## Use

```vue
<FwSkeleton />                                     <!-- one line of body-md, full width -->
<FwSkeleton type="heading-lg" width="40%" />       <!-- a heading -->
<FwSkeleton type="body-sm" :lines="3" />           <!-- a paragraph, the last line 60% -->
<FwSkeleton shape="rect" :height="160" />          <!-- an image or a chart -->
<FwSkeleton shape="rect" :width="96" :height="24" radius="pill" />  <!-- a badge -->
<FwSkeleton shape="circle" :size="24" />           <!-- an icon -->
<FwAvatar skeleton size="lg" />                    <!-- a component draws its own -->
```

- `text` takes the line-height and font size of its `type`, so a skeleton line is exactly as tall as the text. `width`, `height` and `size` take a number (px) or any CSS length.
- Shapes are `aria-hidden`. Set `aria-busy="true"` on the region that loads, and say "loading" once for the page (one `role="status"` line), not per shape.
- Colours: `color-bg-skeleton` and `color-bg-skeleton-shine`, per theme. On a surface that does not follow the wall, set `--fw-skeleton-fill` and `--fw-skeleton-shine` on its root.
- Shimmer: a 110° band, `skeleton-shimmer-duration` (2.5s), linear. A flat fill with `prefers-reduced-motion`; a `GrayText` outline in forced-colors mode.

## The `skeleton` prop

A component that shows data gets a `skeleton` prop and draws its own placeholder from FwSkeleton in its real size, with `aria-busy` on its root. Named `skeleton`, not `loading`: on FwButton and FwToggle `loading` means "busy saving". First one: FwAvatar.

## Differences from the spec

None.
