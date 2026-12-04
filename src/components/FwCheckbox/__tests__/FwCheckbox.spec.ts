import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwCheckbox from '../FwCheckbox.vue'

const input = (wrapper: ReturnType<typeof mount>) => wrapper.find('input').element as HTMLInputElement

describe('FwCheckbox', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders a native checkbox with a label linked to it', () => {
        const wrapper = mount(FwCheckbox, { props: { label: 'Reistijd meetellen' } })
        const box = wrapper.find('input')
        const label = wrapper.find('label')

        expect(box.attributes('type')).toBe('checkbox')
        expect(box.classes()).toContain('form-check-input')
        expect(wrapper.classes()).toEqual(expect.arrayContaining(['form-check', 'fw-checkbox', 'fw-checkbox-default']))
        expect(label.text()).toBe('Reistijd meetellen')
        expect(label.attributes('for')).toBe(box.attributes('id'))
    })

    it('lets the default slot replace the label', () => {
        const wrapper = mount(FwCheckbox, { props: { label: 'Label' }, slots: { default: 'Slot' } })

        expect(wrapper.find('label').text()).toBe('Slot')
    })

    it('updates a boolean v-model and emits change', async () => {
        const wrapper = mount(FwCheckbox, { props: { label: 'A', modelValue: false } })

        await wrapper.find('input').setValue(true)

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])
        expect(wrapper.emitted('change')?.[0]).toEqual([true])
    })

    it('adds and removes its value in an array v-model', async () => {
        const wrapper = mount(FwCheckbox, { props: { label: 'Za', value: 'sat', modelValue: ['fri'] } })

        await wrapper.find('input').setValue(true)
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['fri', 'sat']])

        await wrapper.setProps({ modelValue: ['fri', 'sat'] })
        expect(input(wrapper).checked).toBe(true)

        await wrapper.find('input').setValue(false)
        expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([['fri']])
    })

    it('goes back to the value it is given when the owner keeps it', async () => {
        // The owner listens but doesn't change the value, e.g. while it saves first.
        const wrapper = mount(FwCheckbox, { props: { label: 'A', modelValue: false, 'onUpdate:modelValue': () => {} } })

        await wrapper.find('input').setValue(true)
        await wrapper.vm.$nextTick()

        expect(input(wrapper).checked).toBe(false)
    })

    it('sets indeterminate on the input and shows the dash', () => {
        const wrapper = mount(FwCheckbox, { props: { label: 'Alle functies', indeterminate: true } })

        expect(input(wrapper).indeterminate).toBe(true)
        expect(wrapper.classes()).toContain('fw-checkbox-mixed')
    })

    it('links the description with aria-describedby', () => {
        const wrapper = mount(FwCheckbox, { props: { label: 'A', description: 'Telt de reistijd mee.' } })
        const description = wrapper.find('.fw-checkbox-description')

        expect(description.text()).toBe('Telt de reistijd mee.')
        expect(wrapper.find('input').attributes('aria-describedby')).toBe(description.attributes('id'))
    })

    it('renders the description and aside slots', () => {
        const wrapper = mount(FwCheckbox, {
            props: { label: 'Avonddienst', variant: 'card' },
            slots: { description: '18:00 – 02:00', aside: '€ 24' },
        })

        expect(wrapper.classes()).toContain('fw-checkbox-card')
        expect(wrapper.find('.fw-checkbox-description').text()).toBe('18:00 – 02:00')
        expect(wrapper.find('.fw-checkbox-aside').text()).toBe('€ 24')
    })

    it('disables the input', () => {
        const wrapper = mount(FwCheckbox, { props: { label: 'A', disabled: true } })

        expect(input(wrapper).disabled).toBe(true)
        expect(wrapper.classes()).toContain('fw-checkbox-disabled')
    })

    it('keeps a locked checkbox checked: clicks do nothing', async () => {
        const wrapper = mount(FwCheckbox, { props: { label: 'Barmedewerker', locked: true, modelValue: false } })

        expect(input(wrapper).checked).toBe(true)
        expect(wrapper.find('input').attributes('aria-disabled')).toBe('true')

        await wrapper.find('input').trigger('click')

        expect(input(wrapper).checked).toBe(true)
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })

    it('shows a spinner while loading and ignores clicks', async () => {
        const wrapper = mount(FwCheckbox, {
            props: { label: 'A', loading: true, loadingLabel: 'Bezig met opslaan', modelValue: false },
        })

        expect(wrapper.find('.fw-checkbox-spinner').exists()).toBe(true)
        expect(wrapper.find('.fw-checkbox-mark').exists()).toBe(false)
        expect(wrapper.find('input').attributes('aria-busy')).toBe('true')
        expect(wrapper.find('[role="status"]').text()).toBe('Bezig met opslaan')

        await wrapper.find('input').trigger('click')

        expect(input(wrapper).checked).toBe(false)
        expect(wrapper.emitted('change')).toBeUndefined()
    })

    it('marks an error with aria-invalid', () => {
        const wrapper = mount(FwCheckbox, { props: { label: 'A', error: true } })

        expect(wrapper.find('input').attributes('aria-invalid')).toBe('true')
        expect(wrapper.classes()).toContain('fw-checkbox-error')
    })

    it('previews the state a click would give', () => {
        const wrapper = mount(FwCheckbox, { props: { label: 'Alles selecteren', preview: true, modelValue: false } })

        expect(wrapper.classes()).toEqual(expect.arrayContaining(['fw-checkbox-preview', 'fw-checkbox-checked']))
        expect(input(wrapper).checked).toBe(false)
    })

    it('passes id, name and aria-label to the input', () => {
        const wrapper = mount(FwCheckbox, { props: { ariaLabel: 'Rij selecteren', id: 'row-1', name: 'rows' } })
        const box = wrapper.find('input')

        expect(box.attributes('id')).toBe('row-1')
        expect(box.attributes('name')).toBe('rows')
        expect(box.attributes('aria-label')).toBe('Rij selecteren')
        expect(wrapper.find('label').exists()).toBe(false)
    })

    it('warns in development when it has no label and no aria-label', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        mount(FwCheckbox)

        expect(warn).toHaveBeenCalledWith('[FwCheckbox] A checkbox without a label needs an aria-label.')
    })

    it('shows a skeleton with nothing to click while loading', () => {
        const wrapper = mount(FwCheckbox, { props: { skeleton: true, label: 'Reistijd', description: 'Uitleg' } })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.findAll('.fw-skeleton').length).toBe(3)
        expect(wrapper.find('input, button, a').exists()).toBe(false)
        expect(wrapper.text()).toBe('')
    })
})
