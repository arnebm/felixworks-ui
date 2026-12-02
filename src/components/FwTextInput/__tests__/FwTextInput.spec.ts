import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import FwTextInput from '../FwTextInput.vue'

import type { FwTextInputProps } from '../FwTextInput.types'

function render(props: Partial<FwTextInputProps> & { modelValue?: number | string } = {}, attrs: Record<string, string> = {}) {
    return mount(FwTextInput, {
        props: { id: 'name', label: 'Naam', ...props },
        attrs,
        attachTo: document.body,
    })
}

const input = (wrapper: ReturnType<typeof render>) => wrapper.find('input')

describe('FwTextInput', () => {
    it('links the label to the input', () => {
        const wrapper = render()

        expect(wrapper.find('label').attributes('for')).toBe('name')
        expect(input(wrapper).attributes('id')).toBe('name')
        expect(input(wrapper).attributes('aria-label')).toBeUndefined()
        wrapper.unmount()
    })

    it('uses aria-label only without a visible label', () => {
        const wrapper = render({ label: '', ariaLabel: 'Zoeken' })

        expect(wrapper.find('label').exists()).toBe(false)
        expect(input(wrapper).attributes('aria-label')).toBe('Zoeken')
        wrapper.unmount()
    })

    it('generates an id when none is given', () => {
        const wrapper = render({ id: undefined })
        const id = input(wrapper).attributes('id')

        expect(id).toMatch(/^fw-text-input-/)
        expect(wrapper.find('label').attributes('for')).toBe(id)
        wrapper.unmount()
    })

    it('updates v-model while typing', async () => {
        const wrapper = render({ modelValue: '' })

        await input(wrapper).setValue('Jan')
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['Jan'])
        wrapper.unmount()
    })

    it('marks a required field with the native attribute and a hidden asterisk', () => {
        const wrapper = render({ required: true })

        expect(input(wrapper).attributes('required')).toBeDefined()
        expect(wrapper.find('.fw-text-input-required').attributes('aria-hidden')).toBe('true')
        wrapper.unmount()
    })

    it('passes other attributes to the input, not the wrapper', () => {
        const wrapper = render({}, { autocomplete: 'name', 'aria-describedby': 'name-hint' })

        expect(input(wrapper).attributes('autocomplete')).toBe('name')
        expect(input(wrapper).attributes('aria-describedby')).toBe('name-hint')
        expect(wrapper.attributes('autocomplete')).toBeUndefined()
        wrapper.unmount()
    })

    it('shows the error state with a warning icon and aria-invalid', () => {
        const wrapper = render({ error: true, confirmed: true })

        expect(wrapper.classes()).toContain('is-error')
        expect(input(wrapper).attributes('aria-invalid')).toBe('true')
        expect(wrapper.find('.ph-warning').exists()).toBe(true)
        expect(wrapper.find('.fw-text-input-confirmed').exists()).toBe(false)
        wrapper.unmount()
    })

    it('shows the confirmed check without an error', () => {
        const wrapper = render({ confirmed: true })

        expect(wrapper.find('.fw-text-input-confirmed .ph-check').exists()).toBe(true)
        expect(input(wrapper).attributes('aria-invalid')).toBeUndefined()
        wrapper.unmount()
    })

    it('clears a search field and puts focus back in it', async () => {
        const wrapper = render({ label: '', ariaLabel: 'Zoeken', type: 'search', clearLabel: 'Zoekterm wissen', modelValue: 'Utrecht' })
        const clear = wrapper.find('button[aria-label="Zoekterm wissen"]')

        expect(wrapper.find('.ph-magnifying-glass').exists()).toBe(true)
        await clear.trigger('click')
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([''])
        expect(document.activeElement).toBe(input(wrapper).element)
        await wrapper.setProps({ modelValue: '' })
        expect(wrapper.find('button[aria-label="Zoekterm wissen"]').exists()).toBe(false)
        wrapper.unmount()
    })

    it('shows and hides a password', async () => {
        const wrapper = render({ type: 'password', showPasswordLabel: 'Wachtwoord tonen', hidePasswordLabel: 'Wachtwoord verbergen' })
        const toggle = () => wrapper.find('.fw-text-input-action')

        expect(input(wrapper).attributes('type')).toBe('password')
        expect(toggle().attributes('aria-label')).toBe('Wachtwoord tonen')
        expect(toggle().attributes('aria-pressed')).toBe('false')
        await toggle().trigger('click')
        expect(input(wrapper).attributes('type')).toBe('text')
        expect(toggle().attributes('aria-label')).toBe('Wachtwoord verbergen')
        expect(toggle().attributes('aria-pressed')).toBe('true')
        wrapper.unmount()
    })

    it('disables the input and the actions', () => {
        const wrapper = render({ disabled: true, type: 'search', modelValue: 'Utrecht', clearLabel: 'Wissen' })

        expect(wrapper.classes()).toContain('is-disabled')
        expect(input(wrapper).attributes('disabled')).toBeDefined()
        expect(wrapper.find('.fw-text-input-action').exists()).toBe(false)
        wrapper.unmount()
    })

    it('takes the card fill with surface="card"', () => {
        const wrapper = render({ surface: 'card' })

        expect(wrapper.classes()).toContain('fw-text-input-on-card')
        wrapper.unmount()
    })
})
