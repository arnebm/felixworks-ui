# FwCheckboxGroup

A set of related [FwCheckbox](../FwCheckbox/README.md) options: a `<fieldset>` with a legend, an optional "select all" row that shows what it will do, helper text, an error text, a layout (vertical, horizontal, cards) and a loading state. It holds the value, an array, so the options only need a `value` and a label.

Built from spec: [old Felixworks design system](https://claude.ai/artifact/88rPANmhLE7giGajJbHE55), `components/FwCheckboxGroup`, version 1796371826-542a. Tokens: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), version of 2026-12-04.

## Use

```vue
<FwCheckboxGroup
    v-model="functions"
    :legend="t('event.functions')"
    required
    :select-all-label="t('common.selectAll')"
    :error="submitted && !functions.length"
    :error-text="t('errors.chooseFunction')"
    :options="[
        { value: 'bar', label: t('function.bar'), locked: true, description: t('function.requiredHelp') },
        { value: 'host', label: t('function.host') },
        { value: 'security', label: t('function.security'), disabled: true },
    ]"
/>

<!-- custom options: every FwCheckbox with a value takes part, select all included -->
<FwCheckboxGroup v-model="extras" :legend="t('shift.extras')" variant="card">
    <FwCheckbox value="meal" :label="t('extra.meal')" :description="t('extra.mealHelp')">
        <template #aside>€ 8</template>
    </FwCheckbox>
    <FwCheckbox value="parking" :label="t('extra.parking')" />
</FwCheckboxGroup>
```

- Up to about seven options. Longer lists, or lists that need search: FwMultiSelect.
- `horizontal` only for two to four short labels. Long or described options go vertical, or in cards.
- The browser can't check "choose at least one": validate it yourself and set `error` and `error-text`.

## Select all

`select-all-label` adds a row above the options, with a divider under it. It shows two or more options only.

- A click chooses every option the user can change, or clears them when they are all chosen. Disabled options keep their state; locked options stay on.
- It is mixed while only some are chosen.
- Hover previews the click: every option a click would change shows its coming state as an outlined box, with the check when it will be ticked, and empty on a faint wash of the checked colour when it will be cleared. Leaving, or clicking, ends the preview. It is a pointer hint only: keyboard and screen reader users get the result at once.
- It is not part of the value and has no `name`, so it is never submitted.

## States

| State | How |
| --- | --- |
| Required | An asterisk after the legend in `color-text-accent`, hidden from screen readers. Say "at least one" in the helper or error text when it matters |
| Optional | `optional-label` after the legend in `color-text-muted` |
| Error | Every option gets the error look and `aria-invalid`; the error text shows under the options with a `warning` icon in `color-icon-danger`, in `color-text-danger` |
| Disabled | The native fieldset `disabled`: every option disabled |
| Loading | A spinner after the legend, the options at `opacity-disabled` and not clickable, `aria-busy`, and `loading-label` read out |

Legend, helper and error text use `type-body-sm`.

## Accessibility

- A `<fieldset>` with a `<legend>`: screen readers read the question with each option. Without a legend, pass `aria-label`; without either it warns in development.
- Every option's `aria-describedby` points at the helper and the error text.
- Each checkbox is its own Tab stop, unlike radios; select all comes first.

## Skeleton

`skeleton`: FwSkeleton shapes in the real sizes while the data loads, `aria-busy` on the root, nothing to click. See the Skeleton story.

## Differences from the spec

- **Error text** in `color-text-danger` instead of the default text colour, so it reads as an error next to the icon.
- **Helper text** in `color-text-muted`, like the checkbox description.
- **No `aria-required` or `aria-invalid` on the fieldset:** neither is allowed on a group. Each option carries `aria-invalid`; "required" goes in the text.
