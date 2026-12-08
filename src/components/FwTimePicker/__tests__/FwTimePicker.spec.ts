import { afterEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import FwTimePicker from '../FwTimePicker.vue'

import type { FwTimePickerProps } from '../FwTimePicker.types'

type Props = Partial<FwTimePickerProps> & { modelValue?: string | null, open?: boolean }

function picker(props: Props = {}) {
    const wrapper = mount(FwTimePicker, {
        props: {
            id: 'start',
            label: 'Begintijd',
            openLabel: 'Kies een tijd',
            hoursLabel: 'Uur',
            minutesLabel: 'Min',
            modelValue: null,
            'onUpdate:modelValue': (value: string | null) => wrapper.setProps({ modelValue: value }),
            'onUpdate:open': (value: boolean) => wrapper.setProps({ open: value }),
            ...props,
        },
        attachTo: document.body,
    })
    return wrapper
}

type Picker = ReturnType<typeof picker>

const field = (wrapper: Picker) => wrapper.find<HTMLInputElement>('input')
const button = (wrapper: Picker) => wrapper.find('.fw-time-picker-button')
const panel = (wrapper: Picker) => wrapper.find('[role="dialog"]')
const list = (wrapper: Picker, name: string) => wrapper.find(`[role="listbox"][aria-label="${name}"]`)
const options = (wrapper: Picker, name: string) => list(wrapper, name).findAll('[role="option"]').map(option => option.text())
const option = (wrapper: Picker, name: string, text: string) => list(wrapper, name).findAll('[role="option"]').find(item => item.text() === text)!
const updates = (wrapper: Picker) => wrapper.emitted<[string | null]>('update:modelValue')?.map(([value]) => value)

async function type(wrapper: Picker, text: string) {
    await field(wrapper).setValue(text)
    await field(wrapper).trigger('blur')
}

async function key(target: { trigger: (event: string, init?: object) => Promise<void> }, name: string) {
    await target.trigger('keydown', { key: name })
    await flushPromises()
}

afterEach(() => {
    document.body.innerHTML = ''
})

describe('FwTimePicker', () => {
    it('labels the field and shows the time', () => {
        const wrapper = picker({ modelValue: '08:15', required: true, placeholder: 'uu:mm' })

        expect(wrapper.find('label').attributes('for')).toBe('start')
        expect(field(wrapper).element.value).toBe('08:15')
        expect(field(wrapper).attributes()).toMatchObject({ role: 'combobox', 'aria-haspopup': 'dialog', 'aria-required': 'true', placeholder: 'uu:mm' })
    })

    it.each([
        ['1234', '12:34'],
        ['930', '09:30'],
        ['9', '09:00'],
        ['9:5', '09:05'],
        ['12.34', '12:34'],
    ])('reads %s as %s on blur', async (text, time) => {
        const wrapper = picker()

        await type(wrapper, text)

        expect(updates(wrapper)).toEqual([time])
        expect(wrapper.emitted('change')).toEqual([[time]])
        expect(field(wrapper).element.value).toBe(time)
    })

    it('reads the text on Enter', async () => {
        const wrapper = picker()

        await field(wrapper).setValue('745')
        await key(field(wrapper), 'Enter')

        expect(updates(wrapper)).toEqual(['07:45'])
    })

    it('drops letters while typing', async () => {
        const wrapper = picker()

        await field(wrapper).setValue('1a2b')

        expect(field(wrapper).element.value).toBe('12')
    })

    it('puts back the last time and emits invalid for text that is not a time', async () => {
        const wrapper = picker({ modelValue: '10:00' })

        await type(wrapper, '25:61')

        expect(wrapper.emitted('invalid')).toEqual([['25:61']])
        expect(updates(wrapper)).toBeUndefined()
        expect(field(wrapper).element.value).toBe('10:00')
    })

    it('sets null when the text is cleared', async () => {
        const wrapper = picker({ modelValue: '10:00' })

        await type(wrapper, '')

        expect(updates(wrapper)).toEqual([null])
        expect(wrapper.emitted('change')).toEqual([[null]])
    })

    it('follows the owner without emitting change', async () => {
        const wrapper = picker({ modelValue: '10:00' })

        await wrapper.setProps({ modelValue: '11:30' })

        expect(field(wrapper).element.value).toBe('11:30')
        expect(wrapper.emitted('change')).toBeUndefined()
    })

    it('opens the panel with the clock button and focuses the hours', async () => {
        const wrapper = picker({ modelValue: '09:30' })

        expect(button(wrapper).attributes()).toMatchObject({ 'aria-label': 'Kies een tijd', 'aria-expanded': 'false' })
        expect(panel(wrapper).exists()).toBe(false)

        await button(wrapper).trigger('click')
        await flushPromises()

        expect(panel(wrapper).exists()).toBe(true)
        expect(button(wrapper).attributes()).toMatchObject({ 'aria-expanded': 'true', 'aria-controls': 'start-panel' })
        expect(field(wrapper).attributes()).toMatchObject({ 'aria-expanded': 'true', 'aria-controls': 'start-panel' })
        expect(panel(wrapper).attributes('id')).toBe('start-panel')
        expect(document.activeElement).toBe(list(wrapper, 'Uur').element)
        expect(wrapper.emitted('update:open')).toEqual([[true]])
    })

    it.each(['ArrowDown', 'ArrowUp'])('opens the panel with %s in the field', async (name) => {
        const wrapper = picker()

        await key(field(wrapper), name)

        expect(panel(wrapper).exists()).toBe(true)
        expect(document.activeElement).toBe(list(wrapper, 'Uur').element)
    })

    it('names the panel and its lists and marks the chosen time', async () => {
        const wrapper = picker({ modelValue: '09:30', open: true })
        await flushPromises()

        expect(panel(wrapper).attributes('aria-labelledby')).toBe('start-label')
        expect(options(wrapper, 'Uur')).toHaveLength(24)
        expect(option(wrapper, 'Uur', '09').attributes('aria-selected')).toBe('true')
        expect(option(wrapper, 'Min', '30').attributes('aria-selected')).toBe('true')
        expect(list(wrapper, 'Uur').attributes('aria-activedescendant')).toBe(option(wrapper, 'Uur', '09').attributes('id'))
    })

    it('sets the hour, moves to the minutes, then sets the minute and closes', async () => {
        const wrapper = picker({ modelValue: null })
        await button(wrapper).trigger('click')
        await flushPromises()

        await option(wrapper, 'Uur', '14').trigger('click')
        await flushPromises()

        expect(updates(wrapper)).toEqual(['14:00'])
        expect(document.activeElement).toBe(list(wrapper, 'Min').element)
        expect(panel(wrapper).exists()).toBe(true)

        await option(wrapper, 'Min', '45').trigger('click')
        await flushPromises()

        expect(updates(wrapper)).toEqual(['14:00', '14:45'])
        expect(wrapper.emitted('change')).toEqual([['14:00'], ['14:45']])
        expect(panel(wrapper).exists()).toBe(false)
        expect(document.activeElement).toBe(field(wrapper).element)
    })

    it('keeps the minutes when an hour is picked', async () => {
        const wrapper = picker({ modelValue: '09:20', open: true })
        await flushPromises()

        await option(wrapper, 'Uur', '11').trigger('click')

        expect(updates(wrapper)).toEqual(['11:20'])
    })

    it.each([
        [5, 12, ['00', '05', '10']],
        [15, 4, ['00', '15', '30', '45']],
        [30, 2, ['00', '30']],
        [7, 12, ['00', '05', '10']],
    ])('lists the minutes with step %i', async (step, count, first) => {
        const wrapper = picker({ step, open: true })
        await flushPromises()

        expect(options(wrapper, 'Min')).toHaveLength(count)
        expect(options(wrapper, 'Min').slice(0, first.length)).toEqual(first)
    })

    it('takes any typed minute and lists it as chosen', async () => {
        const wrapper = picker({ step: 15 })

        await type(wrapper, '12:34')
        await wrapper.setProps({ open: true })
        await flushPromises()

        expect(updates(wrapper)).toEqual(['12:34'])
        expect(options(wrapper, 'Min')).toEqual(['00', '15', '30', '34', '45'])
        expect(option(wrapper, 'Min', '34').attributes('aria-selected')).toBe('true')
    })

    it('moves with the arrow keys, Home and End, and chooses with Enter', async () => {
        const wrapper = picker({ modelValue: '09:30' })
        await key(field(wrapper), 'ArrowDown')
        const hours = list(wrapper, 'Uur')

        await key(hours, 'ArrowDown')
        expect(hours.attributes('aria-activedescendant')).toBe('start-hours-10')
        await key(hours, 'ArrowUp')
        await key(hours, 'ArrowUp')
        expect(hours.attributes('aria-activedescendant')).toBe('start-hours-8')
        await key(hours, 'End')
        expect(hours.attributes('aria-activedescendant')).toBe('start-hours-23')
        await key(hours, 'Home')
        expect(hours.attributes('aria-activedescendant')).toBe('start-hours-0')
        expect(updates(wrapper)).toBeUndefined()

        await key(hours, 'ArrowDown')
        await key(hours, 'Enter')
        expect(updates(wrapper)).toEqual(['01:30'])
        expect(document.activeElement).toBe(list(wrapper, 'Min').element)

        const minutes = list(wrapper, 'Min')
        await key(minutes, 'ArrowDown')
        await key(minutes, 'Enter')

        expect(updates(wrapper)).toEqual(['01:30', '01:35'])
        expect(panel(wrapper).exists()).toBe(false)
        expect(document.activeElement).toBe(field(wrapper).element)
    })

    it('starts in the middle of a list without a time', async () => {
        const wrapper = picker()
        await key(field(wrapper), 'ArrowDown')

        await key(list(wrapper, 'Uur'), 'ArrowDown')

        expect(list(wrapper, 'Uur').attributes('aria-activedescendant')).toBe('start-hours-12')
    })

    it('moves between the columns with Left and Right', async () => {
        const wrapper = picker({ modelValue: '09:30' })
        await key(field(wrapper), 'ArrowDown')

        await key(list(wrapper, 'Uur'), 'ArrowRight')
        expect(document.activeElement).toBe(list(wrapper, 'Min').element)

        await key(list(wrapper, 'Min'), 'ArrowLeft')
        expect(document.activeElement).toBe(list(wrapper, 'Uur').element)
    })

    it('closes with Escape and puts focus back in the field', async () => {
        const wrapper = picker({ modelValue: '09:30' })
        await key(field(wrapper), 'ArrowDown')

        await key(list(wrapper, 'Uur'), 'Escape')

        expect(panel(wrapper).exists()).toBe(false)
        expect(document.activeElement).toBe(field(wrapper).element)
        expect(updates(wrapper)).toBeUndefined()
    })

    it('closes on a click outside', async () => {
        const wrapper = picker({ open: true })
        await flushPromises()

        document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        await flushPromises()

        expect(panel(wrapper).exists()).toBe(false)
    })

    it('closes when focus leaves the field', async () => {
        const wrapper = picker()
        await key(field(wrapper), 'ArrowDown')

        await list(wrapper, 'Uur').trigger('focusout', { relatedTarget: document.body })

        expect(panel(wrapper).exists()).toBe(false)
    })

    it('without the button opens on a click in the field and keeps focus there', async () => {
        const wrapper = picker({ hideButton: true })

        expect(button(wrapper).exists()).toBe(false)

        field(wrapper).element.focus()
        await field(wrapper).trigger('click')
        await flushPromises()

        expect(panel(wrapper).exists()).toBe(true)
        expect(document.activeElement).toBe(field(wrapper).element)
    })

    it('opens on a click in the field when the app hides the button with CSS', async () => {
        const wrapper = picker()
        ;(button(wrapper).element as HTMLElement).style.display = 'none'

        await field(wrapper).trigger('click')
        await flushPromises()

        expect(panel(wrapper).exists()).toBe(true)
    })

    it('keeps a click in the field for typing while the button shows', async () => {
        const wrapper = picker()

        await field(wrapper).trigger('click')
        await flushPromises()

        expect(panel(wrapper).exists()).toBe(false)
    })

    it('uses the aria-label without a label', async () => {
        const wrapper = picker({ label: '', ariaLabel: 'Eindtijd', open: true })
        await flushPromises()

        expect(field(wrapper).attributes('aria-label')).toBe('Eindtijd')
        expect(panel(wrapper).attributes('aria-label')).toBe('Eindtijd')
    })

    it('wires the helper and error text', () => {
        const wrapper = picker({ helperText: 'Tijd van aankomst', error: true, errorText: 'Eind na begin' })

        expect(field(wrapper).attributes()).toMatchObject({ 'aria-invalid': 'true', 'aria-describedby': 'start-helper start-error' })
        expect(wrapper.classes()).toContain('fw-field-control-invalid')
    })

    it('sets the size and surface classes', () => {
        const wrapper = picker({ size: 'lg', surface: 'card' })

        expect(wrapper.classes()).toEqual(expect.arrayContaining(['fw-field-control-lg', 'fw-field-control-card']))
    })

    it('does not open while disabled', async () => {
        const wrapper = picker({ disabled: true })

        expect(field(wrapper).attributes('disabled')).toBeDefined()
        expect(button(wrapper).attributes('disabled')).toBeDefined()

        await key(field(wrapper), 'ArrowDown')
        await wrapper.find('.fw-field-control').trigger('click')

        expect(panel(wrapper).exists()).toBe(false)
    })

    it('shows a skeleton with nothing to focus', () => {
        const wrapper = picker({ skeleton: true, helperText: 'Tijd van aankomst' })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.findAll('.fw-skeleton')).toHaveLength(3)
        expect(wrapper.find('input, button, [tabindex]').exists()).toBe(false)
    })
})
