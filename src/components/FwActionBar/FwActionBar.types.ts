import type { PhosphorIconName } from '../FwIcon/phosphor-icons'

export interface FwActionBarProps {
    /** Accessible name of the bar (translated), e.g. "Acties voor de selectie". Without it the bar is named by `label`. */
    ariaLabel?: string
    /** Text of the button that clears the selection (translated), e.g. "Selectie wissen". It emits `clear`. */
    clearLabel: string
    /** Number of selected rows. The bar shows while it is above 0 and hides at 0. */
    count: number
    /** Second line under the label (translated), e.g. "Totaal 24:30 uur". */
    description?: string
    /** In place in the page flow instead of floating at the bottom of the screen: documentation, previews and the footer of a panel. */
    inline?: boolean
    /** The selection text (translated, plural done by the app), e.g. "3 medewerkers geselecteerd". Announced politely when it changes. */
    label: string
    /** Disables the primary action. */
    primaryDisabled?: boolean
    /** Phosphor icon before the primary action's label. */
    primaryIcon?: PhosphorIconName
    /** Label of the one primary action (translated), e.g. "Opsturen". Without it there is no primary button. */
    primaryLabel?: string
    /** The primary action is busy: a spinner, clicks blocked (FwButton `loading`). */
    primaryLoading?: boolean
    /** Read out while the primary action is busy (translated), e.g. "Bezig met opsturen". */
    primaryLoadingLabel?: string
}
