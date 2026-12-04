import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import FwAvatar from '../FwAvatar.vue'

describe('FwAvatar', () => {
    it.each([
        ['Jan de Vries', 'JV'],
        ['Hotel Okura', 'HO'],
        ['Sanne', 'S'],
        ['  émile  zola ', 'ÉZ'],
        ['(Test) 123 B.V.', 'TB'],
        ['', ''],
    ])('shows the initials of "%s" as "%s"', (name, initials) => {
        const wrapper = mount(FwAvatar, { props: { name } })

        expect(wrapper.find('.fw-avatar-initials').exists()).toBe(Boolean(initials))
        if (initials) expect(wrapper.find('.fw-avatar-initials').text()).toBe(initials)
    })

    it('lets initials override the name, at most two characters', () => {
        const wrapper = mount(FwAvatar, { props: { name: 'Jan de Vries', initials: 'ABC' } })

        expect(wrapper.find('.fw-avatar-initials').text()).toBe('AB')
    })

    it('shows the photo once it has loaded, over the initials', async () => {
        const wrapper = mount(FwAvatar, { props: { name: 'Jan', src: '/jan.jpg' } })
        const img = wrapper.find('img')

        expect(img.attributes('src')).toBe('/jan.jpg')
        expect(img.attributes('alt')).toBe('')
        expect(wrapper.classes()).not.toContain('fw-avatar-loaded')

        await img.trigger('load')

        expect(wrapper.classes()).toContain('fw-avatar-loaded')
    })

    it('falls back to the initials when the photo fails, and retries a new src', async () => {
        const wrapper = mount(FwAvatar, { props: { name: 'Jan', src: '/broken.jpg' } })

        await wrapper.find('img').trigger('error')

        expect(wrapper.find('img').exists()).toBe(false)
        expect(wrapper.find('.fw-avatar-initials').text()).toBe('J')

        await wrapper.setProps({ src: '/jan.jpg' })

        expect(wrapper.find('img').attributes('src')).toBe('/jan.jpg')
    })

    it('is decorative without a label', () => {
        const wrapper = mount(FwAvatar, { props: { name: 'Jan' } })

        expect(wrapper.attributes('aria-hidden')).toBe('true')
        expect(wrapper.attributes('role')).toBeUndefined()
    })

    it('is an image named by its label', () => {
        const wrapper = mount(FwAvatar, { props: { name: 'Jan', label: 'Jan de Vries' } })

        expect(wrapper.attributes('role')).toBe('img')
        expect(wrapper.attributes('aria-label')).toBe('Jan de Vries')
        expect(wrapper.attributes('aria-hidden')).toBeUndefined()
    })

    it('sets the size class, md by default', async () => {
        const wrapper = mount(FwAvatar, { props: { name: 'Jan' } })

        expect(wrapper.classes()).toContain('fw-avatar-md')

        await wrapper.setProps({ size: 'xl' })

        expect(wrapper.classes()).toContain('fw-avatar-xl')
    })

    it('shows a skeleton instead of the photo and initials while loading', () => {
        const wrapper = mount(FwAvatar, { props: { name: 'Jan de Vries', src: 'a.jpg', skeleton: true } })

        expect(wrapper.find('.fw-skeleton').exists()).toBe(true)
        expect(wrapper.find('img').exists()).toBe(false)
        expect(wrapper.text()).toBe('')
        expect(wrapper.attributes('aria-busy')).toBe('true')
    })
})
