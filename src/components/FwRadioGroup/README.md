# FwRadioGroup

The group around [FwRadio](../FwRadio/README.md) options for one choice: a `<fieldset role="radiogroup">` with a legend, the required and optional marks, helper text, an error text, a layout (vertical, horizontal, cards), a loading state and a skeleton. It holds the value and the shared `name`, so the options only need a `value` and a label.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwRadioGroup`, version 1796655584-58b2, rebuilt from the [old Felixworks design system](https://claude.ai/artifact/88rPANmhLE7giGajJbHE55)'s FwRadioGroup.

## Use

```vue
<FwRadioGroup v-model="motivation" :legend="t('vacancy.motivation')" required orientation="horizontal"
    :options="[
        { value: 'notRequired', label: t('vacancy.motivationNotRequired') },
        { value: 'required', label: t('vacancy.motivationRequired') },
    ]" />

<!-- validation: the error under the options -->
<FwRadioGroup v-model="dateType" :legend="t('event.on')" required
    :error="submitted && !dateType" :error-text="t('errors.chooseOne')" :options="dateTypes" />

<!-- cards with a price: FwRadio children take the group's name, value and variant -->
<FwRadioGroup v-model="shift" :legend="t('shift.title')" variant="card" orientation="horizontal">
    <FwRadio value="day" :label="t('shift.day')" description="08:00 – 16:00"><template #aside>€ 18</template></FwRadio>
    <FwRadio value="evening" :label="t('shift.evening')" description="18:00 – 02:00"><template #aside>€ 24</template></FwRadio>
</FwRadioGroup>
```

- 2 to 5 options, all visible. More than five: FwSelect. A filter or mode that changes the page at once: FwSegmentedControl. Several may apply: FwCheckboxGroup.
- `v-model` is `null` until the user answers. There is no way to clear a choice: add a "Geen" option when no answer is valid.
- `horizontal` only for 2 to 3 short labels. Long or described options go vertical, or in cards.
- `change` fires when the user chooses, not when you set the value.
- `loading` while the choice saves: the options fade and a click or an arrow key changes nothing until you set it off.

## Accessibility

- A `<fieldset role="radiogroup">` named by its legend (`aria-labelledby`), or by `aria-label` without one; it warns in development without either.
- `aria-required` and `aria-invalid` on the group; `required` and `aria-invalid` on every radio.
- Every radio's `aria-describedby` points at its own description, then the helper and the error text.
- One Tab stop: the native radios share a `name`, so the arrow keys move and choose, skipping disabled options.
- Loading: `aria-busy` and `loadingLabel` in a status region.

## Skeleton

`skeleton`: the legend as a skeleton line, then one skeleton radio per option (per `options`, per FwRadio child, or 3) in the group's layout and variant. Helper and error text are left out. `aria-busy`, nothing to click or focus.

## Differences from the spec

None.
