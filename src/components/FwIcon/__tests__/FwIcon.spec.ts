import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import FwIcon from '../FwIcon.vue'

describe('FwIcon', () => {
    it('renders the regular weight by default', () => {
        const wrapper = mount(FwIcon, { props: { name: 'check' } })

        expect(wrapper.classes()).toEqual(expect.arrayContaining(['fw-icon', 'ph', 'ph-check']))
    })

    it('uses the weight class for bold and fill', () => {
        const wrapper = mount(FwIcon, { props: { name: 'check', weight: 'bold' } })

        expect(wrapper.classes()).toContain('ph-bold')
        expect(wrapper.classes()).not.toContain('ph')
    })

    it('sizes from the icon tokens or pixels', async () => {
        const wrapper = mount(FwIcon, { props: { name: 'check', size: 'sm' } })
        expect(wrapper.attributes('style')).toContain('var(--size-icon-sm, 16px)')

        await wrapper.setProps({ size: 32 })
        expect(wrapper.attributes('style')).toContain('32px')
    })

    it('is decorative without a label', () => {
        const wrapper = mount(FwIcon, { props: { name: 'check' } })

        expect(wrapper.attributes('aria-hidden')).toBe('true')
        expect(wrapper.attributes('role')).toBeUndefined()
    })

    it('is an image with a label', () => {
        const wrapper = mount(FwIcon, { props: { name: 'info', label: 'More information' } })

        expect(wrapper.attributes('role')).toBe('img')
        expect(wrapper.attributes('aria-label')).toBe('More information')
        expect(wrapper.attributes('aria-hidden')).toBeUndefined()
    })
})
