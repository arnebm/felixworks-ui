import type { PhosphorIconName } from '../FwIcon/phosphor-icons'

export interface FwChipProps {
    /** Something to do now, such as the day of the event: the icon turns to its `fill` weight and gets a dot in the accent colour. */
    attention?: boolean
    /** What a screen reader hears for the counter (translated), such as "5 van 8 ingeschreven". Without it, it hears "5 / 8". */
    countLabel?: string
    /** The first number of the counter "5 / 8". The counter shows when both `done` and `total` are set. */
    done?: number
    /** Renders a link (`<a href>`) instead of a `<button type="button">`, for a chip that goes to another page. */
    href?: string
    /** A Phosphor icon name, shown before the label. */
    icon?: PhosphorIconName
    /** Short text (translated), such as "Inschrijflijst". Required, except while `skeleton` is on. */
    label?: string
    /** Loading state: keeps the chip's size and fill, shows one skeleton line instead of the icon and text, and has nothing to click or focus. */
    skeleton?: boolean
    /** The second number of the counter "5 / 8". The counter shows when both `done` and `total` are set. */
    total?: number
}
