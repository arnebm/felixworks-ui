import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwInput from '../FwInput.vue'

import type { FwInputProps, FwInputValue } from '../FwInput.types'

type Props = FwInputProps & { modelValue?: FwInputValue }

function input(props: Props = {}, attrs: Record<string, unknown> = {}) {
    return mount(FwInput, {
        props: { id: 'own', label: 'Naam', ...props },
        attrs,
        attachTo: document.body,
    })
}

function field(wrapper: ReturnType<typeof input>) {
    return wrapper.find<HTMLInputElement>('input, textarea')
}

function updates(wrapper: ReturnType<typeof input>) {
    return wrapper.emitted<[FwInputValue]>('update:modelValue')?.map(([value]) => value)
}

afterEach(() => {
    document.body.innerHTML = ''
})

describe('FwInput', () => {
    it('labels the input and shows the value', () => {
        const wrapper = input({ modelValue: 'Anna', required: true })

        expect(wrapper.find('label').attributes('for')).toBe('own')
        expect(field(wrapper).element.value).toBe('Anna')
        expect(field(wrapper).attributes('required')).toBeDefined()
    })

    it('updates v-model while typing', async () => {
        const wrapper = input({ modelValue: '' })

        await field(wrapper).setValue('Bob')

        expect(updates(wrapper)).toEqual(['Bob'])
    })

    it('puts class and style on the root and every other attribute on the input', () => {
        const wrapper = input({}, { class: 'extra', style: 'margin: 0', autocomplete: 'off', name: 'naam', maxlength: 10 })

        expect(wrapper.classes()).toContain('extra')
        expect(wrapper.attributes('style')).toContain('margin')
        expect(field(wrapper).attributes()).toMatchObject({ autocomplete: 'off', name: 'naam', maxlength: '10' })
        expect(field(wrapper).classes()).not.toContain('extra')
    })

    it('passes listeners through to the input', async () => {
        const onKeydown = vi.fn()
        const wrapper = input({}, { onKeydown })

        await field(wrapper).trigger('keydown', { key: 'Enter' })

        expect(onKeydown).toHaveBeenCalled()
    })

    it('uses aria-label without a visible label', () => {
        const wrapper = input({ label: '', ariaLabel: 'Zoeken', placeholder: 'Zoek…' })

        expect(wrapper.find('label').exists()).toBe(false)
        expect(field(wrapper).attributes()).toMatchObject({ 'aria-label': 'Zoeken', placeholder: 'Zoek…' })
    })

    it('emits change, focus and blur', async () => {
        const wrapper = input({ modelValue: '' })

        await field(wrapper).trigger('focus')
        await field(wrapper).setValue('Klaar')
        await field(wrapper).trigger('blur')

        expect(wrapper.emitted('focus')).toHaveLength(1)
        expect(wrapper.emitted('change')?.[0]).toEqual(['Klaar'])
        expect(wrapper.emitted('blur')).toHaveLength(1)
    })

    it('passes the native type for email and tel', () => {
        expect(field(input({ type: 'email' })).attributes('type')).toBe('email')
        expect(field(input({ type: 'tel' })).attributes('type')).toBe('tel')
    })

    it('search: a magnifier, and a clear button that empties and refocuses the field', async () => {
        const wrapper = input({ type: 'search', modelValue: 'koks', clearLabel: 'Wissen' })

        expect(field(wrapper).attributes('type')).toBe('search')
        expect(wrapper.find('.ph-magnifying-glass').exists()).toBe(true)
        await wrapper.find('button[aria-label="Wissen"]').trigger('click')

        expect(updates(wrapper)).toEqual([''])
        expect(wrapper.emitted('clear')).toHaveLength(1)
        expect(document.activeElement).toBe(field(wrapper).element)
    })

    it('search: no clear button while empty or disabled', () => {
        expect(input({ type: 'search', modelValue: '', clearLabel: 'Wissen' }).find('button').exists()).toBe(false)
        expect(input({ type: 'search', modelValue: 'a', clearLabel: 'Wissen', disabled: true }).find('button').exists()).toBe(false)
    })

    it('password: the button shows and hides the password and says what it does', async () => {
        const wrapper = input({ type: 'password', showPasswordLabel: 'Toon wachtwoord', hidePasswordLabel: 'Verberg wachtwoord' })
        const button = () => wrapper.find('button')

        expect(field(wrapper).attributes('type')).toBe('password')
        expect(button().attributes('aria-label')).toBe('Toon wachtwoord')
        await button().trigger('click')

        expect(field(wrapper).attributes('type')).toBe('text')
        expect(button().attributes('aria-label')).toBe('Verberg wachtwoord')
    })

    it('number: emits numbers and applies min and max on change, not while typing', async () => {
        const wrapper = input({ type: 'number', min: 0, max: 60 })

        expect(field(wrapper).attributes()).toMatchObject({ type: 'number', min: '0', max: '60' })
        field(wrapper).element.value = '75'
        await field(wrapper).trigger('input')
        expect(updates(wrapper)).toEqual([75])

        await field(wrapper).trigger('change')
        expect(updates(wrapper)).toEqual([75, 60])
        expect(wrapper.emitted('change')?.[0]).toEqual([60])
        expect(field(wrapper).element.value).toBe('60')
    })

    it('number: an empty field is an empty string', async () => {
        const wrapper = input({ type: 'number', modelValue: 3 })

        await field(wrapper).setValue('')

        expect(updates(wrapper)?.[0]).toBe('')
    })

    it('decimal: keeps digits, one separator and a leading minus', async () => {
        const wrapper = input({ type: 'decimal' })

        expect(field(wrapper).attributes()).toMatchObject({ type: 'text', inputmode: 'decimal' })
        field(wrapper).element.value = '-12a,5.3€'
        await field(wrapper).trigger('input')

        expect(updates(wrapper)).toEqual(['-12,53'])
        expect(field(wrapper).element.value).toBe('-12,53')
    })

    it('marks an error and points at the helper and the error text', () => {
        const wrapper = input({ helperText: 'Hulp', error: true, errorText: 'Verplicht.' })

        expect(field(wrapper).attributes()).toMatchObject({ 'aria-invalid': 'true', 'aria-describedby': 'own-helper own-error' })
        expect(wrapper.find('#own-error').text()).toBe('Verplicht.')
        expect(wrapper.classes()).toContain('fw-field-control-invalid')
    })

    it('confirmed: a check named for screen readers', () => {
        const wrapper = input({ confirmed: true, confirmedLabel: 'IBAN is geldig' })
        const check = wrapper.find('.ph-check-circle')

        expect(check.attributes()).toMatchObject({ role: 'img', 'aria-label': 'IBAN is geldig' })
    })

    it('disabled and readonly reach the input', () => {
        expect(field(input({ disabled: true })).attributes('disabled')).toBeDefined()
        expect(field(input({ readonly: true })).attributes('readonly')).toBeDefined()
    })

    it('prefix and suffix are hidden from screen readers; a click on them focuses the input', async () => {
        const wrapper = input({ prefix: '€', suffix: '%' })
        const affixes = wrapper.findAll('.fw-input-affix')

        expect(affixes.map(affix => [affix.text(), affix.attributes('aria-hidden')])).toEqual([['€', 'true'], ['%', 'true']])
        await affixes[0].trigger('click')
        expect(document.activeElement).toBe(field(wrapper).element)
    })

    it('shows icons left and right', () => {
        const wrapper = input({ iconLeft: 'user', iconRight: 'caret-down' })

        expect(wrapper.find('.ph-user').exists()).toBe(true)
        expect(wrapper.find('.ph-fill.ph-caret-down').exists()).toBe(true)
    })

    it('round: the pill', () => {
        const wrapper = input({ variant: 'round' })

        expect(wrapper.find('.fw-field-control').classes()).toContain('fw-field-control-round')
    })

    it('multiline: a textarea of rows lines that updates v-model', async () => {
        const wrapper = input({ multiline: true, rows: 4, iconLeft: 'user' })

        expect(field(wrapper).element.tagName).toBe('TEXTAREA')
        expect(field(wrapper).attributes('rows')).toBe('4')
        expect(wrapper.find('.ph-user').exists()).toBe(false)
        await field(wrapper).setValue('Twee\nregels')
        expect(updates(wrapper)).toEqual(['Twee\nregels'])
    })

    it('shows skeletons in the real sizes while loading, with nothing to focus', () => {
        const wrapper = input({ skeleton: true, helperText: 'Hulp', size: 'lg' })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.find('input, textarea, button, label').exists()).toBe(false)
        expect(wrapper.findAll('.fw-skeleton')).toHaveLength(3)
        expect(wrapper.find('.fw-field-control-skeleton').attributes('style')).toContain('var(--size-control-lg)')
    })

    it('warns in development without a label or aria-label', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        input({ label: '' })

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('aria-label'))
        warn.mockRestore()
    })
})
