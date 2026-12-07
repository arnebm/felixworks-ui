import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import FwDatePicker from '../FwDatePicker.vue'

import type { FwDatePickerProps, FwDatePickerValue } from '../FwDatePicker.types'

type Props = Partial<FwDatePickerProps> & { modelValue?: FwDatePickerValue, open?: boolean }

const today = new Date(2026, 10, 24)

function picker(props: Props = {}) {
    const wrapper = mount(FwDatePicker, {
        props: {
            id: 'date',
            label: 'Datum',
            placeholder: 'Kies een datum',
            prevLabel: 'Vorige maand',
            nextLabel: 'Volgende maand',
            today,
            modelValue: null,
            'onUpdate:modelValue': (value: FwDatePickerValue) => wrapper.setProps({ modelValue: value }),
            'onUpdate:open': (value: boolean) => wrapper.setProps({ open: value }),
            ...props,
        },
        attachTo: document.body,
    })
    return wrapper
}

type Picker = ReturnType<typeof picker>

const field = (wrapper: Picker) => wrapper.find<HTMLButtonElement>('.fw-date-picker-button')
const panel = (wrapper: Picker) => wrapper.find('[role="dialog"]')
const day = (wrapper: Picker, n: number) =>
    wrapper.findAll('.fw-calendar-day').filter(d => !d.classes().includes('fw-calendar-outside')).find(d => d.text() === String(n))!

