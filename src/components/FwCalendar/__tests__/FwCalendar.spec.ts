import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import FwCalendar from '../FwCalendar.vue'

const today = new Date(2024, 8, 10)
const base = { locale: 'nl-NL', nextLabel: 'Volgende maand', prevLabel: 'Vorige maand', today }
const day = (wrapper: ReturnType<typeof mount>, n: number, outside = false) =>
    wrapper.findAll('.fw-calendar-day').filter(d => d.classes().includes('fw-calendar-outside') === outside).find(d => d.text() === String(n))!

describe('FwCalendar', () => {
    it('renders the month of the v-model as a grid with weekday headers', () => {
        const wrapper = mount(FwCalendar, { props: { ...base, modelValue: new Date(2024, 8, 12) } })

        expect(wrapper.find('.fw-calendar-title').text()).toBe('September 2024')
        expect(wrapper.find('[role="grid"]').attributes('aria-label')).toBe('September 2024')
        expect(wrapper.findAll('[role="columnheader"]').map(h => h.text())).toEqual(['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'])
        expect(day(wrapper, 12).attributes('aria-label')).toBe('donderdag 12 september 2024')
        expect(day(wrapper, 12).classes()).toContain('fw-calendar-selected')
        expect(day(wrapper, 12).element.parentElement?.getAttribute('aria-selected')).toBe('true')
    })

    it('marks today and makes the selected day the one Tab stop', () => {
        const wrapper = mount(FwCalendar, { props: { ...base, modelValue: new Date(2024, 8, 12) } })

        expect(day(wrapper, 10).attributes('aria-current')).toBe('date')
        expect(wrapper.findAll('.fw-calendar-day[tabindex="0"]').map(d => d.text())).toEqual(['12'])
    })

    it('chooses a day and emits commit', async () => {
        const wrapper = mount(FwCalendar, { props: { ...base, modelValue: null } })

        await day(wrapper, 20).trigger('click')

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([new Date(2024, 8, 20)])
        expect(wrapper.emitted('commit')?.[0]).toEqual([new Date(2024, 8, 20)])
    })

    it('toggles days in multiple selection, sorted', async () => {
        const wrapper = mount(FwCalendar, { props: { ...base, selection: 'multiple', modelValue: [new Date(2024, 8, 18)] } })

        expect(wrapper.find('[role="grid"]').attributes('aria-multiselectable')).toBe('true')
        await day(wrapper, 3).trigger('click')
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[new Date(2024, 8, 3), new Date(2024, 8, 18)]])

        await wrapper.setProps({ modelValue: [new Date(2024, 8, 3), new Date(2024, 8, 18)] })
        await day(wrapper, 18).trigger('click')
        expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([[new Date(2024, 8, 3)]])
    })

    it('draws a range in two clicks, in either order', async () => {
        const wrapper = mount(FwCalendar, { props: { ...base, selection: 'range', modelValue: null } })

        await day(wrapper, 19).trigger('click')
        expect(wrapper.emitted('commit')).toBeUndefined()
        expect(wrapper.classes()).toContain('fw-calendar-pending')

        await day(wrapper, 9).trigger('click')
        expect(wrapper.emitted('commit')?.[0]).toEqual([{ start: new Date(2024, 8, 9), end: new Date(2024, 8, 19) }])
    })

    it('shows a range as a band between start and end', () => {
        const wrapper = mount(FwCalendar, { props: { ...base, selection: 'range', modelValue: { start: new Date(2024, 8, 9), end: new Date(2024, 8, 12) } } })

        expect(wrapper.findAll('.fw-calendar-in-range').length).toBe(4)
        expect(day(wrapper, 9).element.parentElement?.classList).toContain('fw-calendar-range-start')
        expect(day(wrapper, 12).element.parentElement?.classList).toContain('fw-calendar-range-end')
        expect(day(wrapper, 10).classes()).not.toContain('fw-calendar-selected')
    })

    it('cancels a half-drawn range with Escape before it cancels the calendar', async () => {
        const wrapper = mount(FwCalendar, { props: { ...base, selection: 'range' } })

        await day(wrapper, 9).trigger('click')
        await wrapper.trigger('keydown', { key: 'Escape' })
        expect(wrapper.classes()).not.toContain('fw-calendar-pending')
        expect(wrapper.emitted('cancel')).toBeUndefined()

        await wrapper.trigger('keydown', { key: 'Escape' })
        expect(wrapper.emitted('cancel')).toHaveLength(1)
    })

    it('picks a whole week in week mode, giving the Monday', async () => {
        const wrapper = mount(FwCalendar, { props: { ...base, mode: 'week', modelValue: new Date(2024, 8, 11) } })
        const weeks = wrapper.findAll('.fw-calendar-week')
        const selected = weeks.find(w => w.classes().includes('fw-calendar-selected'))!

        expect(wrapper.find('[role="listbox"]').exists()).toBe(true)
        expect(selected.attributes('aria-label')).toBe('Week 37, 9 september – 15 september 2024')
        expect(selected.find('.fw-calendar-week-number').text()).toBe('37')

        await weeks[3].trigger('click')

        expect(wrapper.emitted('commit')?.[0]).toEqual([new Date(2024, 8, 16)])
    })

    it('picks a month in month mode, giving the 1st', async () => {
        const wrapper = mount(FwCalendar, { props: { ...base, mode: 'month', modelValue: new Date(2024, 8, 1) } })
        const months = wrapper.findAll('.fw-calendar-month')

        expect(wrapper.find('.fw-calendar-title').text()).toBe('2024')
        expect(months).toHaveLength(12)
        expect(months[8].attributes('aria-selected')).toBe('true')
        expect(months[8].attributes('aria-current')).toBe('date')

        await months[2].trigger('click')

        expect(wrapper.emitted('commit')?.[0]).toEqual([new Date(2024, 2, 1)])
    })

    it('turns the page with the arrows', async () => {
        const wrapper = mount(FwCalendar, { props: { ...base, modelValue: new Date(2024, 8, 12) } })
        const [prev, next] = wrapper.findAll('.fw-calendar-step')

        expect(prev.attributes('aria-label')).toBe('Vorige maand')
        await next.trigger('click')
        expect(wrapper.find('.fw-calendar-title').text()).toBe('Oktober 2024')
        await prev.trigger('click')
        await prev.trigger('click')
        expect(wrapper.find('.fw-calendar-title').text()).toBe('Augustus 2024')
    })

    it('opens the 12 months from the title and goes back to the chosen month', async () => {
        const wrapper = mount(FwCalendar, { props: { ...base, monthsLabel: 'Kies een maand', modelValue: new Date(2024, 8, 12) } })
        const title = wrapper.find('.fw-calendar-title-button')

        expect(title.attributes('aria-label')).toBe('September 2024, Kies een maand')
        await title.trigger('click')
        expect(title.attributes('aria-expanded')).toBe('true')

        await wrapper.findAll('.fw-calendar-month')[0].trigger('click')

        expect(wrapper.find('.fw-calendar-title').text()).toBe('Januari 2024')
        expect(wrapper.emitted('commit')).toBeUndefined()
    })

    it('moves with the arrow keys and turns the page at the edge', async () => {
        const wrapper = mount(FwCalendar, { props: { ...base, modelValue: new Date(2024, 8, 30) }, attachTo: document.body })

        await wrapper.trigger('keydown', { key: 'ArrowRight' })
        expect(wrapper.find('.fw-calendar-title').text()).toBe('Oktober 2024')
        expect(wrapper.find('.fw-calendar-day[tabindex="0"]').attributes('aria-label')).toBe('dinsdag 1 oktober 2024')

        await wrapper.trigger('keydown', { key: 'Home' })
        expect(wrapper.find('.fw-calendar-day[tabindex="0"]').attributes('aria-label')).toBe('maandag 30 september 2024')

        await wrapper.trigger('keydown', { key: 'PageDown', shiftKey: true })
        expect(wrapper.find('.fw-calendar-title').text()).toBe('September 2025')
        wrapper.unmount()
    })

    it('does not choose disabled days but keeps them focusable', async () => {
        const wrapper = mount(FwCalendar, { props: { ...base, min: new Date(2024, 8, 5), isDateDisabled: (d: Date) => d.getDay() === 0 } })

        expect(day(wrapper, 4).attributes('aria-disabled')).toBe('true')
        expect(day(wrapper, 8).attributes('aria-disabled')).toBe('true')
        await day(wrapper, 4).trigger('click')
        await day(wrapper, 8).trigger('click')

        expect(wrapper.emitted('commit')).toBeUndefined()
        expect(day(wrapper, 4).attributes('disabled')).toBeUndefined()
    })

    it('shows week numbers on request', () => {
        const wrapper = mount(FwCalendar, { props: { ...base, showWeekNumbers: true, weekColumnLabel: 'wk' } })

        expect(wrapper.findAll('[role="rowheader"]').map(r => r.text())).toEqual(['35', '36', '37', '38', '39', '40'])
        expect(wrapper.find('[role="columnheader"]').text()).toBe('wk')
    })

    it('renders the footer slot', () => {
        const wrapper = mount(FwCalendar, { props: base, slots: { footer: '<button>Klaar</button>' } })

        expect(wrapper.find('.fw-calendar-footer').text()).toBe('Klaar')
    })

    it('shows a skeleton with nothing to click while loading', () => {
        const wrapper = mount(FwCalendar, { props: { ...base, skeleton: true } })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.findAll('.fw-skeleton').length).toBe(45)
        expect(wrapper.find('button, [tabindex]').exists()).toBe(false)
    })
})
