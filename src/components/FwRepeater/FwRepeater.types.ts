/** One column header. */
export interface FwRepeaterColumn {
    /** Identifies the column. */
    key: string
    /** The header text (translated). */
    label: string
    /** A grid track: `'2fr'`, `'8rem'`. Default `1fr`. */
    width?: string
}

/** `default` for settings ladders in modals and cards; `compact` for popovers and other narrow forms. */
export type FwRepeaterDensity = 'compact' | 'default'

export interface FwRepeaterProps<T extends object = Record<string, unknown>> {
    /** The add button's text (translated), e.g. "Reiskosten type toevoegen". */
    addLabel: string
    /** Column headers. Without them there's no header and the row slot fills one column. */
    columns?: FwRepeaterColumn[]
    /** Makes the row that "add" appends. Give it a stable `id`. */
    createRow: () => T
    /**
     * `default`: a full-width add row (FwAddButton) and a remove column on every row. `compact`, for popovers and
     * other narrow forms: a small text button "+ add", tighter rows, and the remove column only while there are more
     * rows than `min`. Default `default`.
     */
    density?: FwRepeaterDensity
    /** The whole editor can't be changed: no add or remove, and the slots get `disabled` for their fields. */
    disabled?: boolean
    /** An error for the whole list (translated), shown under the rows, e.g. "Pauzes overlappen elkaar". */
    errorText?: string
    /** With the `fixed` slot: that row's name for screen readers (translated). */
    fixedLabel?: string
    /** The name of the whole list for screen readers (translated). Not shown. */
    label: string
    /** The most rows. At the maximum the add button is gone. */
    max?: number
    /** The fewest rows. At the minimum the remove buttons are gone. Default 0. */
    min?: number
    /** The rows (`v-model`). */
    modelValue?: T[]
    /** The remove button's name per row (translated), e.g. `i => t('removeRule', [i + 1])`. */
    removeLabel: (index: number) => string
    /** One error text per row, by index (`undefined` for none), shown under that row. */
    rowErrors?: (string | null | undefined)[]
    /** The row field, or a function, that keeps rows apart. Default `'id'`; rows without one get a key of their own. */
    rowKey?: string | ((row: T) => number | string)
    /** The name of each row for screen readers. Default: `label` and the row number. */
    rowLabel?: (index: number) => string
    /** Loading: the headers stay, `skeletonRows` rows of field-sized blocks and the add button's skeleton. */
    skeleton?: boolean
    /** How many skeleton rows. Default 2. */
    skeletonRows?: number
}
