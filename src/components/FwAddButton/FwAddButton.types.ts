import type { PhosphorIconName } from '../FwIcon/phosphor-icons'

export interface FwAddButtonProps {
    /** Can't be used now: faded and out of the Tab order. */
    disabled?: boolean
    /** Phosphor icon before the label. Change it only when the action is not "add". */
    icon?: PhosphorIconName
    /** Visible label (translated), e.g. "Nieuwe locatie". The default slot replaces it. */
    label?: string
    /** Busy: a centred spinner, the size kept, clicks blocked, focus kept. */
    loading?: boolean
    /** Text read out while loading (translated), e.g. "Bezig met toevoegen". */
    loadingLabel?: string
    /** Loading: a skeleton block in the row's size; nothing to click or focus. */
    skeleton?: boolean
    /** Native button type. */
    type?: 'button' | 'reset' | 'submit'
}
