import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwRadio from '../FwRadio.vue'

const input = (wrapper: ReturnType<typeof mount>) => wrapper.find('input').element as HTMLInputElement

describe('FwRadio', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders a native radio with a label linked to it', () => {
        const wrapper = mount(FwRadio, { props: { label: 'Per evenement', name: 'd', value: 'event' } })
        const radio = wrapper.find('input')
        const label = wrapper.find('label')

        expect(radio.attributes('type')).toBe('radio')
        expect(radio.attributes('name')).toBe('d')
        expect(radio.attributes('value')).toBe('event')
        expect(radio.classes()).toContain('form-check-input')
        expect(wrapper.classes()).toEqual(expect.arrayContaining(['form-check', 'fw-radio', 'fw-radio-default']))
        expect(label.text()).toBe('Per evenement')
        expect(label.attributes('for')).toBe(radio.attributes('id'))
    })

    it('lets the default slot replace the label', () => {
        const wrapper = mount(FwRadio, { props: { label: 'Label', name: 'd', value: 'a' }, slots: { default: 'Slot' } })

        expect(wrapper.find('label').text()).toBe('Slot')
    })

    it('is checked when the v-model equals its value', async () => {
        const wrapper = mount(FwRadio, { props: { label: 'A', name: 'd', value: 'a', modelValue: 'b' } })

        expect(input(wrapper).checked).toBe(false)
        expect(wrapper.classes()).not.toContain('fw-radio-checked')

        await wrapper.setProps({ modelValue: 'a' })

        expect(input(wrapper).checked).toBe(true)
        expect(wrapper.classes()).toContain('fw-radio-checked')
    })

    it('sets the v-model to its value and emits change when chosen', async () => {
        const wrapper = mount(FwRadio, { props: { label: 'A', name: 'd', value: 2, modelValue: 1 } })

        await wrapper.find('input').setValue(true)

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([2])
        expect(wrapper.emitted('change')?.[0]).toEqual([2])
    })

    it('links the description with aria-describedby', () => {
        const wrapper = mount(FwRadio, { props: { label: 'A', name: 'd', value: 'a', description: 'Uitleg' } })
        const id = wrapper.find('input').attributes('aria-describedby')

        expect(id).toBeTruthy()
        expect(wrapper.find(`#${id}`).text()).toBe('Uitleg')
    })

    it('lets the description slot replace the description', () => {
        const wrapper = mount(FwRadio, { props: { label: 'A', name: 'd', value: 'a' }, slots: { description: 'Uit slot' } })

        expect(wrapper.find('.fw-radio-description').text()).toBe('Uit slot')
        expect(wrapper.find('input').attributes('aria-describedby')).toBeTruthy()
    })

    it('marks an error with aria-invalid', () => {
        const wrapper = mount(FwRadio, { props: { label: 'A', name: 'd', value: 'a', error: true } })

        expect(wrapper.find('input').attributes('aria-invalid')).toBe('true')
        expect(wrapper.classes()).toContain('fw-radio-error')
    })

    it('disables the native input', () => {
        const wrapper = mount(FwRadio, { props: { label: 'A', name: 'd', value: 'a', disabled: true } })

        expect(input(wrapper).disabled).toBe(true)
        expect(wrapper.classes()).toContain('fw-radio-disabled')
    })

    it('renders the card variant with an aside', () => {
        const wrapper = mount(FwRadio, {
            props: { label: 'Avonddienst', name: 'd', value: 'a', variant: 'card' },
            slots: { aside: '€ 24' },
        })

        expect(wrapper.classes()).toContain('fw-radio-card')
        expect(wrapper.find('.fw-radio-aside').text()).toBe('€ 24')
    })

    it('uses the given id and aria-label', () => {
        const wrapper = mount(FwRadio, { props: { id: 'lang-nl', ariaLabel: 'Nederlands', name: 'd', value: 'nl' } })

        expect(wrapper.find('input').attributes('id')).toBe('lang-nl')
        expect(wrapper.find('input').attributes('aria-label')).toBe('Nederlands')
        expect(wrapper.find('label').exists()).toBe(false)
    })

    it('moves between radios of one name like native radios', async () => {
        const wrapper = mount({
            components: { FwRadio },
            data: () => ({ choice: 'a' }),
            template: `
                <div>
                    <FwRadio v-model="choice" name="d" value="a" label="A" />
                    <FwRadio v-model="choice" name="d" value="b" label="B" />
                </div>
            `,
        })
        const [a, b] = wrapper.findAll('input')

        await b.setValue(true)

        expect((wrapper.vm as unknown as { choice: string }).choice).toBe('b')
        expect((a.element as HTMLInputElement).checked).toBe(false)
        expect((b.element as HTMLInputElement).checked).toBe(true)
    })

    it('warns in development without a label or a name', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        mount(FwRadio, { props: { value: 'a' } })

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('aria-label'))
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('same name'))
    })

    it('shows a skeleton with nothing to click while loading', () => {
        const wrapper = mount(FwRadio, { props: { skeleton: true, value: 'a', label: 'Per evenement', description: 'Uitleg' } })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.findAll('.fw-skeleton').length).toBe(3)
        expect(wrapper.find('input, button, a').exists()).toBe(false)
        expect(wrapper.text()).toBe('')
    })
})
