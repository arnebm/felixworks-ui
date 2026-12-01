# FwCheckbox

A 20px checkbox with a label, optional helper text and an `aside` slot, for a single yes/no or a list of independent choices.

Built from spec: [Felixworks design system](https://claude.ai/artifact/88rPANmhLE7giGajJbHE55), `components/FwCheckbox`, version 1796134864-20f0 (2026-12-01).

## Use

```vue
<FwCheckbox v-model="terms" :label="t('signup.terms')" :error="submitted && !terms" />

<FwCheckbox v-model="days" value="sat" :label="t('day.sat')" />
<FwCheckbox v-model="days" value="sun" :label="t('day.sun')" />

<FwCheckbox v-model="night" variant="card" :label="t('shift.night')" description="18:00 – 02:00">
    <template #aside>€ 24</template>
</FwCheckbox>

<FwCheckbox locked :label="t('function.bar')" :description="t('function.requiredHelp')" />

<FwCheckbox :model-value="invoiced" :loading="saving" :loading-label="t('common.saving')"
    :label="t('hours.invoiced')" @update:model-value="save" />
```

- `v-model` is a boolean, or an array of values together with `value`.
- States: default, hover, pressed, checked, `indeterminate`, focus-visible, `disabled`, `locked`, `loading`, `error`, `preview`. See the spec's README for the exact look of each.
- `locked` is for options that must stay on; `disabled` is for options that can't change right now.
- Always pair `error` with an error text: colour is never the only cue.
- Without a visible label, pass `aria-label`.
- Uses FwIcon (Phosphor `check` and `minus`, bold), so the app loads `@phosphor-icons/web/bold`.

## Differences from the spec

- No FwCheckboxGroup context yet: the spec's `inject('fwCheckboxGroup')` comes with FwCheckboxGroup.
