import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwBadge from '../FwBadge.vue'

describe('FwBadge', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders the label in a span', () => {
        const wrapper = mount(FwBadge, { props: { label: 'Aangenomen' } })

        expect(wrapper.element.tagName).toBe('SPAN')
        expect(wrapper.text()).toBe('Aangenomen')
    })

    it('is neutral and md by default', () => {
        const wrapper = mount(FwBadge, { props: { label: 'Voorgesteld' } })

        expect(wrapper.classes()).toContain('fw-badge-neutral')
        expect(wrapper.classes()).not.toContain('fw-badge-sm')
    })

    it.each(['info', 'progress', 'success', 'warning', 'danger', 'accent', 'plain'] as const)('applies the %s tone', (tone) => {
        const wrapper = mount(FwBadge, { props: { label: 'Status', tone } })

        expect(wrapper.classes()).toContain(`fw-badge-${tone}`)
    })

    it('applies the sm size', () => {
        const wrapper = mount(FwBadge, { props: { label: 'Ketenreeks', size: 'sm' } })

        expect(wrapper.classes()).toContain('fw-badge-sm')
    })

    it('shows a decorative icon before the label', () => {
        const wrapper = mount(FwBadge, { props: { label: 'Afgewezen', icon: 'x-circle' } })
        const icon = wrapper.find('.fw-badge-icon')

        expect(icon.exists()).toBe(true)
        expect(icon.classes()).toContain('ph-x-circle')
        expect(icon.attributes('aria-hidden')).toBe('true')
        expect(wrapper.element.firstElementChild).toBe(icon.element)
    })

    it('makes the icon 12px in the sm size', () => {
        const wrapper = mount(FwBadge, { props: { label: 'Afgewezen', icon: 'x-circle', size: 'sm' } })

        expect(wrapper.find('.fw-badge-icon').attributes('style')).toContain('font-size: 12px')
    })

    it('forwards attributes to the root', () => {
        const wrapper = mount(FwBadge, { props: { label: 'Nieuw' }, attrs: { id: 'new', title: 'Nieuw in Felix Connect' } })

        expect(wrapper.attributes('id')).toBe('new')
        expect(wrapper.attributes('title')).toBe('Nieuw in Felix Connect')
    })

    it('shows a skeleton instead of the label while loading', () => {
        const wrapper = mount(FwBadge, { props: { skeleton: true, icon: 'x-circle' } })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.classes()).toContain('fw-badge-skeleton')
        expect(wrapper.find('.fw-skeleton').exists()).toBe(true)
        expect(wrapper.find('.fw-badge-label').exists()).toBe(false)
        expect(wrapper.find('.fw-badge-icon').exists()).toBe(false)
        expect(wrapper.find('button, a, input, [tabindex]').exists()).toBe(false)
    })

    it('has no aria-busy when not loading', () => {
        const wrapper = mount(FwBadge, { props: { label: 'Nieuw' } })

        expect(wrapper.attributes('aria-busy')).toBeUndefined()
    })

    it('warns in development when the label is missing', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        mount(FwBadge)

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('[FwBadge] label is required'))
    })

    it('does not warn about the label while loading', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        mount(FwBadge, { props: { skeleton: true } })

        expect(warn).not.toHaveBeenCalled()
    })
})
