import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwChip from '../FwChip.vue'
import FwSkeleton from '../../FwSkeleton/FwSkeleton.vue'

describe('FwChip', () => {
    it('renders a button with the label', () => {
        const wrapper = mount(FwChip, { props: { label: 'Inschrijflijst' } })

        expect(wrapper.element.tagName).toBe('BUTTON')
        expect(wrapper.attributes('type')).toBe('button')
        expect(wrapper.text()).toBe('Inschrijflijst')
    })

    it('renders a link with href', () => {
        const wrapper = mount(FwChip, { props: { label: 'Inschrijflijst', href: '/lijst' } })

        expect(wrapper.element.tagName).toBe('A')
        expect(wrapper.attributes('href')).toBe('/lijst')
        expect(wrapper.attributes('type')).toBeUndefined()
    })

    it('shows the icon as decoration, in the regular weight', () => {
        const wrapper = mount(FwChip, { props: { label: 'Inschrijflijst', icon: 'clipboard-text' } })
        const icon = wrapper.find('.fw-chip-icon')

        expect(icon.attributes('aria-hidden')).toBe('true')
        expect(icon.find('.ph-clipboard-text').exists()).toBe(true)
        expect(icon.find('.ph-fill').exists()).toBe(false)
        expect(wrapper.find('.fw-chip-dot').exists()).toBe(false)
    })

    it('fills the icon and adds the dot with attention', () => {
        const wrapper = mount(FwChip, { props: { label: 'Inschrijflijst', icon: 'clipboard-text', attention: true } })

        expect(wrapper.classes()).toContain('fw-chip-attention')
        expect(wrapper.find('.ph-fill').exists()).toBe(true)
        expect(wrapper.find('.fw-chip-dot').exists()).toBe(true)
    })

    it('shows the counter only when done and total are both set', () => {
        expect(mount(FwChip, { props: { label: 'Inschrijflijst', done: 5 } }).find('.fw-chip-count').exists()).toBe(false)

        const wrapper = mount(FwChip, { props: { label: 'Inschrijflijst', done: 5, total: 8 } })

        expect(wrapper.find('.fw-chip-count').text()).toBe('5 / 8')
        expect(wrapper.find('.fw-chip-count').attributes('aria-hidden')).toBeUndefined()
    })

    it('reads countLabel instead of the counter', () => {
        const wrapper = mount(FwChip, { props: { label: 'Inschrijflijst', done: 5, total: 8, countLabel: '5 van 8 ingeschreven' } })

        expect(wrapper.find('.fw-chip-count').attributes('aria-hidden')).toBe('true')
        expect(wrapper.find('.visually-hidden').text()).toBe(', 5 van 8 ingeschreven')
    })

    it('emits the native click and forwards attributes', async () => {
        const onClick = vi.fn()
        const wrapper = mount(FwChip, { props: { label: 'Inschrijflijst' }, attrs: { onClick, 'data-test': 'chip' } })

        await wrapper.trigger('click')

        expect(onClick).toHaveBeenCalledOnce()
        expect(wrapper.attributes('data-test')).toBe('chip')
    })

    it('shows a skeleton line with nothing to click', () => {
        const wrapper = mount(FwChip, { props: { skeleton: true, icon: 'clipboard-text', attention: true } })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.attributes('disabled')).toBeDefined()
        expect(wrapper.findComponent(FwSkeleton).props('shape')).toBe('rect')
        expect(wrapper.find('.fw-chip-label').exists()).toBe(false)
        expect(wrapper.find('.fw-chip-icon').exists()).toBe(false)
        expect(wrapper.classes()).not.toContain('fw-chip-attention')
    })

    it('drops the href of a link while loading', () => {
        const wrapper = mount(FwChip, { props: { skeleton: true, href: '/lijst' } })

        expect(wrapper.element.tagName).toBe('A')
        expect(wrapper.attributes('href')).toBeUndefined()
        expect(wrapper.attributes('disabled')).toBeUndefined()
    })

    it('warns in development without a label', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        mount(FwChip)

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('[FwChip] label is required'))
        warn.mockRestore()
    })
})
