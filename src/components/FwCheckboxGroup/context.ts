import type { InjectionKey } from 'vue'
import type { FwCheckboxValue, FwCheckboxVariant } from '../FwCheckbox/FwCheckbox.types'

/** What a FwCheckbox option reads from the FwCheckboxGroup around it. A checkbox outside a group works on its own. */
export interface FwCheckboxGroupContext {
    /** Ids of the group's helper and error text. */
    readonly describedBy: string | undefined
    readonly disabled: boolean
    readonly invalid: boolean
    readonly loading: boolean
    readonly name: string
    /** While the pointer is on "select all": what a click would do. */
    readonly preview: 'deselect' | 'select' | undefined
    register: (key: symbol, option: () => FwCheckboxGroupOptionState) => void
    /** Loading: every option shows its skeleton. */
    readonly skeleton: boolean
    toggle: (value: FwCheckboxValue, checked: boolean) => void
    unregister: (key: symbol) => void
    readonly value: FwCheckboxValue[]
    readonly variant: FwCheckboxVariant
}

export interface FwCheckboxGroupOptionState {
    disabled: boolean
    locked: boolean
    value: FwCheckboxValue
}

export const fwCheckboxGroupKey: InjectionKey<FwCheckboxGroupContext> = Symbol('FwCheckboxGroup')
