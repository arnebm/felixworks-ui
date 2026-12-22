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

    describe('multiple', () => {
        const grouped = [
            { value: 1, label: 'Ahoy', group: 'Rotterdam' },
            { value: 2, label: 'Feyenoord', group: 'Rotterdam', disabled: true },
            { value: 3, label: 'RAI', group: 'Amsterdam' },
        ]

        it('is a multiselectable listbox with a drawn checkbox in every row and no check at the end', () => {
            const wrapper = list({ single: false, modelValue: ['bar', 'security'] })
            const rows = wrapper.findAll('[role="option"]')

            expect(wrapper.find('[role="listbox"]').attributes('aria-multiselectable')).toBe('true')
            expect(rows.map(row => row.attributes('aria-selected'))).toEqual(['true', 'false', 'true'])
            expect(rows[0].find('.fw-dropdown-list-box').attributes('aria-hidden')).toBe('true')
            expect(rows[0].classes()).toContain('fw-dropdown-list-ticked')
            expect(rows[2].classes()).toContain('fw-dropdown-list-ticked')
            expect(wrapper.find('.fw-dropdown-list-check').exists()).toBe(false)
            expect(wrapper.find('input').exists()).toBe(false)
        })

        it('puts grouped options in a group named by its heading, with ids over the whole list', () => {
            const wrapper = list({ single: false, options: grouped, modelValue: [] })
            const groups = wrapper.findAll('[role="group"]')

            expect(groups).toHaveLength(2)
            expect(groups.map(group => wrapper.find(`#${group.attributes('aria-labelledby')}`).text())).toEqual(['Rotterdam', 'Amsterdam'])
            expect(groups[1].find('[role="option"]').attributes('id')).toBe('fn-opt-2')
        })

        it('previews a select all click on the enabled rows it would change', () => {
            const wrapper = list({ single: false, modelValue: ['bar'], preview: 'select' })
            const rows = wrapper.findAll('[role="option"]')

            expect(rows.map(row => row.classes().includes('fw-dropdown-list-preview'))).toEqual([false, true, false])
            expect(rows[1].classes()).toContain('fw-dropdown-list-ticked')
        })

        it('is a Tab stop with aria-activedescendant when tabbable', () => {
            const wrapper = list({ single: false, tabbable: true, activeIndex: 1 })

            expect(wrapper.find('[role="listbox"]').attributes()).toMatchObject({ tabindex: '0', 'aria-activedescendant': 'fn-opt-1' })
        })

        it('keeps the header rows at the top and lets a press there take the focus', () => {
            const wrapper = mount(FwDropdownList, {
                props: { listId: 'fn-list', idPrefix: 'fn', ariaLabel: 'Functie', options, single: false },
                slots: { header: '<input class="search">' },
            })
            const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })

            wrapper.find('.search').element.dispatchEvent(event)

            expect(wrapper.find('.fw-dropdown-list-header .search').exists()).toBe(true)
            expect(event.defaultPrevented).toBe(false)
        })

        it('cancels a press elsewhere in the header, so it does not blur the field', () => {
            const wrapper = mount(FwDropdownList, {
                props: { listId: 'fn-list', idPrefix: 'fn', ariaLabel: 'Functie', options, single: false },
                slots: { header: '<label class="all"><input class="box" type="checkbox">Alles</label>' },
            })

            for (const target of ['.all', '.box']) {
                const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
                wrapper.find(target).element.dispatchEvent(event)
                expect(event.defaultPrevented).toBe(true)
            }
        })
    })
})
