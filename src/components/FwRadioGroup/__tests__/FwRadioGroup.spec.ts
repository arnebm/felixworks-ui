import { afterEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { mount } from '@vue/test-utils'
import FwRadio from '../../FwRadio/FwRadio.vue'
import FwRadioGroup from '../FwRadioGroup.vue'

import type { FwRadioGroupOption } from '../FwRadioGroup.types'

const options: FwRadioGroupOption[] = [
    { value: 'date', label: 'Datum' },
    { value: 'weekday', label: 'Weekdag', description: 'Elke vrijdag' },
    { value: 'irregular', label: 'Onregelmatig', disabled: true },
]

const radios = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('input[type="radio"]')
const el = (wrapper: ReturnType<typeof mount>, index: number) => radios(wrapper)[index].element as HTMLInputElement

describe('FwRadioGroup', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders a radiogroup fieldset named by its legend', () => {
        const wrapper = mount(FwRadioGroup, { props: { legend: 'Evenement op', options } })
        const fieldset = wrapper.find('fieldset')
        const legend = wrapper.find('legend')

        expect(fieldset.attributes('role')).toBe('radiogroup')
        expect(fieldset.attributes('aria-labelledby')).toBe(legend.attributes('id'))
        expect(legend.text()).toBe('Evenement op')
        expect(fieldset.attributes('aria-label')).toBeUndefined()
    })

    it('renders an option per item with a shared name', () => {
        const wrapper = mount(FwRadioGroup, { props: { legend: 'L', options, name: 'when' } })

        expect(radios(wrapper)).toHaveLength(3)
        expect(radios(wrapper).map(radio => radio.attributes('name'))).toEqual(['when', 'when', 'when'])
        expect(wrapper.findAll('label').map(label => label.text())).toEqual(['Datum', 'Weekdag', 'Onregelmatig'])
        expect(el(wrapper, 2).disabled).toBe(true)
    })

    it('generates a name when none is given', () => {
        const wrapper = mount(FwRadioGroup, { props: { legend: 'L', options } })
        const name = radios(wrapper)[0].attributes('name')

        expect(name).toMatch(/^fw-radio-group-/)
        expect(radios(wrapper)[1].attributes('name')).toBe(name)
    })

    it('checks the option of the v-model', async () => {
        const wrapper = mount(FwRadioGroup, { props: { legend: 'L', options, modelValue: 'weekday' } })

        expect(el(wrapper, 1).checked).toBe(true)
        expect(el(wrapper, 0).checked).toBe(false)

        await wrapper.setProps({ modelValue: 'date' })

        expect(el(wrapper, 0).checked).toBe(true)
        expect(wrapper.findAll('.fw-radio')[0].classes()).toContain('fw-radio-checked')
    })

    it('updates the v-model and emits change when the user chooses', async () => {
        const wrapper = mount(FwRadioGroup, { props: { legend: 'L', options, modelValue: null } })

        await radios(wrapper)[1].setValue(true)

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['weekday'])
        expect(wrapper.emitted('change')?.[0]).toEqual(['weekday'])
    })

    it('does not emit change when the owner sets the value', async () => {
        const wrapper = mount(FwRadioGroup, { props: { legend: 'L', options, modelValue: 'date' } })

        await wrapper.setProps({ modelValue: 'weekday' })

        expect(wrapper.emitted('change')).toBeUndefined()
    })

    it('takes FwRadio children with the group name, value and variant', async () => {
        const wrapper = mount(FwRadioGroup, {
            props: { legend: 'Dienst', modelValue: 'evening', variant: 'card', name: 'shift' },
            slots: {
                default: () => [
                    mountRadio('day', 'Dag'),
                    mountRadio('evening', 'Avond'),
                ],
            },
        })

        expect(radios(wrapper).map(radio => radio.attributes('name'))).toEqual(['shift', 'shift'])
        expect(el(wrapper, 1).checked).toBe(true)
        expect(wrapper.findAll('.fw-radio').every(radio => radio.classes().includes('fw-radio-card'))).toBe(true)

        await radios(wrapper)[0].setValue(true)

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['day'])
    })

    it('marks required on the group and the radios', () => {
        const wrapper = mount(FwRadioGroup, { props: { legend: 'L', options, required: true, optionalLabel: '' } })

        expect(wrapper.find('fieldset').attributes('aria-required')).toBe('true')
        expect(wrapper.find('.fw-radio-group-required').attributes('aria-hidden')).toBe('true')
        expect(radios(wrapper).every(radio => radio.attributes('required') !== undefined)).toBe(true)
    })

    it('shows the optional label', () => {
        const wrapper = mount(FwRadioGroup, { props: { legend: 'L', options, optionalLabel: '(optioneel)' } })

        expect(wrapper.find('.fw-radio-group-optional').text()).toBe('(optioneel)')
        expect(wrapper.find('fieldset').attributes('aria-required')).toBeUndefined()
    })

    it('describes every radio with the helper and error text', () => {
        const wrapper = mount(FwRadioGroup, {
            props: { legend: 'L', options, helperText: 'Hulp', error: true, errorText: 'Fout' },
        })
        const helperId = wrapper.find('.fw-radio-group-helper').attributes('id')
        const errorId = wrapper.find('.fw-radio-group-error').attributes('id')
        const first = radios(wrapper)[0].attributes('aria-describedby')
        const second = radios(wrapper)[1].attributes('aria-describedby')?.split(' ')

        expect(first).toBe(`${helperId} ${errorId}`)
        // Its own description comes first.
        expect(second?.[0]).toMatch(/-description$/)
        expect(second?.slice(1)).toEqual([helperId, errorId])
    })

    it('shows the error on the group and every option', () => {
        const wrapper = mount(FwRadioGroup, { props: { legend: 'L', options, error: true, errorText: 'Kies er een.' } })

        expect(wrapper.find('fieldset').attributes('aria-invalid')).toBe('true')
        expect(radios(wrapper).every(radio => radio.attributes('aria-invalid') === 'true')).toBe(true)
        expect(wrapper.findAll('.fw-radio').every(radio => radio.classes().includes('fw-radio-error'))).toBe(true)
        expect(wrapper.find('.fw-radio-group-error').text()).toBe('Kies er een.')
    })

    it('disables the whole group', () => {
        const wrapper = mount(FwRadioGroup, { props: { legend: 'L', options, disabled: true } })

        expect(wrapper.find('fieldset').attributes('disabled')).toBeDefined()
        expect(wrapper.classes()).toContain('fw-radio-group-disabled')
        expect(wrapper.findAll('.fw-radio').every(radio => radio.classes().includes('fw-radio-disabled'))).toBe(true)
    })

    it('ignores a pick while loading and keeps the value checked', async () => {
        const wrapper = mount(FwRadioGroup, {
            props: { legend: 'L', options, modelValue: 'date', loading: true, loadingLabel: 'Opslaan' },
            attachTo: document.body,
        })

        expect(wrapper.find('fieldset').attributes('aria-busy')).toBe('true')
        expect(wrapper.find('[role="status"]').text()).toBe('Opslaan')
        expect(wrapper.find('.fw-radio-group-spinner').exists()).toBe(true)

        await radios(wrapper)[1].setValue(true)

        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
        expect(wrapper.emitted('change')).toBeUndefined()
        expect(el(wrapper, 0).checked).toBe(true)
        expect(el(wrapper, 1).checked).toBe(false)
        wrapper.unmount()
    })

    it('uses aria-label without a legend, and warns without either', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        const named = mount(FwRadioGroup, { props: { ariaLabel: 'Fee', options } })

        expect(named.find('fieldset').attributes('aria-label')).toBe('Fee')
        expect(named.find('legend').exists()).toBe(false)
        expect(warn).not.toHaveBeenCalled()

        mount(FwRadioGroup, { props: { options } })

        expect(warn).toHaveBeenCalledWith('[FwRadioGroup] A group without a legend needs an aria-label.')
    })

    it('does not warn about a missing name on its radios', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        mount(FwRadioGroup, { props: { legend: 'L', options } })

        expect(warn).not.toHaveBeenCalled()
    })

    describe('skeleton', () => {
        it('shows the legend line and a skeleton radio per option, with nothing to focus', () => {
            const wrapper = mount(FwRadioGroup, {
                props: { skeleton: true, legend: 'Evenement op', options, helperText: 'Hulp', error: true, errorText: 'Fout' },
            })

            expect(wrapper.find('fieldset').attributes('aria-busy')).toBe('true')
            expect(wrapper.find('fieldset').attributes('aria-label')).toBe('Evenement op')
            expect(wrapper.find('legend .fw-skeleton').exists()).toBe(true)
            expect(wrapper.findAll('.fw-radio-skeleton')).toHaveLength(3)
            expect(wrapper.find('input').exists()).toBe(false)
            expect(wrapper.find('.fw-radio-group-helper').exists()).toBe(false)
            expect(wrapper.find('.fw-radio-group-error').exists()).toBe(false)
        })

        it('shows 3 skeleton radios without options', () => {
            const wrapper = mount(FwRadioGroup, { props: { skeleton: true, legend: 'L' } })

            expect(wrapper.findAll('.fw-radio-skeleton')).toHaveLength(3)
        })

        it('puts FwRadio children in their skeleton', () => {
            const wrapper = mount(FwRadioGroup, {
                props: { skeleton: true, legend: 'L', variant: 'card' },
                slots: { default: () => [mountRadio('a', 'A'), mountRadio('b', 'B')] },
            })

            expect(wrapper.findAll('.fw-radio-skeleton.fw-radio-card')).toHaveLength(2)
            expect(wrapper.find('input').exists()).toBe(false)
        })
    })
})

function mountRadio(value: string, label: string) {
    return h(FwRadio, { value, label })
}
