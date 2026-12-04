import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import FwDivider from '../FwDivider.vue'

describe('FwDivider', () => {
    it('is a horizontal hr announced as a separator by default', () => {
        const wrapper = mount(FwDivider)

        expect(wrapper.element.tagName).toBe('HR')
        expect(wrapper.classes()).toEqual(expect.arrayContaining(['fw-divider', 'fw-divider-horizontal', 'fw-divider-tone-default', 'fw-divider-spacing-none']))
        expect(wrapper.attributes('role')).toBeUndefined()
        expect(wrapper.attributes('aria-hidden')).toBeUndefined()
    })

    it('is a vertical separator when vertical', () => {
        const wrapper = mount(FwDivider, { props: { orientation: 'vertical' } })

        expect(wrapper.element.tagName).toBe('SPAN')
        expect(wrapper.classes()).toContain('fw-divider-vertical')
        expect(wrapper.attributes('role')).toBe('separator')
        expect(wrapper.attributes('aria-orientation')).toBe('vertical')
        expect(wrapper.attributes('style')).toBeUndefined()
    })

    it('hides a decorative line from assistive technology', () => {
        const horizontal = mount(FwDivider, { props: { decorative: true } })

        expect(horizontal.attributes('role')).toBe('presentation')
        expect(horizontal.attributes('aria-hidden')).toBe('true')

        const vertical = mount(FwDivider, { props: { decorative: true, orientation: 'vertical' } })

        expect(vertical.attributes('role')).toBe('presentation')
        expect(vertical.attributes('aria-hidden')).toBe('true')
        expect(vertical.attributes('aria-orientation')).toBeUndefined()
    })

    it('sets the tone and spacing classes', async () => {
        const wrapper = mount(FwDivider, { props: { tone: 'strong', spacing: 'lg' } })

        expect(wrapper.classes()).toContain('fw-divider-tone-strong')
        expect(wrapper.classes()).toContain('fw-divider-spacing-lg')

        await wrapper.setProps({ tone: 'subtle', spacing: 'sm' })

        expect(wrapper.classes()).toContain('fw-divider-tone-subtle')
        expect(wrapper.classes()).toContain('fw-divider-spacing-sm')
    })

    it('gives a vertical line a fixed length in px', () => {
        const wrapper = mount(FwDivider, { props: { orientation: 'vertical', length: 20 } })

        expect(wrapper.classes()).toContain('fw-divider-fixed')
        expect(wrapper.attributes('style')).toContain('--fw-divider-length: 20px')
    })

    it('ignores length on a horizontal line', () => {
        const wrapper = mount(FwDivider, { props: { length: 20 } })

        expect(wrapper.classes()).not.toContain('fw-divider-fixed')
        expect(wrapper.attributes('style')).toBeUndefined()
    })
})
