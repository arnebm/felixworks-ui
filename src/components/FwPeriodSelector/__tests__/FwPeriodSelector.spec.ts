import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import FwPeriodSelector from '../FwPeriodSelector.vue'

import type { FwPeriodPreset, FwPeriodSelectorProps, FwPeriodSelectorValue } from '../FwPeriodSelector.types'

type Props = Partial<FwPeriodSelectorProps> & { modelValue?: FwPeriodSelectorValue, open?: boolean }

const today = new Date(2026, 10, 24)

const presets: FwPeriodPreset[] = [
    { label: 'Vandaag', value: 'today' },
    { label: 'Deze week', value: 'this-week' },
    { label: 'Vorige week', value: 'last-week' },
    { label: 'Vorige maand', value: 'last-month' },
    { label: 'Laatste 3 maanden', value: 'last-3-months' },
]

function selector(props: Props = {}) {
    const wrapper = mount(FwPeriodSelector, {
        props: {
            id: 'period',
            label: 'Periode',
            placeholder: 'Kies een periode',
            presets,
            presetsLabel: 'Snelkeuze',
            prevLabel: 'Vorige maand',
            nextLabel: 'Volgende maand',
            today,
            modelValue: null,
            'onUpdate:modelValue': (value: FwPeriodSelectorValue) => wrapper.setProps({ modelValue: value }),
            'onUpdate:open': (value: boolean) => wrapper.setProps({ open: value }),
            ...props,
        },
        attachTo: document.body,
    })
    return wrapper
}

type Selector = ReturnType<typeof selector>

const field = (wrapper: Selector) => wrapper.find<HTMLButtonElement>('.fw-period-selector-button')
const value = (wrapper: Selector) => wrapper.find('.fw-period-selector-value').text()
const panel = (wrapper: Selector) => wrapper.find('[role="dialog"]')
const listbox = (wrapper: Selector) => wrapper.find('[role="listbox"]')
const options = (wrapper: Selector) => wrapper.findAll('[role="option"]')
const day = (wrapper: Selector, n: number) =>
    wrapper.findAll('.fw-calendar-day').filter(d => !d.classes().includes('fw-calendar-outside')).find(d => d.text() === String(n))!
const range = (start: Date, end: Date) => ({ start, end })

