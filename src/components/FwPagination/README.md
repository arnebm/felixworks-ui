# FwPagination

Page numbers with previous and next arrows and a results text ("Resultaten: 26-50 van 90") under a long list or table. The current page is filled; the other numbers fold into an ellipsis, with the same number of cells on every page, so the row keeps its width while you page.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwPagination`, version 1796656205-1db1, rebuilt from the [old Felixworks design system](https://claude.ai/artifact/88rPANmhLE7giGajJbHE55)'s FwPagination.

## Use

```vue
<FwPagination v-model="page" :total="clients.total" :page-size="clients.per_page"
    :aria-label="t('pagination.name')" :results-label="t('pagination.results')"
    :prev-label="t('pagination.previous')" :next-label="t('pagination.next')" :page-label="t('pagination.page')"
    :loading="pending" :loading-label="t('pagination.loading')"
    :error="failed" :error-label="t('pagination.failed')" :retry-label="t('common.retry')" @retry="reload"
    :empty-label="t('pagination.noResults')" @change="fetchClients" />

<!-- the page in the URL: the numbers are links, a plain click goes through the router -->
<FwPagination v-model="page" :page-to="(p) => ({ query: { ...route.query, page: p > 1 ? p : undefined } })" … />
```

- For a list the server pages by number (Laravel's `total` and `per_page`). A list that grows as you scroll has no page numbers.
- `change` fires when the user goes to a page: fetch on it. It does not fire when you set the page, or when a shrinking `total` moves it back to the last page.
- `loading` while the page loads: the page the user chose is already current, the other cells ignore clicks.
- `error` keeps the numbers usable, so the user can try another page or `retry`.
- `total` 0 shows `emptyLabel` alone, or nothing without it.
- Move focus to the top of the list yourself when you replace its contents; the pagination keeps focus on the button pressed.

## Numbers and ellipsis

The first and last page always show, `siblings` (1) numbers on each side of the current page, the rest an ellipsis: 2 × `siblings` + 5 cells.

```
page 1-4    1 2 3 4 5 … 20
page 10     1 … 9 10 11 … 20
page 17-20  1 … 16 17 18 19 20
```

## Accessibility

- A `<nav>` named by `label` (`aria-labelledby`) or `ariaLabel`; it warns in development without either.
- `aria-current="page"` on the current page, each number named by `pageLabel` ("Pagina {page}").
- The ends and the loading state use `aria-disabled`, not `disabled`, so focus stays on the button pressed. A link at the end has no `href` but stays focusable. `disabled` takes the whole row out of the Tab order.
- The results text is a polite status; the error is `role="alert"`. The ellipsis is hidden from screen readers.

## Skeleton

`skeleton`: a 32px skeleton cell per cell of the row (the arrows included; 9 without a `total`), a `body-md` line for the results text when there is a `resultsLabel`, and the label line. `aria-busy`, nothing to click or focus.

## Differences from the spec

None.
