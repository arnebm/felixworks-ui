import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import FwDropdownList from '../FwDropdownList.vue'

const options = [
    { value: 'bar', label: 'Barmedewerker' },
    { value: 'host', label: 'Gastheer', description: 'Ontvangt de gasten.' },
    { value: 'security', label: 'Beveiliging', disabled: true },
]

function list(props: Record<string, unknown> = {}) {
    return mount(FwDropdownList, {
        props: { listId: 'fn-list', idPrefix: 'fn', ariaLabel: 'Functie', options, modelValue: ['bar'], ...props },
    })
}

describe('FwDropdownList', () => {
    it('is a named listbox of options with ids for aria-activedescendant', () => {
        const wrapper = list({ activeIndex: 1 })
        const box = wrapper.find('[role="listbox"]')
        const rows = wrapper.findAll('[role="option"]')

        expect(box.attributes()).toMatchObject({ id: 'fn-list', 'aria-label': 'Functie' })
        expect(rows.map(row => row.attributes('id'))).toEqual(['fn-opt-0', 'fn-opt-1', 'fn-opt-2'])
        expect(rows[0].attributes('aria-selected')).toBe('true')
        expect(rows[0].find('.fw-dropdown-list-check').exists()).toBe(true)
        expect(rows[1].classes()).toContain('fw-dropdown-list-active')
        expect(rows[1].text()).toContain('Ontvangt de gasten.')
        expect(rows[2].attributes('aria-disabled')).toBe('true')
    })

    it('emits choose and hover for enabled rows only', async () => {
        const wrapper = list()
        const rows = wrapper.findAll('[role="option"]')

        await rows[1].trigger('click')
        await rows[1].trigger('mouseenter')
        await rows[2].trigger('click')
        await rows[2].trigger('mouseenter')

        expect(wrapper.emitted('choose')).toEqual([['host']])
        expect(wrapper.emitted('hover')).toEqual([[1]])
    })

    it('keeps the focus on the field: a press on the list is cancelled', async () => {
        const wrapper = list()
        const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })

        wrapper.find('[role="option"]').element.dispatchEvent(event)

        expect(event.defaultPrevented).toBe(true)
    })

    it('says so when there are no options, or while loading', async () => {
        const wrapper = list({ options: [], noResultsLabel: 'Geen resultaten' })

        expect(wrapper.find('[role="status"]').text()).toBe('Geen resultaten')

        await wrapper.setProps({ loading: true, loadingLabel: 'Laden…' })
        expect(wrapper.find('[role="status"]').text()).toBe('Laden…')
        expect(wrapper.find('.fw-dropdown-list-spinner').exists()).toBe(true)
    })

    it('rounds the corners away from its field', () => {
        expect(list({ placement: 'above' }).classes()).toContain('fw-dropdown-list-above')
        expect(list().classes()).toContain('fw-dropdown-list-below')
    })
})
