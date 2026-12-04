import { onBeforeUnmount } from 'vue'

interface ListboxRow {
    disabled?: boolean
    label: string
}

/** Text for a search match: case and accents don't count, so "cafe" finds "Café". */
export function normalizeSearch(text: string): string {
    return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase()
}

/** The rows whose label contains `query`, ignoring case and accents. All rows when `query` is blank. */
export function filterBySearch<T extends ListboxRow>(rows: T[], query: string): T[] {
    const words = normalizeSearch(query.trim())
    if (!words) return rows
    return rows.filter(row => normalizeSearch(row.label).includes(words))
}

/** The index of the first enabled row from `start` in direction `step`, stopping at the ends. -1: none. */
export function enabledFrom(rows: Pick<ListboxRow, 'disabled'>[], start: number, step: 1 | -1): number {
    for (let index = start; index >= 0 && index < rows.length; index += step) {
        if (!rows[index].disabled) return index
    }
    return -1
}

/**
 * Type-ahead for a listbox. Call it in `setup`. `find(key, rows, active)` gives the index of the next enabled row that
 * starts with the letters typed in quick succession (the same letter again: the next one), or undefined.
 */
export function useTypeahead() {
    let typed = ''
    let timer: ReturnType<typeof setTimeout> | undefined

    function find(key: string, rows: ListboxRow[], active: number): number | undefined {
        clearTimeout(timer)
        timer = setTimeout(() => {
            typed = ''
        }, 500)
        const repeated = typed.length > 0 && [...typed].every(letter => letter === key)
        typed += key
        const words = normalizeSearch(repeated ? key : typed)
        const start = repeated ? active + 1 : 0
        const order = [...rows.keys()].map(offset => (start + offset) % rows.length)
        return order.find(index => !rows[index].disabled && normalizeSearch(rows[index].label).startsWith(words))
    }

    onBeforeUnmount(() => clearTimeout(timer))

    return find
}

/** A printable key without a modifier: a letter for type-ahead. */
export function isTypeaheadKey(event: KeyboardEvent): boolean {
    return event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey
}
