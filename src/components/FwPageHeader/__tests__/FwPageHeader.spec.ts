import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwPageHeader from '../FwPageHeader.vue'

import type { FwStatsBarStat } from '../../FwStatsBar/FwStatsBar.types'
import type { FwPageHeaderProps } from '../FwPageHeader.types'

const details: FwStatsBarStat[] = [
    { icon: 'signpost', label: 'Locatie', value: 'TEST' },
    { icon: 'clock', label: 'Datum', value: 'Vrijdag 30 oktober 2026' },
    { icon: 'users', label: 'Aanwezig', value: '12 aanwezig' },
]

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'

const wrappers: ReturnType<typeof mount>[] = []

function render(props: FwPageHeaderProps, options: { attrs?: Record<string, string>, slots?: Record<string, string> } = {}) {
    const wrapper = mount(FwPageHeader, { props, ...options, attachTo: document.body })
    wrappers.push(wrapper)
    return wrapper
}

describe('FwPageHeader', () => {
    afterEach(() => {
        wrappers.splice(0).forEach(wrapper => wrapper.unmount())
        vi.restoreAllMocks()
    })

    it('renders a header with the title as an h1', () => {
        const wrapper = render({ title: 'In/Uitschrijflijst' })

        expect(wrapper.element.tagName).toBe('HEADER')
        const heading = wrapper.find('h1')
        expect(heading.exists()).toBe(true)
        expect(heading.text()).toBe('In/Uitschrijflijst')
        expect(heading.classes()).toContain('fw-page-header-title')
        expect(wrapper.findAll('h1, h2, h3, h4, h5, h6')).toHaveLength(1)
    })

    it.each([2, 3] as const)('renders the title as an h%i with headingLevel', (level) => {
        const wrapper = render({ title: 'Inschrijvingen', headingLevel: level })

        expect(wrapper.find('h1').exists()).toBe(false)
        expect(wrapper.find(`h${level}`).text()).toBe('Inschrijvingen')
        expect(wrapper.find(`h${level}`).classes()).toContain('fw-page-header-title')
    })

    it('renders the description prop', () => {
        const wrapper = render({ title: 'Titel', description: 'Wat deze pagina doet.' })

        const description = wrapper.find('p.fw-page-header-description')
        expect(description.exists()).toBe(true)
        expect(description.text()).toBe('Wat deze pagina doet.')
    })

    it('renders the description slot in place of the prop', () => {
        const wrapper = render(
            { title: 'Titel', description: 'Uit de prop' },
            { slots: { description: 'Lees <a href="/uitleg">hoe het werkt</a>.' } },
        )

        const description = wrapper.find('.fw-page-header-description')
        expect(description.text()).toBe('Lees hoe het werkt.')
        expect(description.find('a').attributes('href')).toBe('/uitleg')
        expect(wrapper.text()).not.toContain('Uit de prop')
    })

    it('renders no description element without the prop or slot', () => {
        const wrapper = render({ title: 'Titel' })

        expect(wrapper.find('.fw-page-header-description').exists()).toBe(false)
        expect(wrapper.find('p').exists()).toBe(false)
    })

    it('renders the details as FwStatsBar list items', () => {
        const wrapper = render({ title: 'Titel', details })

        expect(wrapper.find('.fw-stats-bar').exists()).toBe(true)
        const items = wrapper.findAll('.fw-stats-bar li')
        expect(items).toHaveLength(3)
        expect(items[0].find('.ph-signpost').exists()).toBe(true)
        expect(items[0].find('[role="img"]').attributes('aria-label')).toBe('Locatie')
        expect(items[1].text()).toContain('Vrijdag 30 oktober 2026')
        expect(items[2].text()).toContain('12 aanwezig')
    })

    it('renders no FwStatsBar without details', () => {
        const wrapper = render({ title: 'Titel', details: [] })

        expect(wrapper.find('.fw-stats-bar').exists()).toBe(false)
        expect(wrapper.find('ul').exists()).toBe(false)
    })

    it('forwards attributes to the header', () => {
        const wrapper = render({ title: 'Titel' }, { attrs: { class: 'extra', 'data-test': 'page-header', id: 'kop' } })

        expect(wrapper.element.tagName).toBe('HEADER')
        expect(wrapper.classes()).toEqual(expect.arrayContaining(['fw-page-header', 'extra']))
        expect(wrapper.attributes('data-test')).toBe('page-header')
        expect(wrapper.attributes('id')).toBe('kop')
    })

    it('has no aria-busy when not loading', () => {
        const wrapper = render({ title: 'Titel' })

        expect(wrapper.attributes('aria-busy')).toBeUndefined()
    })

    it('shows skeleton shapes instead of the content while loading, with nothing to focus', () => {
        const wrapper = render({ title: 'In/Uitschrijflijst', description: 'Uitleg', details, skeleton: true })

        expect(wrapper.element.tagName).toBe('HEADER')
        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.find('h1, h2, h3, h4, h5, h6').exists()).toBe(false)
        expect(wrapper.find('.fw-page-header-description').exists()).toBe(false)
        expect(wrapper.text()).toBe('')

        const title = wrapper.find('.fw-page-header-title-skeleton')
        expect(title.classes()).toContain('fw-skeleton-text')
        expect(title.attributes('style')).toContain('18ch')

        const description = wrapper.find('.fw-page-header-description-skeleton')
        expect(description.findAll('.fw-skeleton-line')).toHaveLength(2)

        const statsBar = wrapper.find('.fw-stats-bar')
        expect(statsBar.attributes('aria-busy')).toBe('true')
        expect(statsBar.findAll('.fw-stats-bar-stat')).toHaveLength(3)
        expect(wrapper.find('ul').exists()).toBe(false)

        expect(wrapper.findAll(FOCUSABLE)).toHaveLength(0)
    })

    it('shows a 12rem title line and no description line in the skeleton without a title or description', () => {
        const wrapper = render({ skeleton: true })

        expect(wrapper.find('.fw-page-header-title-skeleton').attributes('style')).toContain('12rem')
        expect(wrapper.find('.fw-page-header-description-skeleton').exists()).toBe(false)
        expect(wrapper.findAll('.fw-stats-bar-stat')).toHaveLength(3)
    })

    it('shows the description lines in the skeleton when a description slot is passed', () => {
        const wrapper = render({ skeleton: true }, { slots: { description: 'Met <a href="/x">link</a>' } })

        expect(wrapper.find('.fw-page-header-description-skeleton').exists()).toBe(true)
        expect(wrapper.find('a').exists()).toBe(false)
    })

    it('warns in development without a title, but not while loading', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        render({ skeleton: true })
        expect(warn).not.toHaveBeenCalled()

        render({})
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('needs a title'))
    })
})
