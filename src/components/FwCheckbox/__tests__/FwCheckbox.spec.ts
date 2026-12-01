import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import FwCheckbox from '../FwCheckbox.vue'

describe('FwCheckbox', () => {
    it('renders the label and links it to the input', () => {
        const wrapper = mount(FwCheckbox, { props: { label: 'Reistijd', id: 'travel' } })

        expect(wrapper.find('label').attributes('for')).toBe('travel')
        expect(wrapper.find('input').attributes('id')).toBe('travel')
        expect(wrapper.text()).toContain('Reistijd')
    })

    it('updates a boolean v-model and emits change', async () => {
        const wrapper = mount(FwCheckbox, { props: { label: 'Reistijd', modelValue: false } })

        await wrapper.find('input').setValue(true)

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])
        expect(wrapper.emitted('change')?.[0]).toEqual([true])
    })

    it('adds and removes its value in an array v-model', async () => {
        const wrapper = mount(FwCheckbox, { props: { label: 'Zondag', value: 'sun', modelValue: ['sat'] } })

        await wrapper.find('input').setValue(true)
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['sat', 'sun']])

        await wrapper.setProps({ modelValue: ['sat', 'sun'] })
        await wrapper.find('input').setValue(false)
        expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([['sat']])
    })

    it('reflects the array v-model in the checked state', () => {
        const wrapper = mount(FwCheckbox, { props: { value: 'sat', modelValue: ['sat'] } })

        expect((wrapper.find('input').element as HTMLInputElement).checked).toBe(true)
        expect(wrapper.classes()).toContain('is-on')
    })

    it('sets the native indeterminate state', () => {
        const wrapper = mount(FwCheckbox, { props: { indeterminate: true } })

        expect((wrapper.find('input').element as HTMLInputElement).indeterminate).toBe(true)
        expect(wrapper.classes()).toContain('is-mixed')
    })

    it('is always checked when locked and blocks the click', async () => {
        const wrapper = mount(FwCheckbox, { props: { locked: true } })
        const input = wrapper.find('input')

        expect((input.element as HTMLInputElement).checked).toBe(true)
        expect(input.attributes('aria-disabled')).toBe('true')

        const event = new MouseEvent('click', { cancelable: true })
        input.element.dispatchEvent(event)
        expect(event.defaultPrevented).toBe(true)
    })

    it('blocks the click and announces while loading', () => {
        const wrapper = mount(FwCheckbox, { props: { loading: true, loadingLabel: 'Bezig met opslaan' } })
        const input = wrapper.find('input')

        const event = new MouseEvent('click', { cancelable: true })
        input.element.dispatchEvent(event)

        expect(event.defaultPrevented).toBe(true)
        expect(input.attributes('aria-busy')).toBe('true')
        expect(wrapper.find('[role="status"]').text()).toBe('Bezig met opslaan')
        expect(wrapper.find('.fw-checkbox-spinner').exists()).toBe(true)
    })

    it('describes the input with the description', () => {
        const wrapper = mount(FwCheckbox, { props: { id: 'travel', description: 'Telt mee' } })

        expect(wrapper.find('input').attributes('aria-describedby')).toBe('travel-description')
        expect(wrapper.find('#travel-description').text()).toBe('Telt mee')
    })

    it('marks the input invalid on error', () => {
        const wrapper = mount(FwCheckbox, { props: { error: true } })

        expect(wrapper.find('input').attributes('aria-invalid')).toBe('true')
        expect(wrapper.classes()).toContain('is-error')
    })

    it('disables the native input', () => {
        const wrapper = mount(FwCheckbox, { props: { disabled: true } })

        expect(wrapper.find('input').attributes('disabled')).toBeDefined()
    })

    it('shows the state a click would give in preview', () => {
        const wrapper = mount(FwCheckbox, { props: { preview: true, modelValue: false } })

        expect(wrapper.classes()).toEqual(expect.arrayContaining(['is-preview', 'is-on']))
    })

    it('renders the aside slot and the card variant', () => {
        const wrapper = mount(FwCheckbox, { props: { variant: 'card' }, slots: { aside: '€ 24' } })

        expect(wrapper.classes()).toContain('fw-checkbox-card')
        expect(wrapper.find('.fw-checkbox-aside').text()).toBe('€ 24')
    })
})
