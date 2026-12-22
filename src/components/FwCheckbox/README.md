# FwCheckbox

A checkbox for an on/off choice the user saves later, or one option in a list: a 20px box that fills and draws its check in, a label, optional helper text and an `aside` slot. Renders a native `<input type="checkbox">` with Bootstrap's `.form-check` classes. In a list of related choices, put it in [FwCheckboxGroup](../FwCheckboxGroup/README.md).

Built from spec: [old Felixworks design system](https://claude.ai/artifact/88rPANmhLE7giGajJbHE55), `components/FwCheckbox`, version 1796371826-542a. Tokens: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), version of 2026-12-04.

## Use

```vue
<!-- on its own -->
<FwCheckbox v-model="terms" :label="t('signup.terms')" :error="submitted && !terms" />

<!-- table rows sharing one array; the header checkbox selects them all -->
<FwCheckbox v-model="selectedIds" :value="row.id" :aria-label="t('table.selectRow', { name: row.name })" />

<!-- helper text, a card, a locked option -->
<FwCheckbox v-model="travel" :label="t('hours.travel')" :description="t('hours.travelHelp')" />
<FwCheckbox v-model="night" variant="card" :label="t('shift.night')" description="18:00 – 02:00">
    <template #aside>€ 24</template>
</FwCheckbox>
<FwCheckbox locked :label="t('function.bar')" :description="t('function.requiredHelp')" />

<!-- saves on click: the box keeps its value until you set the new one -->
<FwCheckbox :model-value="invoiced" :loading="saving" :loading-label="t('states.saving')"
    :label="t('hours.invoiced')" @update:model-value="save" />
```

- Use it for independent on/off choices and multi-select lists, where nothing happens until the user saves. One of many: a radio. A setting that applies at once: FwToggle.
- Label it as a statement that is true when checked ("Reistijd meetellen"), not as a question or an action.
- Two or more checkboxes that belong together go in FwCheckboxGroup, so screen readers read the question with each option. Outside a group, checkboxes sit side by side on one line.
- Array `v-model` is for checkboxes that share one list but can't sit in a group, such as the rows of a table, each with its own checkbox and the header as "select all". For a list of options, use FwCheckboxGroup.
- `locked` is for options that must stay on (a required function); `disabled` is for options that can't change now. Never use `disabled` for "always on": it is faded and skipped by Tab.

## Variants

| Variant | Use for |
| --- | --- |
| `default` | Box and label. The whole row is the target, at least 40px high; the box is 20px and its whole 40px halo is clickable, also without a label (a table cell). |
| `card` | A bordered card is the target, with the label in medium weight. Put a price, badge or icon in the `aside` slot. Set it on the group. |

## States

| State | How |
| --- | --- |
| Empty | 2px ring in `color-border-field-strong`, `radius-sm` corners |
| Hover | A round 40px halo in `color-bg-default-hover` behind the box; an empty ring turns `color-border-field-strong-hover`. A card takes the halo colour as its background. Pressed keeps the hover look, as buttons do |
| Checked | The box fills with `color-bg-accent-selected` (navy on beige, Felix orange on blue) and the check (Phosphor `check`, bold, 16px) draws in from the left in `color-icon-default-selected`. A checked card gets a 2px `color-border-accent-selected` border |
| Mixed | `indeterminate`: the filled box with a dash (Phosphor `minus`); a click checks it. Read out as "mixed" |
| Focus | `@include focus-ring` around the box; around the card for `card` |
| Disabled | Native `disabled`, the whole checkbox at `opacity-disabled`, skipped by Tab |
| Locked | Always checked, in the quieter `color-bg-muted-strong`. The label stays at full strength. Clicks do nothing; `aria-disabled` is set, and it stays in the tab order so its description can be read |
| Loading | A spinner replaces the box, clicks are ignored, `aria-busy` is set and `loading-label` is read out. Without motion the spinner stands still |
| Error | Ring in `color-border-danger-strong`; checked, it fills `color-bg-danger` with a `color-icon-default` check. `aria-invalid` is set. Colour is never the only cue: show an error text (FwCheckboxGroup does) |
| Preview | An outlined box in the checked colour, with the check when a click would tick it, empty on a faint wash of the checked colour (navy on beige, orange on blue) when it would clear it. Only while the pointer is on the "select all" row of FwCheckboxGroup |

With motion, the fill and the halo fade in `motion-duration-fast` and the mark draws in with `motion-easing-enter`. Without motion the state changes at once.

## Accessibility

- A native checkbox: Tab to focus, Space to toggle; the label, the description and the aside all toggle it.
- `aria-describedby` points at the description, and inside a group at the group's helper and error text.
- Without a visible label, pass `aria-label`; without either it warns in development.
- Contrast, in every theme, on the wall and on a card: the empty ring 4.7:1 or more, the checked fill 6.9:1 or more, the check on its fill 7.6:1 or more, the locked fill 4.7:1 with its check 5.1:1, the error ring 4.2:1 and the check on the error fill 3.5:1. All above the 3:1 WCAG asks for controls.
- In forced-colors mode the box keeps a `CanvasText` ring and a checked box fills with `Highlight`.

## Skeleton

`skeleton`: FwSkeleton shapes in the real sizes while the data loads, `aria-busy` on the root, nothing to click. See the Skeleton story.

## Differences from the spec

- **Bootstrap:** a `.form-check` with a `.form-check-input` and `.form-check-label`, restyled through tokens, instead of a hidden input and a drawn box. The input is the box, so focus, forced colours and hit testing are the browser's own.
- **Tokens instead of component colours:** `checkbox-on-bg`, `-on-fg`, `-error-fg` and `-locked-fg` became the semantic tokens `color-bg-accent-selected`, `color-icon-default-selected`, `color-bg-muted-strong`, `color-border-field-strong` (with `-hover`) and `color-border-accent-selected`, so the radio and the toggle can use them too.
- **Hover:** the halo is `color-bg-default-hover` instead of the text colour at 8% (16% pressed); pressed keeps the hover look, as buttons do.
- **Card focus:** `:has(:focus-visible)` draws the ring around the card.
- **`aside`:** not interactive: the whole row toggles the checkbox.
