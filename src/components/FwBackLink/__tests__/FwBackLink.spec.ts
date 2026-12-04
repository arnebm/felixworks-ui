import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwBackLink from '../FwBackLink.vue'

describe('FwBackLink', () => {
    it('is a clear FwButton with a bold arrow and the label', () => {
        const wrapper = mount(FwBackLink, { props: { label: 'Terug naar planning' } })

        expect(wrapper.classes()).toEqual(expect.arrayContaining(['fw-button', 'fw-button-clear', 'fw-back-link']))
        expect(wrapper.find('.ph-bold.ph-arrow-left').attributes('aria-hidden')).toBe('true')
        expect(wrapper.text()).toBe('Terug naar planning')
    })

    it('is a button that emits click without to or href', async () => {
        const wrapper = mount(FwBackLink, { props: { label: 'Terug' } })

        expect(wrapper.element.tagName).toBe('BUTTON')
        expect(wrapper.attributes('type')).toBe('button')

        await wrapper.trigger('click')

        expect(wrapper.emitted('click')).toHaveLength(1)
    })

    it('is a link with href', () => {
        const wrapper = mount(FwBackLink, { props: { label: 'Terug', href: '/planning' } })

        expect(wrapper.element.tagName).toBe('A')
        expect(wrapper.attributes('href')).toBe('/planning')
    })

    it('navigates through the router with to', async () => {
        const push = vi.fn(() => Promise.resolve())
        const $router = { push, resolve: (to: unknown) => ({ href: `/app${String(to)}` }) }
        const wrapper = mount(FwBackLink, {
            props: { label: 'Terug', to: '/planning' },
            global: { config: { globalProperties: { $router } } },
        })

        expect(wrapper.attributes('href')).toBe('/app/planning')

        await wrapper.trigger('click', { button: 0 })

        expect(push).toHaveBeenCalledWith('/planning')
    })

    it('shows a skeleton with nothing to click while loading', () => {
        const wrapper = mount(FwBackLink, { props: { skeleton: true, label: 'Terug' } })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.findAll('.fw-skeleton').length).toBe(2)
        expect(wrapper.find('input, button, a').exists()).toBe(false)
        expect(wrapper.text()).toBe('')
    })
})
