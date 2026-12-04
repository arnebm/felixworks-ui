import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwActionBar from '../FwActionBar.vue'

import type { FwActionBarProps } from '../FwActionBar.types'

const base: FwActionBarProps = {
    clearLabel: 'Selectie wissen',
    count: 3,
    label: '3 medewerkers geselecteerd',
    primaryLabel: 'Opsturen',
}

const make = (props: Partial<FwActionBarProps> = {}, options: Record<string, unknown> = {}) =>
    mount(FwActionBar, { props: { ...base, ...props }, attachTo: document.body, ...options })

describe('FwActionBar', () => {
    afterEach(() => {
        vi.restoreAllMocks()
        document.body.innerHTML = ''
    })

    it('shows while the count is above 0 and hides at 0', async () => {
        const wrapper = make({ count: 0 })
        expect(wrapper.find('section').exists()).toBe(false)

        await wrapper.setProps({ count: 2 })
        expect(wrapper.find('section').exists()).toBe(true)

        await wrapper.setProps({ count: 0 })
        expect(wrapper.find('section').exists()).toBe(false)
    })

    it('renders the label, the description and the clear button', () => {
        const wrapper = make({ description: 'Totaal 24:30 uur' })

        expect(wrapper.find('.fw-action-bar-label').text()).toBe('3 medewerkers geselecteerd')
        expect(wrapper.find('.fw-action-bar-description').text()).toBe('Totaal 24:30 uur')
        expect(wrapper.find('.fw-action-bar-clear').text()).toBe('Selectie wissen')
    })

    it('leaves out the description when there is none', () => {
        expect(make().find('.fw-action-bar-description').exists()).toBe(false)
    })

    it('is a region named by its label, or by ariaLabel', async () => {
        const wrapper = make()
        const section = wrapper.find('section')
        const labelId = section.attributes('aria-labelledby')

        expect(labelId).toBeTruthy()
        expect(wrapper.find(`#${labelId}`).text()).toBe('3 medewerkers geselecteerd')
        expect(section.attributes('aria-label')).toBeUndefined()

        await wrapper.setProps({ ariaLabel: 'Acties voor de selectie' })
        expect(wrapper.find('section').attributes('aria-label')).toBe('Acties voor de selectie')
        expect(wrapper.find('section').attributes('aria-labelledby')).toBeUndefined()
    })

    it('announces the selection politely through a status that is always there', async () => {
        const wrapper = make({ count: 0 })
        const status = () => wrapper.find('[role="status"]')

        expect(status().exists()).toBe(true)
        expect(status().text()).toBe('')

        await wrapper.setProps({ count: 3 })
        expect(status().text()).toBe('3 medewerkers geselecteerd')

        await wrapper.setProps({ count: 4, label: '4 medewerkers geselecteerd' })
        expect(status().text()).toBe('4 medewerkers geselecteerd')

        await wrapper.setProps({ count: 0 })
        expect(status().text()).toBe('')
    })

    it('emits clear from the clear button', async () => {
        const wrapper = make()

        await wrapper.find('.fw-action-bar-clear').trigger('click')
        expect(wrapper.emitted('clear')).toHaveLength(1)
        expect(wrapper.emitted('primary')).toBeUndefined()
    })

    it('emits primary from the primary button, with its label and icon', async () => {
        const wrapper = make({ primaryIcon: 'paper-plane-tilt' })
        const primary = wrapper.find('.fw-action-bar-primary')

        expect(primary.element.tagName).toBe('BUTTON')
        expect(primary.classes()).toContain('fw-button-primary')
        expect(primary.text()).toBe('Opsturen')
        expect(primary.find('.ph-paper-plane-tilt').exists()).toBe(true)

        await primary.trigger('click')
        expect(wrapper.emitted('primary')).toHaveLength(1)
    })

    it('activates the buttons with the keyboard, as native buttons', () => {
        const wrapper = make()
        const buttons = wrapper.findAll('button')

        expect(buttons).toHaveLength(2)
        buttons.forEach(button => expect(button.attributes('type')).toBe('button'))
    })

    it('has no primary button without primaryLabel', () => {
        const wrapper = make({ primaryLabel: '' }, { slots: { actions: '<button type="button">Maaltijd</button>' } })

        expect(wrapper.find('.fw-action-bar-primary').exists()).toBe(false)
        expect(wrapper.find('.fw-action-bar-actions').text()).toBe('Maaltijd')
    })

    it('does not emit primary while disabled or loading', async () => {
        const wrapper = make({ primaryDisabled: true })
        expect(wrapper.find('.fw-action-bar-primary').attributes('disabled')).toBeDefined()

        await wrapper.setProps({ primaryDisabled: false, primaryLoading: true, primaryLoadingLabel: 'Bezig met opsturen' })
        const primary = wrapper.find('.fw-action-bar-primary')
        expect(primary.attributes('aria-busy')).toBe('true')
        expect(primary.text()).toContain('Bezig met opsturen')

        await primary.trigger('click')
        expect(wrapper.emitted('primary')).toBeUndefined()
    })

    it('puts the actions slot before the primary action', () => {
        const wrapper = make({}, { slots: { actions: '<button type="button" class="own">Maaltijd</button>' } })
        const children = wrapper.find('.fw-action-bar-actions').element.children

        expect(children[0].classList.contains('own')).toBe(true)
        expect(children[1].classList.contains('fw-action-bar-primary')).toBe(true)
    })

    it('floats by default and sits in place with inline', async () => {
        const wrapper = make()
        expect(wrapper.find('section').classes()).not.toContain('fw-action-bar-inline')

        await wrapper.setProps({ inline: true })
        expect(wrapper.find('section').classes()).toContain('fw-action-bar-inline')
    })

    it('forwards attributes to the bar', () => {
        const wrapper = make({}, { attrs: { class: 'extra', 'data-test': 'bar', id: 'selection-bar' } })
        const section = wrapper.find('section')

        expect(section.attributes('data-test')).toBe('bar')
        expect(section.attributes('id')).toBe('selection-bar')
        expect(section.classes()).toEqual(expect.arrayContaining(['fw-action-bar', 'extra']))
        expect(wrapper.find('[role="status"]').attributes('data-test')).toBeUndefined()
    })

    it('does not clear the selection on Escape', async () => {
        const wrapper = make()

        await wrapper.find('.fw-action-bar-clear').trigger('keydown', { key: 'Escape' })
        expect(wrapper.emitted('clear')).toBeUndefined()
    })

    it('has no skeleton: it never waits for data', () => {
        const wrapper = make()

        expect(wrapper.find('section').attributes('aria-busy')).toBeUndefined()
        expect(wrapper.find('.fw-skeleton').exists()).toBe(false)
    })

    it('warns in development without a label, clear label or actions', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        make({ clearLabel: '', label: '', primaryLabel: '' })

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('needs a label'))
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('needs a clearLabel'))
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('nothing to do'))
    })

    it('does not warn when complete', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        make()

        expect(warn).not.toHaveBeenCalled()
    })
})
