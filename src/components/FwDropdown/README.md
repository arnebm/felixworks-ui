# FwDropdown

A single-select dropdown: a trigger that shows the chosen option and opens a menu of radio options.

Built from spec: [Felixworks Sync PoC](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwDropdown`, version 1796136560-3804 (2026-12-01).

## When to use

- Choosing one value from a short or medium list (up to a few dozen), such as a location, a function or a status.
- For several values use a multi-select; for two or three options that should stay visible use radio buttons or a segmented control.

## Use

```vue
<FwDropdown
    id="location"
    v-model="location"
    :options="locations"
    :placeholder="t('general.forms.dropdown.selectOption')"
    :loading="loadingLocations"
    :loading-label="t('general.loading')"
/>
```

- `options`: `RadioOption[]` with `id`, translated `label`, `value`, optional `description` and `disabled`. The selection is matched by `id`.
- `v-model`: the selected option, or `null`. `change` fires with the chosen option; `open` and `close` with the menu.
- `placeholder`: what to choose ("Kies een locatie"), not "Select".
- `id`: a stable base for the element ids (`dropdown-toggle-{id}`, `dropdown-menu-{id}`, `radio-{id}-{option.id}`) when the dropdown sits in a form or tests look for it.
- The dropdown fills its container's width.
- The wall: inside `data-theme="light"` (beige wall, the default) or `data-theme="dark"` (blue wall).
- `beige`: on a white card on the beige wall, the trigger takes the page beige so it stands out.
- The default slot (scoped: `{ selected }`) replaces the trigger content.
- `open()` and `close()` are exposed, e.g. to show the menu open in docs.

## Behaviour

- Click the trigger to open or close. Clicking an option selects it and closes the menu; clicking outside or tabbing out closes it.
- Keyboard: ArrowDown or ArrowUp on the trigger opens the menu and focuses the selected (or first) option. Arrow keys move through the options and select them. Enter or Escape closes the menu and returns focus to the trigger.
- `loading` shows a spinner in the trigger and at the end of the list; with no options yet, the list shows one large spinner.
- `disabled` options are shown but can't be chosen. The selected option is set in medium weight.

## Looks per wall

- Beige wall: white trigger (`color-bg-field`) with a grey underline (`color-border-field`) that turns orange on hover and focus. Top corners `dropdown-trigger-radius`; menu with `shadow-overlay` and bottom corners `dropdown-menu-radius`.
- Blue wall: a medium-blue pill (`dropdown-trigger-radius-blue-wall`), no underline, cyan focus ring. The menu floats `space-2` below with `dropdown-menu-radius-blue-wall` corners and no shadow.
- The menu scrolls beyond `dropdown-menu-max-height`.

## Differences from the spec

- No text inside the component: `placeholder` has no default ("Selecteer een optie" in the spec), and a `loadingLabel` prop replaces the spec's hard-coded `aria-label="Laden"`. The label is rendered as visually hidden text, because an `aria-label` on a plain list item isn't announced.
- Font weight 500 (selected option) and opacity 0.3 (disabled trigger) are values, because the spec has no tokens for them.
- The spinner turns once a second only when the user allows motion (3s otherwise), the same speeds as the spec.
