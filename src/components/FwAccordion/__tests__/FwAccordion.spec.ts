import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwAccordion from '../FwAccordion.vue'

const panelOf = (wrapper: ReturnType<typeof mount>) => wrapper.find('.fw-accordion-panel')

describe('FwAccordion', () => {
    afterEach(() => {
        document.body.innerHTML = ''
    })

    it('puts the button in an h2 and wires it to the content', () => {
        const wrapper = mount(FwAccordion, { props: { label: 'Dinsdag 10 september' }, slots: { default: 'Inhoud' } })
        const button = wrapper.find('h2 > button')
        const panel = panelOf(wrapper)

        expect(button.attributes('type')).toBe('button')
        expect(button.text()).toBe('Dinsdag 10 september')
        expect(button.attributes('aria-expanded')).toBe('false')
        expect(button.attributes('aria-controls')).toBe(panel.attributes('id'))
        expect(panel.attributes('role')).toBe('region')
        expect(panel.attributes('aria-labelledby')).toBe(button.attributes('id'))
        expect(panel.text()).toBe('Inhoud')
    })

    it('starts open or closed from v-model', () => {
        const open = mount(FwAccordion, { props: { label: 'Dag', expanded: true } })
        const closed = mount(FwAccordion, { props: { label: 'Dag' } })

        expect(panelOf(open).classes()).toEqual(expect.arrayContaining(['collapse', 'show']))
        expect(open.classes()).toContain('fw-accordion-expanded')
        expect(panelOf(closed).classes()).not.toContain('show')
    })

    it('toggles on click and opens and closes the content', async () => {
        const wrapper = mount(FwAccordion, {
            props: { label: 'Dag', 'onUpdate:expanded': (value: boolean) => wrapper.setProps({ expanded: value }) },
            attachTo: document.body,
        })
        const button = wrapper.find('button')

        await button.trigger('click')
        expect(wrapper.emitted('update:expanded')?.[0]).toEqual([true])
        expect(button.attributes('aria-expanded')).toBe('true')
        await vi.waitFor(() => expect(panelOf(wrapper).classes()).toContain('show'))

        await button.trigger('click')
        expect(wrapper.emitted('update:expanded')?.[1]).toEqual([false])
        await vi.waitFor(() => expect(panelOf(wrapper).classes()).not.toContain('show'))
        wrapper.unmount()
    })

    it('follows the model when it changes from outside, also mid-animation', async () => {
        const wrapper = mount(FwAccordion, { props: { label: 'Dag' }, attachTo: document.body })

        await wrapper.setProps({ expanded: true })
        await wrapper.setProps({ expanded: false })
        await wrapper.setProps({ expanded: true })

        await vi.waitFor(() => {
            expect(panelOf(wrapper).classes()).toContain('show')
            expect(panelOf(wrapper).classes()).not.toContain('collapsing')
        })
        wrapper.unmount()
    })

    it('can be unmounted while it animates', async () => {
        const wrapper = mount(FwAccordion, { props: { label: 'Dag' }, attachTo: document.body })

        await wrapper.setProps({ expanded: true })
        expect(panelOf(wrapper).classes()).toContain('collapsing')
        wrapper.unmount()

        await new Promise(resolve => setTimeout(resolve, 20))
    })

    it('uses the heading level', () => {
        const wrapper = mount(FwAccordion, { props: { label: 'Briefing', headingLevel: 4 } })

        expect(wrapper.find('h4 > button').exists()).toBe(true)
    })

    it('takes the label slot', () => {
        const wrapper = mount(FwAccordion, { slots: { label: 'Dinsdag <span>· 12 diensten</span>' } })

        expect(wrapper.find('button').text()).toBe('Dinsdag · 12 diensten')
    })

    it('shows a skeleton heading with nothing to click, and still the content', () => {
        const wrapper = mount(FwAccordion, { props: { label: 'Dag', skeleton: true, expanded: true }, slots: { default: 'Inhoud' } })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.find('h2').findAll('.fw-skeleton')).toHaveLength(2)
        expect(wrapper.find('button').exists()).toBe(false)
        expect(wrapper.find('h2').text()).toBe('')
        expect(panelOf(wrapper).text()).toBe('Inhoud')
    })

    it('draws the small size with a small caret and skeleton', () => {
        const wrapper = mount(FwAccordion, { props: { label: 'Te verwerken', size: 'sm' } })
        const skeleton = mount(FwAccordion, { props: { label: 'Te verwerken', size: 'sm', skeleton: true } })

        expect(wrapper.classes()).toContain('fw-accordion-sm')
        expect(wrapper.find('.fw-accordion-caret').attributes('style')).toContain('--size-icon-sm')
        expect(skeleton.findAll('.fw-skeleton')).toHaveLength(2)
    })

    it('puts the after and actions slots in the heading row, outside the button', async () => {
        const wrapper = mount(FwAccordion, {
            props: { label: 'Te verwerken', size: 'sm' },
            slots: { after: '<button class="help">?</button>', actions: '<button class="send">Opsturen</button>' },
        })
        const header = wrapper.find('.fw-accordion-header')

        expect(header.find('.fw-accordion-after .help').exists()).toBe(true)
        expect(header.find('.fw-accordion-actions .send').exists()).toBe(true)
        expect(wrapper.find('h2').find('.help').exists()).toBe(false)
        expect(wrapper.find('.fw-accordion-button').text()).toBe('Te verwerken')

        await wrapper.find('.send').trigger('click')
        expect(wrapper.emitted('update:expanded')).toBeUndefined()
    })

    it('leaves the after and actions slots out while loading', () => {
        const wrapper = mount(FwAccordion, {
            props: { label: 'Te verwerken', skeleton: true },
            slots: { after: '<button class="help">?</button>', actions: '<button class="send">Opsturen</button>' },
        })

        expect(wrapper.find('.fw-accordion-after').exists()).toBe(false)
        expect(wrapper.find('.fw-accordion-actions').exists()).toBe(false)
    })
})
