import type { PhosphorIconName } from '../FwIcon/phosphor-icons'

/** row: label and value. title: the label is a section heading, with an optional action. */
export type FwSettingRowVariant = 'row' | 'title'

/** The heading level of the `title` variant: 2 to 6. */
export type FwSettingRowHeadingLevel = 2 | 3 | 4 | 5 | 6

export interface FwSettingRowProps {
    /** `title`: the Phosphor icon of the action. Default `pencil-simple`. */
    actionIcon?: PhosphorIconName
    /** `title`: shows an icon-only button for the section (edit), with this text as its accessible name (translated). No label, no button. */
    actionLabel?: string
    /** What an empty value (`undefined`, `null` or `''`) shows. Default `-`; pass a word ("Niet ingesteld") where empty matters. */
    emptyValue?: string
    /** `title`: the heading level, 2 to 6. Default 3, for a section in a card whose title is an `<h2>`. */
    headingLevel?: FwSettingRowHeadingLevel
    /** The label (translated). In the `title` variant, the section heading. */
    label: string
    /** An italic muted line under the row, for inherited or missing settings (translated). The `note` slot replaces it. */
    note?: string
    /** Loading. `row`: the label stays and the value becomes a skeleton line. `title`: the heading becomes a skeleton line and the action is hidden. */
    skeleton?: boolean
    /** The value as text. The default slot replaces it. */
    value?: number | string | null
    /** `row` (default) or `title`. */
    variant?: FwSettingRowVariant
}
