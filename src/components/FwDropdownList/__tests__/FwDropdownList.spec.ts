import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import FwDropdownList from '../FwDropdownList.vue'

import type { FwDropdownOption } from '../FwDropdownList.types'

const options: FwDropdownOption[] = [
    { value: 1, label: 'Barmedewerker' },
    { value: 2, label: 'Afwasser' },
    { value: 3, label: 'Kok' },
]

const checkboxes = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('.fw-dropdown-list-items input[type="checkbox"]')

describe('FwDropdownList', () => {
    it('renders a multi-select listbox with one checkbox per option', () => {
        const wrapper = mount(FwDropdownList, { props: { options, ariaLabel: 'Functies' } })
        const list = wrapper.find('[role="listbox"]')

        expect(list.attributes('aria-multiselectable')).toBe('true')
        expect(list.attributes('aria-label')).toBe('Functies')
        expect(checkboxes(wrapper)).toHaveLength(3)
    })

    it('adds and removes options', async () => {
        const wrapper = mount(FwDropdownList, { props: { options, modelValue: [1] } })

        await checkboxes(wrapper)[2].setValue(true)
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[1, 3]])

        await wrapper.setProps({ modelValue: [1, 3] })
        await checkboxes(wrapper)[0].setValue(false)
        expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([[3]])
    })

    it('marks chosen options as selected', () => {
        const wrapper = mount(FwDropdownList, { props: { options, modelValue: [2] } })
        const rows = wrapper.findAll('[role="option"]')

        expect(rows.map(row => row.attributes('aria-selected'))).toEqual(['false', 'true', 'false'])
    })

    describe('select all', () => {
        const selectAll = (wrapper: ReturnType<typeof mount>) => wrapper.find('.fw-dropdown-list > .fw-dropdown-list-row input')

        it('shows a mixed state while only some options are chosen', () => {
            const wrapper = mount(FwDropdownList, { props: { options, modelValue: [1], selectAllLabel: 'Alles' } })

            expect((selectAll(wrapper).element as HTMLInputElement).indeterminate).toBe(true)
        })

        it('chooses every option', async () => {
            const wrapper = mount(FwDropdownList, { props: { options, modelValue: [1], selectAllLabel: 'Alles' } })

            await selectAll(wrapper).setValue(true)

            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[1, 2, 3]])
        })

        it('clears when every option is chosen', async () => {
            const wrapper = mount(FwDropdownList, { props: { options, modelValue: [1, 2, 3], selectAllLabel: 'Alles' } })

            await selectAll(wrapper).setValue(false)

            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[]])
        })

        it('leaves disabled options as they are', async () => {
            const withDisabled = [...options, { value: 4, label: 'Gastheer', disabled: true }, { value: 5, label: 'Runner', disabled: true }]
            const wrapper = mount(FwDropdownList, { props: { options: withDisabled, modelValue: [4], selectAllLabel: 'Alles' } })

            await selectAll(wrapper).setValue(true)
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[4, 1, 2, 3]])

            await wrapper.setProps({ modelValue: [4, 1, 2, 3] })
            await selectAll(wrapper).setValue(false)
            expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([[4]])
        })

        it('hides while a search is active', async () => {
            const wrapper = mount(FwDropdownList, { props: { options, selectAllLabel: 'Alles', searchPlaceholder: 'Zoeken' } })

            await wrapper.find('input[type="search"]').setValue('kok')

            expect(wrapper.find('.fw-dropdown-list-divider').exists()).toBe(false)
        })
    })

    describe('search', () => {
        it('filters case-insensitively and shows the no-results row', async () => {
            const wrapper = mount(FwDropdownList, { props: { options, searchPlaceholder: 'Zoeken', noResultsLabel: 'Geen resultaten' } })
            const search = wrapper.find('input[type="search"]')

            expect(search.attributes('aria-label')).toBe('Zoeken')

            await search.setValue('KO')
            expect(checkboxes(wrapper)).toHaveLength(1)

            await search.setValue('xyz')
            expect(checkboxes(wrapper)).toHaveLength(0)
            expect(wrapper.find('.fw-dropdown-list-empty').text()).toBe('Geen resultaten')
        })

        it('uses a controlled query instead of the search row', () => {
            const wrapper = mount(FwDropdownList, { props: { options, query: 'bar', searchPlaceholder: 'Zoeken' } })

            expect(wrapper.find('input[type="search"]').exists()).toBe(false)
            expect(checkboxes(wrapper)).toHaveLength(1)
        })
    })

    describe('single', () => {
        const singleOptions: FwDropdownOption[] = [
            { value: 'nl', label: 'Nederlands', description: 'Standaard' },
            { value: 'en', label: 'English' },
            { value: 'de', label: 'Deutsch', disabled: true },
        ]

        it('renders option rows with ids, the selected row and the active row', () => {
            const wrapper = mount(FwDropdownList, {
                props: { options: singleOptions, single: true, modelValue: ['en'], activeIndex: 0, idPrefix: 'lang', listId: 'lang-list' },
            })
            const rows = wrapper.findAll('[role="option"]')

            expect(wrapper.find('[role="listbox"]').attributes('id')).toBe('lang-list')
            expect(wrapper.find('[role="listbox"]').attributes('aria-multiselectable')).toBeUndefined()
            expect(rows.map(row => row.attributes('id'))).toEqual(['lang-opt-0', 'lang-opt-1', 'lang-opt-2'])
            expect(rows[0].classes()).toContain('is-active')
            expect(rows[1].attributes('aria-selected')).toBe('true')
            expect(rows[1].find('.fw-dropdown-list-check').exists()).toBe(true)
            expect(rows[0].find('.fw-dropdown-list-option-description').text()).toBe('Standaard')
            expect(rows[2].attributes('aria-disabled')).toBe('true')
            expect(wrapper.find('input').exists()).toBe(false)
        })

        it('chooses an enabled option on click', async () => {
            const wrapper = mount(FwDropdownList, { props: { options: singleOptions, single: true } })

            await wrapper.findAll('[role="option"]')[0].trigger('click')

            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['nl']])
            expect(wrapper.emitted('choose')?.[0]).toEqual(['nl'])
        })

        it('ignores disabled options', async () => {
            const wrapper = mount(FwDropdownList, { props: { options: singleOptions, single: true } })
            const disabled = wrapper.findAll('[role="option"]')[2]

            await disabled.trigger('click')
            await disabled.trigger('mouseenter')

            expect(wrapper.emitted('choose')).toBeUndefined()
            expect(wrapper.emitted('hover')).toBeUndefined()
        })

        it('emits hover with the row index', async () => {
            const wrapper = mount(FwDropdownList, { props: { options: singleOptions, single: true } })

            await wrapper.findAll('[role="option"]')[1].trigger('mouseenter')

            expect(wrapper.emitted('hover')?.[0]).toEqual([1])
        })

        it('keeps focus in the owning field on mousedown', () => {
            const wrapper = mount(FwDropdownList, { props: { options: singleOptions, single: true } })
            const event = new MouseEvent('mousedown', { cancelable: true })

            wrapper.findAll('[role="option"]')[0].element.dispatchEvent(event)

            expect(event.defaultPrevented).toBe(true)
        })
    })
})
