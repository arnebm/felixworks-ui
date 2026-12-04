# FwAvatar

A square photo of a person or company. Without a photo, or when it fails to load, it shows the initials on the accent fill.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwAvatar`, version 1796376440-339c (from the old design system's FwAvatar, with initials added).

## Use

```vue
<FwAvatar :src="employee.photoUrl" :name="employee.name" />
<FwAvatar :src="company.logoUrl" :name="company.name" size="lg" />
<FwAvatar :name="employee.name" :label="employee.name" size="xl" />   <!-- no name printed next to it -->
```

- Always pass `name`: it gives the initials when there is no photo.
- Decorative by default, because the name is almost always printed next to it. Pass `label` only when it stands alone.
- It is not interactive; in a button or link, that element gets the focus and the name.
- `skeleton`: while the data loads, a skeleton square in the avatar's size and corners (see FwSkeleton).

## Sizes

| `size` | px | Radius | Initials |
| --- | --- | --- | --- |
| `sm` | 32 (`size-control-sm`) | `radius-sm` | `type-label-sm` |
| `md` (default) | 48 (`size-control-lg`) | `radius-sm` | `type-label-md` |
| `lg` | 64 (`avatar-size-lg`) | `radius-md` | `type-heading-sm`, medium |
| `xl` | 96 (`avatar-size-xl`) | `radius-md` | `type-heading-lg`, medium |

## Look

- Photo: covers the square, fading in once it has loaded; the initials show until then.
- No photo, or it fails: `color-bg-accent` with the initials in `color-text-action-accent` (7.6:1 on orange, 4.7:1 on Coperama's teal). A new `src` is tried again.
- Initials: the first letter of the first and the last word ("Jan de Vries" is JV, "Sanne" is S); characters that aren't letters are skipped. `initials` overrides them (at most two).
- The accent fill is 1.9:1 against the beige wall: the square is decoration, the initials carry the content. Forced colors: a `CanvasText` border and initials.
