import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwEmptyState from '../FwEmptyState.vue'

import type { FwEmptyStateHeadingLevel } from '../FwEmptyState.types'

const title = 'Nog geen aanwezige medewerkers'

describe('FwEmptyState', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('shows the title in a <p> on a card by default', () => {
        const wrapper = mount(FwEmptyState, { props: { title } })

        expect(wrapper.element.tagName).toBe('DIV')
        expect(wrapper.classes()).toEqual(expect.arrayContaining(['fw-empty-state', 'fw-empty-state-surface-card']))

        const titleEl = wrapper.find('.fw-empty-state-title')

        expect(titleEl.element.tagName).toBe('P')
        expect(titleEl.text()).toBe(title)
        expect(wrapper.find('h2, h3, h4, h5, h6').exists()).toBe(false)
    })

    it.each([2, 3, 4, 5, 6] as const)('makes the title an h%i with headingLevel', (level) => {
        const wrapper = mount(FwEmptyState, { props: { title, headingLevel: level } })

        const heading = wrapper.find(`h${level}`)

        expect(heading.exists()).toBe(true)
        expect(heading.classes()).toContain('fw-empty-state-title')
        expect(heading.text()).toBe(title)
    })

    it('warns and falls back to a <p> for an invalid headingLevel', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        const wrapper = mount(FwEmptyState, { props: { title, headingLevel: 1 as FwEmptyStateHeadingLevel } })

        expect(wrapper.find('.fw-empty-state-title').element.tagName).toBe('P')
        expect(wrapper.find('h1').exists()).toBe(false)
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('[FwEmptyState] headingLevel'))
    })

    it('does not warn with a valid or no headingLevel', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        mount(FwEmptyState, { props: { title } })
        mount(FwEmptyState, { props: { title, headingLevel: 4 } })

        expect(warn).not.toHaveBeenCalled()
    })

    it('shows the description prop', () => {
        const wrapper = mount(FwEmptyState, { props: { title, description: 'Een zin.' } })

        const description = wrapper.find('.fw-empty-state-description')

        expect(description.element.tagName).toBe('P')
        expect(description.text()).toBe('Een zin.')
    })

    it('lets the description slot replace the prop', () => {
        const wrapper = mount(FwEmptyState, {
            props: { title, description: 'Prop' },
            slots: { description: 'Zie de <a href="/inschrijflijst">inschrijflijst</a>.' },
        })

        const description = wrapper.find('.fw-empty-state-description')

        expect(description.text()).toBe('Zie de inschrijflijst.')
        expect(description.find('a').attributes('href')).toBe('/inschrijflijst')
        expect(description.text()).not.toContain('Prop')
    })

    it('renders no description wrapper without a prop or slot', () => {
        const wrapper = mount(FwEmptyState, { props: { title } })

        expect(wrapper.find('.fw-empty-state-description').exists()).toBe(false)
    })

    it('shows a decorative md icon above the title', () => {
        const wrapper = mount(FwEmptyState, { props: { title, icon: 'magnifying-glass' } })

        const icon = wrapper.find('.fw-empty-state-icon')

        expect(icon.exists()).toBe(true)
        expect(icon.classes()).toContain('ph-magnifying-glass')
        expect(icon.attributes('aria-hidden')).toBe('true')
        expect(icon.attributes('role')).toBeUndefined()
        expect(icon.attributes('style')).toContain('24px')
        expect(wrapper.element.firstElementChild).toBe(icon.element)
    })

    it('renders no icon without the prop', () => {
        const wrapper = mount(FwEmptyState, { props: { title } })

        expect(wrapper.find('.fw-empty-state-icon').exists()).toBe(false)
        expect(wrapper.find('i').exists()).toBe(false)
    })

    it('sets the surface class', async () => {
        const wrapper = mount(FwEmptyState, { props: { title, surface: 'none' } })

        expect(wrapper.classes()).toContain('fw-empty-state-surface-none')
        expect(wrapper.classes()).not.toContain('fw-empty-state-surface-card')

        await wrapper.setProps({ surface: 'card' })

        expect(wrapper.classes()).toContain('fw-empty-state-surface-card')
        expect(wrapper.classes()).not.toContain('fw-empty-state-surface-none')
    })

    it('renders the actions slot in its own wrapper, and no wrapper without it', () => {
        const withActions = mount(FwEmptyState, {
            props: { title },
            slots: { actions: '<button type="button">Filters wissen</button>' },
        })

        const actions = withActions.find('.fw-empty-state-actions')

        expect(actions.exists()).toBe(true)
        expect(actions.find('button').text()).toBe('Filters wissen')

        const without = mount(FwEmptyState, { props: { title } })

        expect(without.find('.fw-empty-state-actions').exists()).toBe(false)
    })

    it('has no live region of its own', () => {
        const wrapper = mount(FwEmptyState, { props: { title, description: 'Een zin.' } })

        expect(wrapper.find('[aria-live], [role="status"], [role="alert"]').exists()).toBe(false)
        expect(wrapper.attributes('aria-live')).toBeUndefined()
        expect(wrapper.attributes('role')).toBeUndefined()
    })

    it('forwards other attributes to the root', () => {
        const wrapper = mount(FwEmptyState, {
            props: { title },
            attrs: { id: 'empty-hours', class: 'my-4', 'data-testid': 'empty' },
        })

        expect(wrapper.attributes('id')).toBe('empty-hours')
        expect(wrapper.attributes('data-testid')).toBe('empty')
        expect(wrapper.classes()).toEqual(expect.arrayContaining(['fw-empty-state', 'my-4']))
    })
})
