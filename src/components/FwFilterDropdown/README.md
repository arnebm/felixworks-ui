# FwFilterDropdown

A filter button that opens a panel with the filter's own content: a range, a few fields, a checkbox list with Wissen and Klaar. A filled caret on the button, and a dot on its corner while a filter is applied.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwFilterDropdown`, version 1796658660-b066, rebuilt from the [old Felixworks design system](https://claude.ai/artifact/88rPANmhLE7giGajJbHE55)'s FwFilterDropdown.

## Use

```vue
<FwFilterDropdown :label="t('felixConnect.filters.hourlyRate')" :active="min > 0 || max < maxRate"
    :active-label="t('filters.active')">
    <template #default="{ close }">
        <!-- the filter's own content; fields inside take surface="card" -->
        <FwButton :label="t('common.done')" @click="close" />
    </template>
</FwFilterDropdown>
```

- For a filter that needs its own inputs. A list of options to pick several from is FwMultiSelect; one option is FwSelect.
- Built on FwPopover (free content): the panel, its placement, Esc, outside click and the focus handling are FwPopover's.
- `active`: a dot on the button's top-end corner in `color-text-highlight`, ringed in the surface colour. `activeLabel` is read out after the label.
- `align` `end` for a filter at the end of a toolbar. `variant` `tertiary` in a dark toolbar. `surface="card"` on a card.
- `v-model:open` shows the panel open in docs and mockups.

## Accessibility

- The button is a native `<button>` (FwButton) with `aria-haspopup="dialog"` and `aria-expanded`; the panel is a non-modal `dialog` named by the label.
- Opening moves the focus to the first field in the panel; Esc and `close` give it back to the button. Tab past the panel closes it.
- The dot is decorative: the state is read out through `activeLabel` ("Duur, Filter actief"). In forced colours the dot is `Highlight`.

## Skeleton

`skeleton`: a skeleton rect the size of the button (40px high, `radius-md`). `aria-busy`, nothing to click or focus.

## Differences from the spec

None.
