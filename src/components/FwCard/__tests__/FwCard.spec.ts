import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwCard from '../FwCard.vue'

describe('FwCard', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders the body slot without a header when there is no title or actions', () => {
        const wrapper = mount(FwCard, { slots: { default: '<p>Content</p>' } })

        expect(wrapper.find('.fw-card-body').text()).toBe('Content')
        expect(wrapper.find('.fw-card-header').exists()).toBe(false)
    })

    it('renders the title as an h2 by default', () => {
        const wrapper = mount(FwCard, { props: { title: '013 Tilburg' } })

        const title = wrapper.find('.fw-card-title')
        expect(title.element.tagName).toBe('H2')
        expect(title.text()).toBe('013 Tilburg')
    })

    it('renders the title at the heading level given', () => {
        const wrapper = mount(FwCard, { props: { headingLevel: 4, title: 'Werkplek Bar' } })

        expect(wrapper.find('.fw-card-title').element.tagName).toBe('H4')
    })

    it('falls back to an h2 and warns for an invalid heading level', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
        const wrapper = mount(FwCard, { props: { headingLevel: 7 as never, title: 'Werkplek Bar' } })

        expect(wrapper.find('.fw-card-title').element.tagName).toBe('H2')
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('headingLevel must be 2 to 6'))
    })

    it('lets the title slot replace the title prop', () => {
        const wrapper = mount(FwCard, { props: { title: 'Prop' }, slots: { title: '<span class="custom">Slot</span>' } })

        expect(wrapper.find('.fw-card-title .custom').text()).toBe('Slot')
        expect(wrapper.find('.fw-card-title').text()).not.toContain('Prop')
    })

    it('renders the actions on the right of the header, also without a title', () => {
        const wrapper = mount(FwCard, { slots: { actions: '<button type="button">Bewerken</button>' } })

        expect(wrapper.find('.fw-card-header .fw-card-actions button').text()).toBe('Bewerken')
        expect(wrapper.find('.fw-card-title').exists()).toBe(false)
    })

    it('puts a divider between header and body when divided', () => {
        const wrapper = mount(FwCard, { props: { divided: true, title: 'Titel' }, slots: { default: 'Body' } })

        const children = wrapper.element.children
        expect(children[0].classList).toContain('fw-card-header')
        expect(children[1].classList).toContain('fw-divider')
        expect(children[2].classList).toContain('fw-card-body')
    })

    it('has no divider without divided, or without a header', () => {
        expect(mount(FwCard, { props: { title: 'Titel' }, slots: { default: 'Body' } }).find('.fw-divider').exists()).toBe(false)
        expect(mount(FwCard, { props: { divided: true }, slots: { default: 'Body' } }).find('.fw-divider').exists()).toBe(false)
    })

    it('applies the disabled look', () => {
        const wrapper = mount(FwCard, { props: { disabled: true } })

        expect(wrapper.classes()).toContain('fw-card-disabled')
    })

    it('forwards attributes to the root', () => {
        const wrapper = mount(FwCard, { attrs: { 'data-test': 'card', id: 'client-card' } })

        expect(wrapper.attributes('data-test')).toBe('card')
        expect(wrapper.attributes('id')).toBe('client-card')
    })

    describe('skeleton', () => {
        it('sets aria-busy and swaps the title for a heading-sm skeleton line', () => {
            const wrapper = mount(FwCard, { props: { skeleton: true, title: '013 Tilburg' } })

            expect(wrapper.attributes('aria-busy')).toBe('true')
            expect(wrapper.find('.fw-card-title').exists()).toBe(false)
            expect(wrapper.find('.fw-card-header .fw-skeleton').exists()).toBe(true)
            expect(wrapper.text()).not.toContain('013 Tilburg')
        })

        it('shows the title skeleton without a title, while the title loads', () => {
            const wrapper = mount(FwCard, { props: { skeleton: true } })

            expect(wrapper.find('.fw-card-header .fw-skeleton').exists()).toBe(true)
        })

        it('hides the actions, so there is nothing to click or focus in the header', () => {
            const wrapper = mount(FwCard, { props: { skeleton: true, title: 'Titel' }, slots: { actions: '<button type="button">Bewerken</button>' } })

            expect(wrapper.find('.fw-card-header button').exists()).toBe(false)
        })

        it('keeps the body, so its content can show its own skeleton', () => {
            const wrapper = mount(FwCard, { props: { skeleton: true }, slots: { default: '<p class="row">Row</p>' } })

            expect(wrapper.find('.fw-card-body .row').exists()).toBe(true)
        })

        it('has no aria-busy when not loading', () => {
            expect(mount(FwCard).attributes('aria-busy')).toBeUndefined()
        })
    })
})
