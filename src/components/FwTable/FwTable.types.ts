/** start (text), end (amounts and numbers, with tabular figures) or center. */
export type FwTableAlign = 'center' | 'end' | 'start'

/** One row of data. A cell shows `row[column.key]` unless its `cell-<key>` slot is used. */
export type FwTableRow = Record<string, unknown>

export interface FwTableColumn {
    /** start (default), end for amounts and numbers, or center. The header follows it. */
    align?: FwTableAlign
    /** The header is read by screen readers but not shown: a checkbox or actions column. */
    hideLabel?: boolean
    /** The field in a row, and the name of the column's slots (`cell-<key>`, `header-<key>`, `total-<key>`). */
    key: string
    /** The header text (translated). */
    label: string
    /** The cells of this column are row headers (`<th scope="row">`) that name the row. Default: the first column. */
    rowHeader?: boolean
    /** A fixed width, as a CSS length ("7rem", "120px"). Default: as wide as the content. */
    width?: string
}

export interface FwTableProps {
    /** What the table shows (translated). The accessible name, in a visually hidden `<caption>`. */
    caption: string
    /** The columns, in order. */
    columns: FwTableColumn[]
    /** No lines between rows and less space in each cell, for a short table in a card. */
    compact?: boolean
    /** One sentence under the empty state's title (translated). */
    emptyDescription?: string
    /** What the empty state says when there are no rows (translated), e.g. "Geen urenregistraties gevonden". Without it, or the `empty` slot, an empty table shows only its headers. */
    emptyTitle?: string
    /** The field that identifies a row, or a function that returns its key. Default `id`; the index when the row has none. */
    rowKey?: string | ((row: FwTableRow) => PropertyKey)
    /**
     * Lines under the header and between rows. `false` for a table without row lines that still has a clear totals
     * row, like the Urenlijst: the cell padding stays as in the default, and the totals row keeps its line. Default `true`.
     */
    rowLines?: boolean
    /** The rows. Optional while `skeleton` is on. */
    rows?: FwTableRow[]
    /** Loading: the headers stay and `skeletonRows` rows of skeleton lines stand in for the rows. */
    skeleton?: boolean
    /** The number of skeleton rows. Default 3. */
    skeletonRows?: number
    /** The first column stays in place while the table scrolls sideways. */
    stickyFirstColumn?: boolean
    /** Values for a totals row at the bottom, by column key. Leave it out for no totals row. */
    totals?: Record<string, unknown>
}
