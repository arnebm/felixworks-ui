import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import FwToggle from '../FwToggle.vue'

const input = (wrapper: ReturnType<typeof mount>) => wrapper.find('input').element as HTMLInputElement

describe('FwToggle', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders a native switch with a label linked to it', () => {
        const wrapper = mount(FwToggle, { props: { label: 'Reistijd meetellen' } })
        const box = wrapper.find('input')
        const label = wrapper.find('label')

        expect(box.attributes('type')).toBe('checkbox')
        expect(box.attributes('role')).toBe('switch')
        expect(wrapper.classes()).toEqual(expect.arrayContaining(['form-check', 'form-switch', 'fw-toggle', 'fw-toggle-inline']))
        expect(label.text()).toBe('Reistijd meetellen')
        expect(label.attributes('for')).toBe(box.attributes('id'))
    })

    it('lets the default slot replace the label', () => {
        const wrapper = mount(FwToggle, { props: { label: 'Label' }, slots: { default: 'Slot' } })

        expect(wrapper.find('label').text()).toBe('Slot')
    })

    it('reflects v-model and emits update and change', async () => {
        const wrapper = mount(FwToggle, { props: { label: 'A', modelValue: true } })

        expect(input(wrapper).checked).toBe(true)
        expect(wrapper.classes()).toContain('fw-toggle-on')

        await wrapper.find('input').setValue(false)

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false])
        expect(wrapper.emitted('change')?.[0]).toEqual([false])
    })

    it('goes back to the given value when the owner keeps it', async () => {
        const wrapper = mount(FwToggle, { props: { label: 'A', modelValue: false, 'onUpdate:modelValue': () => {} } })

        await wrapper.find('input').setValue(true)
        await nextTick()

        expect(input(wrapper).checked).toBe(false)
    })

    it('ignores clicks while loading and says it is busy', async () => {
        const wrapper = mount(FwToggle, { props: { label: 'A', loading: true, loadingLabel: 'Bezig met opslaan' } })
        const box = wrapper.find('input')

        await box.trigger('click')

        expect(input(wrapper).checked).toBe(false)
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
        expect(box.attributes('aria-busy')).toBe('true')
        expect(wrapper.find('[role="status"]').text()).toBe('Bezig met opslaan')
        expect(wrapper.find('.fw-toggle-spinner').exists()).toBe(true)
    })

    it('points aria-describedby at the description and the error text', () => {
        const wrapper = mount(FwToggle, {
            props: { id: 'terms', label: 'A', description: 'Help', error: true, errorText: 'Verplicht' },
        })
        const box = wrapper.find('input')

        expect(box.attributes('aria-describedby')).toBe('terms-description terms-error')
        expect(box.attributes('aria-invalid')).toBe('true')
        expect(wrapper.find('#terms-description').text()).toBe('Help')
        expect(wrapper.find('#terms-error').text()).toBe('Verplicht')
    })

    it('keeps the error when on', () => {
        const wrapper = mount(FwToggle, { props: { label: 'A', modelValue: true, error: true, errorText: 'Fout' } })

        expect(wrapper.classes()).toEqual(expect.arrayContaining(['fw-toggle-on', 'fw-toggle-error']))
        expect(wrapper.find('input').attributes('aria-invalid')).toBe('true')
        expect(wrapper.find('.fw-toggle-error-text').text()).toBe('Fout')
    })

    it('renders the description slot', () => {
        const wrapper = mount(FwToggle, { props: { label: 'A' }, slots: { description: 'Uit de slot' } })

        expect(wrapper.find('.fw-toggle-description').text()).toBe('Uit de slot')
    })

    it('passes disabled and name to the input', () => {
        const wrapper = mount(FwToggle, { props: { label: 'A', disabled: true, name: 'travel' } })

        expect(input(wrapper).disabled).toBe(true)
        expect(wrapper.find('input').attributes('name')).toBe('travel')
        expect(wrapper.classes()).toContain('fw-toggle-disabled')
    })

    it('sets the layout class', () => {
        const wrapper = mount(FwToggle, { props: { label: 'A', layout: 'between' } })

        expect(wrapper.classes()).toContain('fw-toggle-between')
    })

    it('uses aria-label only without a visible label', () => {
        const labelled = mount(FwToggle, { props: { label: 'A', ariaLabel: 'B' } })
        const bare = mount(FwToggle, { props: { ariaLabel: 'Gefactureerd' } })

        expect(labelled.find('input').attributes('aria-label')).toBeUndefined()
        expect(bare.find('input').attributes('aria-label')).toBe('Gefactureerd')
        expect(bare.find('label').exists()).toBe(false)
    })

    it('warns in development without a label or aria-label', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        mount(FwToggle)

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('[FwToggle]'))
    })

    it('shows a skeleton with nothing to click while loading', () => {
        const wrapper = mount(FwToggle, { props: { skeleton: true, label: 'Meldingen', description: 'Per e-mail' } })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.findAll('.fw-skeleton').length).toBe(3)
        expect(wrapper.find('input, button, a').exists()).toBe(false)
        expect(wrapper.text()).toBe('')
    })
})
