# FwToggle

An on/off switch for a setting that takes effect at once: a 40 × 24px track that fills when on, with a 16px knob that slides across. Bootstrap's `.form-check.form-switch` with a native `<input type="checkbox" role="switch">`.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwToggle`, version 1796374499-6fe0 (from the old design system's FwToggle).

## Use

```vue
<FwToggle v-model="travelTime" :label="t('hours.travelTime')" />
<FwToggle v-model="notify" layout="between" :label="t('settings.notify')" :description="t('settings.notifyHelp')" />
<FwToggle v-model="visible" layout="stacked" :label="t('event.visibleForAgencies')" />
<FwToggle :model-value="invoiced" :loading="saving" :loading-label="t('states.saving')" :aria-label="t('hours.invoiced')" @update:model-value="save" />
<FwToggle v-model="terms" :label="t('signup.terms')" :error="submitted && !terms" :error-text="t('errors.acceptTerms')" />
```

- For settings that apply right away. In a form that needs Save, use FwCheckbox.
- The label names the setting, not the action: "Reistijd meetellen", not "Zet reistijd aan".
- Without a visible label, pass `aria-label`; without either it warns in development.
- To save first, bind `:model-value` (not `v-model`) and set `loading` while saving: the switch stays where it was until you set the new value.
- On a dark row in the beige theme, set `data-theme="blue"` on the row. There is no outline variant.

## Layouts

| `layout` | Use for |
| --- | --- |
| `inline` (default) | Switch, then label. Short settings in a list. |
| `between` | Label and description left, switch right, full width. Settings lists and table rows. |
| `stacked` | Label above the switch (`type-label-sm`), in forms where every field has its label above. |

The whole row is the target.

## States

| State | How |
| --- | --- |
| Hover, pressed | The knob nudges 2px towards the other side; an off ring turns `color-border-field-strong-hover` |
| On | Track `color-bg-accent-selected`, knob `color-icon-default-on-inverse`, slid 16px |
| Focus | `focus-ring` around the track |
| Disabled | `opacity-disabled`, skipped by Tab |
| Loading | Spinner in the knob, clicks ignored, `aria-busy`, `loading-label` read out |
| Error | Off and `error`: a `color-border-danger-strong` ring, a `color-icon-danger` knob and `error-text` with a warning icon |
| Error, on | On and `error`: the track fills `color-bg-action-danger`, the knob stays white |

The white knob on the blue wall's orange track is 2.1:1, a known gap kept to match the app; the filled track and the knob position still show the state.

## Accessibility

- Native checkbox with `role="switch"`: Tab, Space, read out as on or off.
- `aria-describedby` points at the description and the error text; `aria-invalid` with `error`.
- Forced colors: a `CanvasText` track, on is `Highlight` with a `HighlightText` knob, disabled is `GrayText`.

## Skeleton

`skeleton`: FwSkeleton shapes in the real sizes while the data loads, `aria-busy` on the root, nothing to click. See the Skeleton story.
