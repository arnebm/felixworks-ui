import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import FwPeriodNavigator from '../FwPeriodNavigator.vue'

const today = new Date(2024, 8, 10)
const base = { locale: 'nl-NL', nextLabel: 'Volgende', prevLabel: 'Vorige', today }
const units = [{ value: 'day' as const, label: 'Dag' }, { value: 'week' as const, label: 'Week' }, { value: 'month' as const, label: 'Maand' }]
const period = (wrapper: ReturnType<typeof mount>) => wrapper.find('.fw-period-navigator-period [aria-live]').text()
const steps = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('.fw-period-navigator-step')

describe('FwPeriodNavigator', () => {
    afterEach(() => {
        vi.restoreAllMocks()
        document.body.innerHTML = ''
    })

    it('formats a week, a day and a month from the locale', async () => {
        const wrapper = mount(FwPeriodNavigator, { props: { ...base, modelValue: new Date(2024, 8, 11) } })

        expect(period(wrapper)).toBe('9 – 15 sep 2024 · Week 37')
        expect(wrapper.find('[role="group"]').attributes('aria-label')).toBe('9 – 15 sep 2024 · Week 37')

        await wrapper.setProps({ unit: 'day' })
        expect(period(wrapper)).toBe('Wo 11 september 2024')

        await wrapper.setProps({ unit: 'month' })
        expect(period(wrapper)).toBe('September 2024')
    })

    it('shows a week across two months with both months', () => {
        const wrapper = mount(FwPeriodNavigator, { props: { ...base, modelValue: new Date(2024, 8, 30) } })

        expect(period(wrapper)).toBe('30 sep – 6 okt 2024 · Week 40')
    })

    it('shows your own label', () => {
        const wrapper = mount(FwPeriodNavigator, { props: { ...base, label: 'Ronde 3', modelValue: new Date(2024, 8, 9) } })

        expect(period(wrapper)).toBe('Ronde 3')
    })

    it('steps one period with the arrows and emits change', async () => {
        const wrapper = mount(FwPeriodNavigator, { props: { ...base, modelValue: new Date(2024, 8, 11) } })
        const [prev, next] = steps(wrapper)

        expect(prev.attributes('aria-label')).toBe('Vorige')
        await next.trigger('click')

        expect(wrapper.emitted('next')).toHaveLength(1)
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([new Date(2024, 8, 16)])
        expect(wrapper.emitted('change')?.[0]).toEqual([new Date(2024, 8, 16), 'week'])

        await prev.trigger('click')
        expect(wrapper.emitted('prev')).toHaveLength(1)
    })

    it('stops the arrows at min and max', () => {
        const wrapper = mount(FwPeriodNavigator, {
            props: { ...base, min: new Date(2024, 8, 4), max: new Date(2024, 8, 15), modelValue: new Date(2024, 8, 9) },
        })
        const [prev, next] = steps(wrapper)

        expect(prev.attributes('disabled')).toBeUndefined()
        expect(next.attributes('disabled')).toBeDefined()
    })

    it('shows the today button per unit, disabled while today is in view', async () => {
        const todayLabels = { day: 'Vandaag', week: 'Deze week', month: 'Deze maand' }
        const wrapper = mount(FwPeriodNavigator, { props: { ...base, todayLabels, modelValue: new Date(2024, 8, 9) } })
        const button = () => wrapper.find('.fw-period-navigator-today')

        expect(button().text()).toBe('Deze week')
        expect(button().attributes('disabled')).toBeDefined()

        await wrapper.setProps({ modelValue: new Date(2024, 9, 1) })
        expect(button().attributes('disabled')).toBeUndefined()
        await button().trigger('click')

        expect(wrapper.emitted('today')).toHaveLength(1)
        expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual([new Date(2024, 8, 9)])

        await wrapper.setProps({ unit: 'month' })
        expect(button().text()).toBe('Deze maand')
    })

    it('switches unit as a radio group and keeps today in view', async () => {
        const wrapper = mount(FwPeriodNavigator, {
            props: { ...base, units, unitsLabel: 'Periode', unit: 'month', modelValue: new Date(2024, 8, 1) },
        })
        const group = wrapper.find('[role="radiogroup"]')
        const radios = group.findAll('input[type="radio"]')

        expect(group.attributes('aria-label')).toBe('Periode')
        expect(radios.map(radio => (radio.element as HTMLInputElement).checked)).toEqual([false, false, true])

        await radios[1].trigger('change')

        expect(wrapper.emitted('update:unit')?.[0]).toEqual(['week'])
        expect(wrapper.emitted('change')?.[0]).toEqual([new Date(2024, 8, 9), 'week'])
    })

    it('keeps the start of the period when today is not in it', async () => {
        const wrapper = mount(FwPeriodNavigator, { props: { ...base, units, unitsLabel: 'Periode', unit: 'month', modelValue: new Date(2024, 10, 1) } })

        await wrapper.findAll('input[type="radio"]')[1].trigger('change')

        expect(wrapper.emitted('change')?.[0]).toEqual([new Date(2024, 9, 28), 'week'])
    })

    it('opens the calendar in the same unit and picks a period', async () => {
        const wrapper = mount(FwPeriodNavigator, {
            props: { ...base, openLabel: 'Kies een periode', modelValue: new Date(2024, 8, 9) },
            attachTo: document.body,
        })
        const button = wrapper.find('.fw-period-navigator-period')

        expect(button.element.tagName).toBe('BUTTON')
        expect(button.attributes('aria-label')).toBe('9 – 15 sep 2024 · Week 37, Kies een periode')
        expect(button.attributes('aria-haspopup')).toBe('dialog')

        await button.trigger('click')
        expect(button.attributes('aria-expanded')).toBe('true')
        const panel = wrapper.find('[role="dialog"]')
        expect(panel.attributes('id')).toBe(button.attributes('aria-controls'))
        expect(panel.find('.fw-calendar-mode-week').exists()).toBe(true)

        await panel.findAll('.fw-calendar-week')[3].trigger('click')

        expect(wrapper.emitted('change')?.[0]).toEqual([new Date(2024, 8, 16), 'week'])
        expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
        await nextTick()
        expect(document.activeElement).toBe(button.element)
        wrapper.unmount()
    })

    it('closes the calendar on Escape and on a click outside', async () => {
        const wrapper = mount(FwPeriodNavigator, {
            props: { ...base, openLabel: 'Kies een periode', modelValue: new Date(2024, 8, 9) },
            attachTo: document.body,
        })
        const button = wrapper.find('.fw-period-navigator-period')

        await button.trigger('click')
        await wrapper.find('.fw-calendar').trigger('keydown', { key: 'Escape' })
        expect(wrapper.find('[role="dialog"]').exists()).toBe(false)

        await button.trigger('click')
        document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        await nextTick()
        expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
        wrapper.unmount()
    })

    it('shows a spinner and a status while loading, arrows still working', async () => {
        const wrapper = mount(FwPeriodNavigator, { props: { ...base, loading: true, loadingLabel: 'Laden', modelValue: new Date(2024, 8, 9) } })

        expect(wrapper.find('[role="group"]').attributes('aria-busy')).toBe('true')
        expect(wrapper.find('.fw-period-navigator-spinner').exists()).toBe(true)
        expect(wrapper.find('[role="status"]').text()).toBe('Laden')
        await steps(wrapper)[1].trigger('click')
        expect(wrapper.emitted('change')).toHaveLength(1)
    })

    it('disables every control', () => {
        const wrapper = mount(FwPeriodNavigator, { props: { ...base, disabled: true, units, unitsLabel: 'Periode', todayLabel: 'Vandaag', openLabel: 'Kies', modelValue: new Date(2024, 9, 7) } })

        expect(wrapper.findAll('button, input').every(el => el.attributes('disabled') !== undefined)).toBe(true)
        expect(wrapper.find('.fw-period-navigator-period').element.tagName).toBe('SPAN')
    })

    it('uses the card surface', () => {
        const wrapper = mount(FwPeriodNavigator, { props: { ...base, surface: 'card', modelValue: new Date(2024, 8, 9) } })

        expect(wrapper.find('.fw-period-navigator-track').classes()).toContain('fw-period-navigator-card')
    })

    it('warns in development without a name for the switch', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        mount(FwPeriodNavigator, { props: { ...base, units } })

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('unitsLabel'))
    })

    it('shows a skeleton with nothing to click while loading', () => {
        const wrapper = mount(FwPeriodNavigator, { props: { ...base, skeleton: true, units, modelValue: new Date(2024, 8, 9) } })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.findAll('.fw-skeleton').length).toBe(6)
        expect(wrapper.find('button, input, [tabindex]').exists()).toBe(false)
        expect(wrapper.text()).toBe('')
    })
})
