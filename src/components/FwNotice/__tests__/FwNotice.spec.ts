import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import FwNotice from '../FwNotice.vue'

describe('FwNotice', () => {
    it('is a note with an info icon, the title and the text', () => {
        const wrapper = mount(FwNotice, {
            props: { title: 'Deze uren zijn al gefactureerd' },
            slots: { default: 'Er komt een aparte correctiefactuur.' },
        })

        expect(wrapper.attributes('role')).toBe('note')
        expect(wrapper.classes()).toContain('fw-notice-info')
        expect(wrapper.find('.fw-notice-icon').classes()).toContain('ph-info')
        expect(wrapper.find('.fw-notice-icon').attributes('aria-hidden')).toBe('true')
        expect(wrapper.find('.fw-notice-title').text()).toBe('Deze uren zijn al gefactureerd')
        expect(wrapper.find('.fw-notice-text').text()).toBe('Er komt een aparte correctiefactuur.')
    })

    it.each([
        ['warning', 'ph-warning'],
        ['success', 'ph-check-circle'],
        ['danger', 'ph-warning-circle'],
    ] as const)('shows the %s icon', (variant, icon) => {
        const wrapper = mount(FwNotice, { props: { variant }, slots: { default: 'Tekst' } })

        expect(wrapper.classes()).toContain(`fw-notice-${variant}`)
        expect(wrapper.find('.fw-notice-icon').classes()).toContain(icon)
    })

    it('leaves the title out when there is none', () => {
        const wrapper = mount(FwNotice, { slots: { default: 'Alleen tekst' } })

        expect(wrapper.find('.fw-notice-title').exists()).toBe(false)
        expect(wrapper.text()).toBe('Alleen tekst')
    })

    it('takes the card surface', () => {
        const wrapper = mount(FwNotice, { props: { surface: 'card' }, slots: { default: 'Tekst' } })

        expect(wrapper.classes()).toContain('fw-notice-card')
    })

    it('keeps a link in the text and passes attributes to the root', () => {
        const wrapper = mount(FwNotice, {
            attrs: { class: 'extra', id: 'notice' },
            slots: { default: 'Lees <a href="/help">meer</a>' },
        })

        expect(wrapper.find('a').attributes('href')).toBe('/help')
        expect(wrapper.classes()).toContain('extra')
        expect(wrapper.attributes('id')).toBe('notice')
    })

    it('shows the action slot under the text, and nothing without it', () => {
        const wrapper = mount(FwNotice, {
            slots: { default: 'Uren afgekeurd', action: '<button type="button">Markeer als afgehandeld</button>' },
        })

        const action = wrapper.find('.fw-notice-action')
        expect(action.find('button').text()).toBe('Markeer als afgehandeld')
        expect(action.element.previousElementSibling?.classList).toContain('fw-notice-text')
        expect(mount(FwNotice, { slots: { default: 'Tekst' } }).find('.fw-notice-action').exists()).toBe(false)
    })
})