describe('FwDatePicker', () => {
    afterEach(() => {
        document.body.innerHTML = ''
    })

    it('is a button named by the label and the value, wired to the panel', async () => {
        const wrapper = picker({ modelValue: new Date(2026, 10, 24), helperText: 'Hulp', required: true })
        const button = field(wrapper)

        expect(button.attributes('type')).toBe('button')
        expect(button.attributes('aria-haspopup')).toBe('dialog')
        expect(button.attributes('aria-expanded')).toBe('false')
        expect(button.attributes('aria-labelledby')).toBe('date-label date-value')
        expect(wrapper.find('#date-value').text()).toBe('Dinsdag 24 november 2026')
        expect(button.attributes('aria-describedby')).toBe('date-helper')
        expect(button.attributes('aria-required')).toBe('true')

        await button.trigger('click')
        expect(button.attributes('aria-expanded')).toBe('true')
        expect(button.attributes('aria-controls')).toBe(panel(wrapper).attributes('id'))
        expect(panel(wrapper).attributes('aria-labelledby')).toBe('date-label')
        wrapper.unmount()
    })

    it('shows the placeholder while empty', () => {
        const wrapper = picker()

        expect(wrapper.find('.fw-date-picker-placeholder').text()).toBe('Kies een datum')
        wrapper.unmount()
    })

    it('formats a week and a month', () => {
        const week = picker({ mode: 'week', modelValue: new Date(2026, 10, 23) })
        const month = picker({ mode: 'month', modelValue: new Date(2026, 10, 1) })
        const across = picker({ mode: 'week', modelValue: new Date(2026, 10, 30) })

        expect(week.find('.fw-date-picker-value').text()).toBe('Week 48 · 23 – 29 nov 2026')
        expect(month.find('.fw-date-picker-value').text()).toBe('November 2026')
        expect(across.find('.fw-date-picker-value').text()).toBe('Week 49 · 30 nov – 6 dec 2026')
    })

    it('lists several days per month, with the year outside this year, and counts past maxListed', () => {
        const listed = picker({ selection: 'multiple', modelValue: [new Date(2026, 11, 2), new Date(2026, 10, 28), new Date(2026, 10, 30), new Date(2027, 0, 4)] })
        const counted = picker({ selection: 'multiple', countLabel: '{count} dagen gekozen', maxListed: 2, modelValue: [1, 2, 3].map(n => new Date(2026, 10, n)) })

        expect(listed.find('.fw-date-picker-value').text()).toBe('28, 30 november, 2 december, 4 januari 2027')
        expect(counted.find('.fw-date-picker-value').text()).toBe('3 dagen gekozen')
    })

    it('takes its own format', () => {
        const wrapper = picker({ modelValue: new Date(2026, 10, 24), format: () => 'Morgen' })

        expect(wrapper.find('.fw-date-picker-value').text()).toBe('Morgen')
    })

    it('opens with focus in the calendar, picks a day, closes and returns focus', async () => {
        const wrapper = picker({ modelValue: new Date(2026, 10, 24) })

        await field(wrapper).trigger('click')
        await flushPromises()
        expect(document.activeElement?.textContent?.trim()).toBe('24')

        await day(wrapper, 26).trigger('click')
        await flushPromises()
        expect(wrapper.emitted('change')?.[0]).toEqual([new Date(2026, 10, 26)])
        expect(panel(wrapper).exists()).toBe(false)
        expect(document.activeElement).toBe(field(wrapper).element)
        expect(wrapper.find('.fw-date-picker-value').text()).toBe('Donderdag 26 november 2026')
        wrapper.unmount()
    })

    it('opens with Down and Up, and closes with Escape in the calendar', async () => {
        const wrapper = picker()

        await field(wrapper).trigger('keydown', { key: 'ArrowDown' })
        expect(panel(wrapper).exists()).toBe(true)

        await wrapper.find('.fw-calendar-day[tabindex="0"]').trigger('keydown', { key: 'Escape' })
        await flushPromises()
        expect(panel(wrapper).exists()).toBe(false)
        expect(document.activeElement).toBe(field(wrapper).element)

        await field(wrapper).trigger('keydown', { key: 'ArrowUp' })
        expect(panel(wrapper).exists()).toBe(true)
        wrapper.unmount()
    })

    it('keeps the panel open for several days until done', async () => {
        const wrapper = picker({ selection: 'multiple', doneLabel: 'Klaar', countLabel: '{count} dagen gekozen', modelValue: [new Date(2026, 10, 2)] })

        await field(wrapper).trigger('click')
        await day(wrapper, 6).trigger('click')
        await day(wrapper, 2).trigger('click')
        await day(wrapper, 17).trigger('click')

        expect(wrapper.emitted<[Date[]]>('change')?.map(([value]) => value.map(d => d.getDate()))).toEqual([[2, 6], [6], [6, 17]])
        expect(panel(wrapper).exists()).toBe(true)
        expect(wrapper.find('.fw-date-picker-count').text()).toBe('2 dagen gekozen')

        await wrapper.find('.fw-calendar-footer button').trigger('click')
        expect(panel(wrapper).exists()).toBe(false)
        wrapper.unmount()
    })

    it('closes on a press outside', async () => {
        const wrapper = picker()
        await field(wrapper).trigger('click')

        document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
        await flushPromises()
        expect(panel(wrapper).exists()).toBe(false)
        expect(wrapper.emitted('update:open')?.slice(-1)[0]).toEqual([false])
        wrapper.unmount()
    })

    it('does not move focus when the owner opens it', async () => {
        const wrapper = picker({ open: true })
        await flushPromises()

        expect(panel(wrapper).exists()).toBe(true)
        expect(wrapper.element.contains(document.activeElement)).toBe(false)
        wrapper.unmount()
    })

    it('clears to null and returns focus', async () => {
        const wrapper = picker({ modelValue: new Date(2026, 10, 24), clearable: true, clearLabel: 'Datum wissen' })
        const clear = wrapper.find('button[aria-label="Datum wissen"]')

        await clear.trigger('click')
        expect(wrapper.emitted('change')?.[0]).toEqual([null])
        expect(document.activeElement).toBe(field(wrapper).element)
        expect(wrapper.find('button[aria-label="Datum wissen"]').exists()).toBe(false)
        wrapper.unmount()
    })

    it('does not open while disabled or loading', async () => {
        const disabled = picker({ disabled: true })
        const loading = picker({ loading: true, loadingLabel: 'Laden' })

        await field(disabled).trigger('click')
        await field(loading).trigger('click')
        await loading.find('.fw-date-picker-field').trigger('click')

        expect(field(disabled).attributes('disabled')).toBeDefined()
        expect(panel(disabled).exists()).toBe(false)
        expect(panel(loading).exists()).toBe(false)
        expect(field(loading).attributes('aria-busy')).toBe('true')
        expect(loading.find('[role="status"]').text()).toBe('Laden')
        expect(loading.find('.fw-date-picker-spinner').exists()).toBe(true)
        disabled.unmount()
        loading.unmount()
    })

    it('shows the error', () => {
        const wrapper = picker({ error: true, errorText: 'Kies een datum.' })

        expect(field(wrapper).attributes('aria-invalid')).toBe('true')
        expect(field(wrapper).attributes('aria-describedby')).toBe('date-error')
        expect(wrapper.find('#date-error').text()).toBe('Kies een datum.')
    })

    it('is named by aria-label and the value without a label', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        const wrapper = picker({ label: '', ariaLabel: 'Datum', modelValue: new Date(2026, 10, 1), mode: 'month' })

        expect(field(wrapper).attributes('aria-label')).toBe('Datum, November 2026')
        expect(warn).not.toHaveBeenCalled()
        warn.mockRestore()
    })

    it('shows a skeleton with nothing to click', () => {
        const wrapper = picker({ skeleton: true, helperText: 'Hulp' })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.findAll('.fw-skeleton').length).toBeGreaterThanOrEqual(2)
        expect(wrapper.find('button').exists()).toBe(false)
    })
})
