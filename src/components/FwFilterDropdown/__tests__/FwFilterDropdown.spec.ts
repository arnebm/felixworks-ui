import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import FwFilterDropdown from '../FwFilterDropdown.vue'

import type { FwFilterDropdownProps } from '../FwFilterDropdown.types'

const mounted: { unmount: () => void }[] = []

function make(props: FwFilterDropdownProps & { open?: boolean } = {}, slot = '<input class="inside" aria-label="Min">') {
    const wrapper = mount(FwFilterDropdown, {
        props: { label: 'Duur', activeLabel: 'Filter actief', ...props },
        slots: { default: slot },
        attachTo: document.body,
    })
    mounted.push(wrapper)
    return wrapper
}

afterEach(() => {
    mounted.splice(0).forEach(w => w.unmount())
    vi.restoreAllMocks()
})

describe('FwFilterDropdown', () => {
    it('renders a button with the label and a caret, closed', () => {
        const wrapper = make()
        const button = wrapper.get('button')

        expect(button.text()).toBe('Duur')
        expect(button.classes()).toContain('fw-button-secondary')
        expect(button.attributes('aria-haspopup')).toBe('dialog')
        expect(button.attributes('aria-expanded')).toBe('false')
        expect(wrapper.find('.ph-caret-down').exists()).toBe(true)
        expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    })

    it('opens a dialog named by the label on click, with the caret up and the focus inside', async () => {
        const wrapper = make()
        await wrapper.get('button').trigger('click')
        // FwPopover places the panel (Floating UI, async) before it moves the focus in.
        await flushPromises()

        const dialog = wrapper.get('[role="dialog"]')
        expect(dialog.attributes('aria-label')).toBe('Duur')
        expect(dialog.find('.inside').exists()).toBe(true)
        expect(wrapper.get('button').attributes('aria-expanded')).toBe('true')
        expect(wrapper.find('.ph-caret-up').exists()).toBe(true)
        expect(wrapper.emitted('update:open')).toEqual([[true]])
        expect(document.activeElement).toBe(dialog.get('.inside').element)
    })

    it('closes on Escape and gives the focus back to the button', async () => {
        const wrapper = make({ open: true })
        await nextTick()
        await wrapper.get('[role="dialog"]').trigger('keydown', { key: 'Escape' })

        expect(wrapper.emitted('update:open')).toEqual([[false]])
        expect(document.activeElement).toBe(wrapper.get('button').element)
    })

    it('passes close to the slot', async () => {
        const wrapper = mount(FwFilterDropdown, {
            props: { label: 'Duur', open: true },
            slots: { default: '<template #default="{ close }"><button class="done" @click="close">Klaar</button></template>' },
            attachTo: document.body,
        })
        mounted.push(wrapper)
        await nextTick()
        await wrapper.get('.done').trigger('click')

        expect(wrapper.emitted('update:open')).toEqual([[false]])
    })

    it('shows the dot and reads the active label while active', () => {
        const wrapper = make({ active: true })

        expect(wrapper.get('.fw-filter-dropdown-dot').attributes('aria-hidden')).toBe('true')
        expect(wrapper.get('button .visually-hidden').text()).toBe(', Filter actief')
    })

    it('has no dot and no extra text while not active', () => {
        const wrapper = make()

        expect(wrapper.find('.fw-filter-dropdown-dot').exists()).toBe(false)
        expect(wrapper.find('button .visually-hidden').exists()).toBe(false)
    })

    it('lines the panel up with the start or the end of the button', async () => {
        const start = make({ open: true })
        const end = make({ open: true, align: 'end' })
        await nextTick()

        // FwPopover receives the placement; its panel is positioned from it.
        expect(start.findComponent({ name: 'FwPopover' }).props('placement')).toBe('bottom-start')
        expect(end.findComponent({ name: 'FwPopover' }).props('placement')).toBe('bottom-end')
    })

    it('uses the tertiary variant and the card surface', () => {
        const wrapper = make({ variant: 'tertiary', surface: 'card' })

        expect(wrapper.get('button').classes()).toContain('fw-button-tertiary')
        expect(wrapper.classes()).toContain('fw-filter-dropdown-card')
    })

    it('never opens while disabled', async () => {
        const wrapper = make({ disabled: true, active: true })
        const button = wrapper.get('button')

        expect(button.attributes('disabled')).toBeDefined()
        expect(wrapper.classes()).toContain('fw-filter-dropdown-disabled')
        await button.trigger('click')
        expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    })

    it('forwards attributes to the root', () => {
        const wrapper = make({}, '')
        const withAttrs = mount(FwFilterDropdown, { props: { label: 'Duur' }, attrs: { 'data-test': 'x', class: 'extra' } })
        mounted.push(withAttrs)

        expect(wrapper.classes()).toContain('fw-filter-dropdown')
        expect(withAttrs.attributes('data-test')).toBe('x')
        expect(withAttrs.classes()).toContain('extra')
    })

    it('renders a busy skeleton in the button size with nothing to focus', () => {
        const wrapper = make({ skeleton: true, label: undefined })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.find('.fw-skeleton').exists()).toBe(true)
        expect(wrapper.find('button').exists()).toBe(false)
        expect(wrapper.find('[tabindex], input, a').exists()).toBe(false)
    })

    it('warns in development without a label or with an active filter without activeLabel', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        mount(FwFilterDropdown, { props: { active: true } })

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('label is required'))
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('activeLabel'))
    })
})
