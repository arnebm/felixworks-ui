import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import FwAddButton from '../FwAddButton.vue'

describe('FwAddButton', () => {
    it('renders a full-width outline button with a bold plus and the label', () => {
        const wrapper = mount(FwAddButton, { props: { label: 'Nieuwe locatie' } })
        const button = wrapper.find('button')

        expect(button.attributes('type')).toBe('button')
        expect(button.classes()).toEqual(expect.arrayContaining(['fw-button', 'fw-add-button', 'fw-button-outline', 'fw-button-block']))
        expect(button.text()).toBe('Nieuwe locatie')
        const icon = wrapper.find('.fw-add-button-icon')
        expect(icon.classes()).toEqual(expect.arrayContaining(['ph-bold', 'ph-plus']))
        expect(icon.attributes('aria-hidden')).toBe('true')
    })

    it('takes another icon and type', () => {
        const wrapper = mount(FwAddButton, { props: { label: 'Uploaden', icon: 'upload-simple', type: 'submit' } })

        expect(wrapper.find('.fw-add-button-icon').classes()).toContain('ph-upload-simple')
        expect(wrapper.find('button').attributes('type')).toBe('submit')
    })

    it('lets the default slot replace the label', () => {
        const wrapper = mount(FwAddButton, { props: { label: 'Label' }, slots: { default: 'Slot' } })

        expect(wrapper.find('.fw-button-label').text()).toBe('Slot')
    })

    it('emits click', async () => {
        const wrapper = mount(FwAddButton, { props: { label: 'Nieuw' } })

        await wrapper.find('button').trigger('click')

        expect(wrapper.emitted('click')).toHaveLength(1)
    })

    it('is disabled without a click', async () => {
        const wrapper = mount(FwAddButton, { props: { label: 'Nieuw', disabled: true } })

        expect(wrapper.find('button').attributes('disabled')).toBeDefined()
        await wrapper.find('button').trigger('click')
        expect(wrapper.emitted('click')).toBeUndefined()
    })

    it('shows the spinner while loading, keeps focus and ignores clicks', async () => {
        const wrapper = mount(FwAddButton, { props: { label: 'Nieuw', loading: true, loadingLabel: 'Bezig' } })
        const button = wrapper.find('button')

        expect(button.attributes('aria-busy')).toBe('true')
        expect(button.attributes('disabled')).toBeUndefined()
        expect(button.find('.fw-button-spinner').exists()).toBe(true)
        expect(button.find('.visually-hidden').text()).toBe('Bezig')

        await button.trigger('click')

        expect(wrapper.emitted('click')).toBeUndefined()
    })

    it('shows a skeleton in the row size with nothing to focus', () => {
        const wrapper = mount(FwAddButton, { props: { label: 'Nieuw', skeleton: true } })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.find('.fw-skeleton-rect').exists()).toBe(true)
        expect(wrapper.find('button').exists()).toBe(false)
    })
})
