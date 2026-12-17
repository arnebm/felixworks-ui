import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwEventCalendar from '../FwEventCalendar.vue'

const base = {
    nextLabel: 'Volgende maand',
    prevLabel: 'Vorige maand',
    today: new Date(2026, 9, 28),
}

function make(props: Record<string, unknown> = {}) {
    return mount(FwEventCalendar, { attachTo: document.body, props: { ...base, modelValue: new Date(2026, 9, 30), ...props } })
}

const day = (wrapper: ReturnType<typeof make>, label: string) => wrapper.find(`button[aria-label^="${label}"]`)

afterEach(() => {
    document.body.innerHTML = ''
    vi.restoreAllMocks()
})

describe('FwEventCalendar', () => {
    it('shows the month of the selected day, Monday first, with the days around it', () => {
        const wrapper = make()
        expect(wrapper.find('.fw-event-calendar-title').text()).toBe('Oktober 2026')
        const days = wrapper.findAll('.fw-event-calendar-day')
        expect(days).toHaveLength(35)
        expect(days[0].attributes('aria-label')).toBe('maandag 28 september 2026')
        expect(days[0].classes()).toContain('fw-event-calendar-outside')
        expect(wrapper.findAll('[role="columnheader"]').map(h => h.text())).toEqual(['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'])
    })

    it('marks days with events with a dot and adds eventLabel to their name, any time of day counting', () => {
        const wrapper = make({ eventDates: [new Date(2026, 9, 14, 9, 30)], eventLabel: 'evenementen' })
        const marked = day(wrapper, 'woensdag 14 oktober 2026')
        expect(marked.classes()).toContain('fw-event-calendar-has-events')
        expect(marked.attributes('aria-label')).toBe('woensdag 14 oktober 2026, evenementen')
        expect(marked.find('.fw-event-calendar-dot').attributes('aria-hidden')).toBe('true')
        expect(day(wrapper, 'donderdag 15 oktober 2026').find('.fw-event-calendar-dot').exists()).toBe(false)
    })

    it('warns in development when eventDates come without eventLabel', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        make({ eventDates: [new Date(2026, 9, 14)] })
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('eventLabel'))
    })

    it('marks the selected day and today', () => {
        const wrapper = make()
        const selected = day(wrapper, 'vrijdag 30 oktober 2026')
        expect(selected.classes()).toContain('fw-event-calendar-selected')
        expect(selected.element.parentElement?.getAttribute('aria-selected')).toBe('true')
        const today = day(wrapper, 'woensdag 28 oktober 2026')
        expect(today.attributes('aria-current')).toBe('date')
        expect(today.classes()).toContain('fw-event-calendar-today')
    })

    it('updates v-model when a day with events is clicked', async () => {
        const wrapper = make({ eventDates: [new Date(2026, 9, 22)], eventLabel: 'evenementen' })
        await day(wrapper, 'donderdag 22 oktober 2026').trigger('click')
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([new Date(2026, 9, 22)])
    })

    it('does not pick days without events or days outside the month', async () => {
        const wrapper = make({ eventDates: [new Date(2026, 10, 1)], eventLabel: 'evenementen' })
        const empty = day(wrapper, 'vrijdag 23 oktober 2026')
        const outside = day(wrapper, 'zondag 1 november 2026')
        expect(empty.attributes('aria-disabled')).toBe('true')
        expect(outside.attributes('aria-disabled')).toBe('true')
        expect(outside.find('.fw-event-calendar-dot').exists()).toBe(true)
        await empty.trigger('click')
        await outside.trigger('click')
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
        expect(wrapper.find('.fw-event-calendar-title').text()).toBe('Oktober 2026')
    })

    it('emits month-change on mount and when the arrows turn the page', async () => {
        const wrapper = make()
        expect(wrapper.emitted('month-change')?.[0]).toEqual([new Date(2026, 9, 1)])
        await wrapper.find('button[aria-label="Volgende maand"]').trigger('click')
        expect(wrapper.emitted('month-change')?.[1]).toEqual([new Date(2026, 10, 1)])
        await wrapper.find('button[aria-label="Vorige maand"]').trigger('click')
        await wrapper.find('button[aria-label="Vorige maand"]').trigger('click')
        expect(wrapper.find('.fw-event-calendar-title').text()).toBe('September 2026')
        expect(wrapper.emitted('month-change')).toHaveLength(4)
    })

    it('follows a new v-model in another month', async () => {
        const wrapper = make()
        await wrapper.setProps({ modelValue: new Date(2026, 11, 5) })
        expect(wrapper.find('.fw-event-calendar-title').text()).toBe('December 2026')
        expect(wrapper.emitted('month-change')?.slice(-1)[0]).toEqual([new Date(2026, 11, 1)])
    })

    it('has one Tab stop and moves with the arrow keys, past the edge of the month', async () => {
        const wrapper = make()
        const stops = () => wrapper.findAll('.fw-event-calendar-day[tabindex="0"]')
        expect(stops()).toHaveLength(1)
        expect(stops()[0].attributes('aria-label')).toBe('vrijdag 30 oktober 2026')
        await stops()[0].trigger('keydown', { key: 'ArrowDown' })
        expect(wrapper.find('.fw-event-calendar-title').text()).toBe('November 2026')
        expect(stops()[0].attributes('aria-label')).toBe('vrijdag 6 november 2026')
        expect(document.activeElement).toBe(stops()[0].element)
        await stops()[0].trigger('keydown', { key: 'Home' })
        expect(stops()[0].attributes('aria-label')).toBe('maandag 2 november 2026')
        await stops()[0].trigger('keydown', { key: 'PageUp' })
        expect(stops()[0].attributes('aria-label')).toBe('vrijdag 2 oktober 2026')
        expect(stops()[0].attributes('aria-disabled')).toBe('true')
    })

    it('names the arrows and the grid', () => {
        const wrapper = make()
        expect(wrapper.find('[role="grid"]').attributes('aria-label')).toBe('Oktober 2026')
        expect(wrapper.findAll('[role="row"]')).toHaveLength(6)
        expect(wrapper.find('button[aria-label="Vorige maand"]').exists()).toBe(true)
    })

    it('shows placeholders while loading, with nothing to click', () => {
        const wrapper = make({ skeleton: true })
        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.findAll('.fw-skeleton').length).toBe(45)
        expect(wrapper.find('button').exists()).toBe(false)
    })

    it('passes attributes to the root', () => {
        const wrapper = mount(FwEventCalendar, { props: base, attrs: { class: 'extra', id: 'cal' } })
        expect(wrapper.classes()).toContain('extra')
        expect(wrapper.attributes('id')).toBe('cal')
    })
})