describe('FwPeriodSelector', () => {
    afterEach(() => {
        document.body.innerHTML = ''
    })

    it('is a button named by the label and the period, wired to the panel', async () => {
        const wrapper = selector({ modelValue: range(new Date(2026, 9, 4), new Date(2026, 9, 12)), helperText: 'Hulp', required: true })
        const button = field(wrapper)

        expect(button.attributes('aria-haspopup')).toBe('dialog')
        expect(button.attributes('aria-expanded')).toBe('false')
        expect(button.attributes('aria-labelledby')).toBe('period-label period-value')
        expect(value(wrapper)).toBe('4 – 12 okt 2026')
        expect(button.attributes('aria-describedby')).toBe('period-helper')
        expect(button.attributes('aria-required')).toBe('true')

        await button.trigger('click')
        expect(button.attributes('aria-expanded')).toBe('true')
        expect(button.attributes('aria-controls')).toBe(panel(wrapper).attributes('id'))
        expect(panel(wrapper).attributes('aria-labelledby')).toBe('period-label')
        expect(listbox(wrapper).attributes('aria-label')).toBe('Snelkeuze')
        wrapper.unmount()
    })

    it('formats a period within a month, across months, across years and one day', () => {
        const text = (start: Date, end: Date) => value(selector({ presets: [], modelValue: range(start, end) }))

        expect(text(new Date(2026, 9, 28), new Date(2026, 10, 3))).toBe('28 okt – 3 nov 2026')
        expect(text(new Date(2026, 11, 28), new Date(2027, 0, 3))).toBe('28 dec 2026 – 3 jan 2027')
        expect(text(new Date(2026, 9, 4), new Date(2026, 9, 4))).toBe('4 okt 2026')
    })

    it('names the preset the period belongs to, unless showPresetName is off', () => {
        const week = range(new Date(2026, 10, 23), new Date(2026, 10, 29))

        expect(value(selector({ modelValue: week }))).toBe('Deze week · 23 – 29 nov 2026')
        expect(value(selector({ modelValue: week, showPresetName: false }))).toBe('23 – 29 nov 2026')
        expect(value(selector({ modelValue: week, format: () => 'Week 48' }))).toBe('Week 48')
    })

    it('counts the built-in presets from today', async () => {
        const keys = ['yesterday', 'last-week', 'this-month', 'last-month', 'last-3-months', 'this-year', 'last-year'] as const
        const wrapper = selector({ presets: keys.map(key => ({ label: key, value: key })) })

        const picked = []
        for (const [index] of keys.entries()) {
            await field(wrapper).trigger('click')
            await options(wrapper)[index].trigger('click')
            picked.push(wrapper.props('modelValue'))
        }

        expect(picked.map(r => [r!.start.toDateString(), r!.end.toDateString()])).toEqual([
            [new Date(2026, 10, 23), new Date(2026, 10, 23)],
            [new Date(2026, 10, 16), new Date(2026, 10, 22)],
            [new Date(2026, 10, 1), new Date(2026, 10, 30)],
            [new Date(2026, 9, 1), new Date(2026, 9, 31)],
            [new Date(2026, 7, 1), new Date(2026, 9, 31)],
            [new Date(2026, 0, 1), new Date(2026, 11, 31)],
            [new Date(2025, 0, 1), new Date(2025, 11, 31)],
        ].map(([start, end]) => [start.toDateString(), end.toDateString()]))
        wrapper.unmount()
    })

    it('counts the future presets from the chosen start, or today', async () => {
        const next: FwPeriodPreset[] = [{ label: '3 maanden', value: 'next-3-months' }, { label: '1 jaar', value: 'next-1-year' }]
        const empty = selector({ presets: next })
        const started = selector({ presets: next, modelValue: range(new Date(2027, 2, 1), new Date(2027, 2, 5)) })

        await field(empty).trigger('click')
        await options(empty)[0].trigger('click')
        await field(started).trigger('click')
        await options(started)[0].trigger('click')

        expect(empty.emitted('change')?.[0]).toEqual([range(new Date(2026, 10, 24), new Date(2027, 1, 23)), 'next-3-months'])
        expect(started.emitted('change')?.[0]).toEqual([range(new Date(2027, 2, 1), new Date(2027, 4, 31)), 'next-3-months'])
        expect(value(started)).toBe('3 maanden · 1 mrt – 31 mei 2027')
        empty.unmount()
        started.unmount()
    })

    it('opens with focus on the active preset, moves with the keys and picks with Enter', async () => {
        const wrapper = selector({ modelValue: range(new Date(2026, 10, 23), new Date(2026, 10, 29)) })

        await field(wrapper).trigger('keydown', { key: 'ArrowDown' })
        await flushPromises()
        expect(document.activeElement).toBe(listbox(wrapper).element)
        expect(listbox(wrapper).attributes('aria-activedescendant')).toBe('period-preset-opt-1')
        expect(options(wrapper)[1].attributes('aria-selected')).toBe('true')

        await listbox(wrapper).trigger('keydown', { key: 'ArrowDown' })
        expect(listbox(wrapper).attributes('aria-activedescendant')).toBe('period-preset-opt-2')
        await listbox(wrapper).trigger('keydown', { key: 'End' })
        expect(listbox(wrapper).attributes('aria-activedescendant')).toBe('period-preset-opt-4')
        await listbox(wrapper).trigger('keydown', { key: 'Home' })
        await listbox(wrapper).trigger('keydown', { key: 'ArrowUp' })
        expect(listbox(wrapper).attributes('aria-activedescendant')).toBe('period-preset-opt-0')
        await listbox(wrapper).trigger('keydown', { key: 'ArrowDown' })
        await listbox(wrapper).trigger('keydown', { key: 'ArrowDown' })
        await listbox(wrapper).trigger('keydown', { key: 'Enter' })
        await flushPromises()

        expect(wrapper.emitted('change')?.[0]).toEqual([range(new Date(2026, 10, 16), new Date(2026, 10, 22)), 'last-week'])
        expect(panel(wrapper).exists()).toBe(false)
        expect(document.activeElement).toBe(field(wrapper).element)
        expect(value(wrapper)).toBe('Vorige week · 16 – 22 nov 2026')
        wrapper.unmount()
    })

    it('sets a period of its own from the calendar, with no preset', async () => {
        const wrapper = selector()

        await field(wrapper).trigger('click')
        await day(wrapper, 10).trigger('click')
        expect(panel(wrapper).exists()).toBe(true)
        await day(wrapper, 4).trigger('click')
        await flushPromises()

        expect(wrapper.emitted('change')?.[0]).toEqual([range(new Date(2026, 10, 4), new Date(2026, 10, 10)), null])
        expect(panel(wrapper).exists()).toBe(false)
        expect(document.activeElement).toBe(field(wrapper).element)
        wrapper.unmount()
    })

    it('opens with focus in the calendar without presets', async () => {
        const wrapper = selector({ presets: [] })

        await field(wrapper).trigger('click')
        await flushPromises()
        expect(listbox(wrapper).exists()).toBe(false)
        expect(document.activeElement?.classList.contains('fw-calendar-day')).toBe(true)
        wrapper.unmount()
    })

    it('disables presets outside min and max and cuts the ones across them', async () => {
        const wrapper = selector({ min: new Date(2026, 10, 18), max: today })

        await field(wrapper).trigger('click')
        expect(options(wrapper).map(o => o.attributes('aria-disabled'))).toEqual([undefined, undefined, undefined, 'true', 'true'])
        await options(wrapper)[3].trigger('click')
        expect(wrapper.emitted('change')).toBeUndefined()

        await options(wrapper)[2].trigger('click')
        expect(wrapper.emitted('change')?.[0]).toEqual([range(new Date(2026, 10, 18), new Date(2026, 10, 22)), 'last-week'])
        wrapper.unmount()
    })

    it('closes with Escape in the list and on a press outside', async () => {
        const wrapper = selector()

        await field(wrapper).trigger('click')
        await listbox(wrapper).trigger('keydown', { key: 'Escape' })
        await flushPromises()
        expect(panel(wrapper).exists()).toBe(false)
        expect(document.activeElement).toBe(field(wrapper).element)

        await field(wrapper).trigger('click')
        document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
        await flushPromises()
        expect(panel(wrapper).exists()).toBe(false)
        wrapper.unmount()
    })

    it('does not move focus when the owner opens it', async () => {
        const wrapper = selector({ open: true })
        await flushPromises()

        expect(panel(wrapper).exists()).toBe(true)
        expect(wrapper.element.contains(document.activeElement)).toBe(false)
        wrapper.unmount()
    })

    it('clears to null and returns focus', async () => {
        const wrapper = selector({ modelValue: range(new Date(2026, 10, 23), new Date(2026, 10, 29)), clearable: true, clearLabel: 'Selectie wissen' })

        await wrapper.find('button[aria-label="Selectie wissen"]').trigger('click')
        expect(wrapper.emitted('change')?.[0]).toEqual([null, null])
        expect(document.activeElement).toBe(field(wrapper).element)
        expect(value(wrapper)).toBe('Kies een periode')
        wrapper.unmount()
    })

    it('does not open while disabled or loading', async () => {
        const disabled = selector({ disabled: true })
        const loading = selector({ loading: true, loadingLabel: 'Laden' })

        await field(disabled).trigger('click')
        await field(loading).trigger('click')

        expect(panel(disabled).exists()).toBe(false)
        expect(panel(loading).exists()).toBe(false)
        expect(field(loading).attributes('aria-busy')).toBe('true')
        expect(loading.find('[role="status"]').text()).toBe('Laden')
        disabled.unmount()
        loading.unmount()
    })

    it('shows the error', () => {
        const wrapper = selector({ error: true, errorText: 'Kies een periode.' })

        expect(field(wrapper).attributes('aria-invalid')).toBe('true')
        expect(wrapper.find('#period-error').text()).toBe('Kies een periode.')
    })

    it('is named by aria-label and the period without a label', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        const wrapper = selector({ label: '', ariaLabel: 'Periode', modelValue: range(new Date(2026, 9, 4), new Date(2026, 9, 12)) })

        expect(field(wrapper).attributes('aria-label')).toBe('Periode, 4 – 12 okt 2026')
        expect(warn).not.toHaveBeenCalled()
        warn.mockRestore()
    })

    it('shows a skeleton with nothing to click', () => {
        const wrapper = selector({ skeleton: true, helperText: 'Hulp' })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.findAll('.fw-skeleton').length).toBeGreaterThanOrEqual(2)
        expect(wrapper.find('button').exists()).toBe(false)
    })
})
