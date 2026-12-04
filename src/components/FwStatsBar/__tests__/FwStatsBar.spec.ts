import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import FwStatsBar from '../FwStatsBar.vue'

import type { FwStatsBarProps, FwStatsBarStat } from '../FwStatsBar.types'

const stats: FwStatsBarStat[] = [
    { icon: 'clock', value: '128:30', label: 'Totaal uren' },
    { icon: 'users', value: 7, label: 'Aantal medewerkers' },
]

const wrappers: ReturnType<typeof mount>[] = []

function render(props: FwStatsBarProps, attrs: Record<string, string> = {}) {
    const wrapper = mount(FwStatsBar, { props, attrs, attachTo: document.body })
    wrappers.push(wrapper)
    return wrapper
}

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'

describe('FwStatsBar', () => {
    afterEach(() => {
        wrappers.splice(0).forEach(wrapper => wrapper.unmount())
    })

    it('renders each stat as a list item with its icon and value', () => {
        const wrapper = render({ stats })
        const list = wrapper.find('ul')
        const items = wrapper.findAll('li')

        expect(list.attributes('role')).toBe('list')
        expect(items).toHaveLength(2)
        expect(items[0].find('.ph-clock').exists()).toBe(true)
        expect(items[0].find('.fw-stats-bar-value').text()).toBe('128:30')
        expect(items[1].find('.ph-users').exists()).toBe(true)
        expect(items[1].find('.fw-stats-bar-value').text()).toBe('7')
    })

    it('names each icon by its label, so a stat reads as label and value', () => {
        const wrapper = render({ stats })
        const icons = wrapper.findAll('li [role="img"]')

        expect(icons.map(icon => icon.attributes('aria-label'))).toEqual(['Totaal uren', 'Aantal medewerkers'])
        expect(icons.every(icon => icon.attributes('aria-hidden') === undefined)).toBe(true)
    })

    it('puts each label in a tooltip on its icon that the keyboard reaches', async () => {
        const wrapper = render({ stats })
        await nextTick()
        const triggers = wrapper.findAll('.fw-tooltip-trigger')
        const bubbles = Array.from(document.querySelectorAll<HTMLElement>('[role="tooltip"]'))

        expect(bubbles.map(bubble => bubble.textContent?.trim())).toEqual(['Totaal uren', 'Aantal medewerkers'])
        triggers.forEach((trigger, index) => {
            expect(trigger.attributes('tabindex')).toBe('0')
            expect(trigger.attributes('aria-describedby')).toBe(bubbles[index].id)
            expect(trigger.find('[role="img"]').exists()).toBe(true)
        })
        expect(wrapper.find('.fw-stats-bar-value').attributes('tabindex')).toBeUndefined()
    })

    it('opens the tooltip on focus', async () => {
        const wrapper = render({ stats })
        await nextTick()

        await wrapper.find('.fw-tooltip-trigger').trigger('focusin')
        const bubble = document.querySelector<HTMLElement>('[role="tooltip"]')!

        expect(bubble.style.display).not.toBe('none')
    })

    it('shows the title before the stats only when set', async () => {
        const wrapper = render({ stats })

        expect(wrapper.find('.fw-stats-bar-title').exists()).toBe(false)

        await wrapper.setProps({ title: 'Week totalen: € 76,50' })
        const title = wrapper.find('.fw-stats-bar-title')

        expect(title.text()).toBe('Week totalen: € 76,50')
        expect(wrapper.element.firstElementChild).toBe(title.element)
    })

    it('renders no list without stats', () => {
        const wrapper = render({ title: 'Week totalen' })

        expect(wrapper.find('ul').exists()).toBe(false)
        expect(wrapper.text()).toBe('Week totalen')
    })

    it('passes attributes to the root', () => {
        const wrapper = render({ stats }, { class: 'mb-3', 'data-test': 'stats' })

        expect(wrapper.classes()).toEqual(expect.arrayContaining(['fw-stats-bar', 'mb-3']))
        expect(wrapper.attributes('data-test')).toBe('stats')
    })

    describe('skeleton', () => {
        it('shows a line per stat and one for the title, busy and with nothing to focus', () => {
            const wrapper = render({ stats, title: 'Week totalen', skeleton: true })

            expect(wrapper.attributes('aria-busy')).toBe('true')
            expect(wrapper.findAll('.fw-stats-bar-stat .fw-skeleton-text')).toHaveLength(2)
            expect(wrapper.findAll('.fw-stats-bar-title-skeleton.fw-skeleton-text')).toHaveLength(1)
            expect(wrapper.text()).toBe('')
            expect(wrapper.find('ul').exists()).toBe(false)
            expect(wrapper.element.querySelector(FOCUSABLE)).toBeNull()
            expect(document.querySelector('[role="tooltip"]')).toBeNull()
        })

        it('shows three lines without stats and no title line without a title', () => {
            const wrapper = render({ skeleton: true })

            expect(wrapper.findAll('.fw-stats-bar-stat .fw-skeleton')).toHaveLength(3)
            expect(wrapper.find('.fw-stats-bar-title-skeleton').exists()).toBe(false)
        })

        it('sizes a stat line to its icon and value', () => {
            const wrapper = render({ stats, skeleton: true })
            const line = wrapper.find('.fw-stats-bar-stat .fw-skeleton')

            expect(line.attributes('style')).toContain('calc(var(--size-icon-md) + var(--space-2) + 6ch)')
        })

        it('is not busy when loaded', () => {
            expect(render({ stats }).attributes('aria-busy')).toBeUndefined()
        })
    })
})
