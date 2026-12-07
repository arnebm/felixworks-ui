import type { InjectionKey } from 'vue'
import type { FwRadioValue, FwRadioVariant } from '../FwRadio/FwRadio.types'

/** What a FwRadio option reads from the FwRadioGroup around it. A radio outside a group works on its own. */
export interface FwRadioGroupContext {
    /** The user chose `value`. Ignored while loading. */
    choose: (value: FwRadioValue) => void
    /** Ids of the group's helper and error text. */
    readonly describedBy: string | undefined
    readonly disabled: boolean
    readonly invalid: boolean
    readonly loading: boolean
    readonly name: string
    /** A radio registers how to put its input back in step with the value, for a pick ignored while loading. */
    register: (key: symbol, sync: () => void) => void
    readonly required: boolean
    /** Loading: every option shows its skeleton. */
    readonly skeleton: boolean
    unregister: (key: symbol) => void
    readonly value: FwRadioValue | null
    readonly variant: FwRadioVariant
}

export const fwRadioGroupKey: InjectionKey<FwRadioGroupContext> = Symbol('FwRadioGroup')
