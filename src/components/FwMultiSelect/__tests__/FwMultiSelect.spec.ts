import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import FwMultiSelect from '../FwMultiSelect.vue'

const functions = [
    { value: 'bar', label: 'Barmedewerker' },
    { value: 'host', label: 'Gastheer' },
    { value: 'kitchen', label: 'Keukenhulp' },
    { value: 'security', label: 'Beveiliging', disabled: true },
]

const locations = [
    { value: 1, label: 'Ahoy', group: 'Rotterdam' },
    { value: 2, label: 'Feyenoord', group: 'Rotterdam' },
    { value: 3, label: 'Maassilo', group: 'Rotterdam', disabled: true },
    { value: 4, label: 'RAI', group: 'Amsterdam' },
    { value: 5, label: 'Ziggo Dome', group: 'Amsterdam' },
]

function multi(props: Record<string, unknown> = {}) {
    const wrapper = mount(FwMultiSelect, {
        attachTo: document.body,
        props: {
            id: 'fn',
            label: 'Functies',
            options: functions,
            placeholder: 'Selecteer',
            modelValue: [],
            countLabel: (count: number) => `${count} geselecteerd`,
            'onUpdate:modelValue': (value: (number | string)[]) => wrapper.setProps({ modelValue: value }),
            ...props,
        },
    })
    return wrapper
}

type Wrapper = ReturnType<typeof multi>

const field = (wrapper: Wrapper) => wrapper.find('button[role="combobox"]')
const popup = (wrapper: Wrapper) => wrapper.find('[role="dialog"]')
const listbox = (wrapper: Wrapper) => wrapper.find('[role="listbox"]')
const rows = (wrapper: Wrapper) => wrapper.findAll('[role="option"]')
const search = (wrapper: Wrapper) => wrapper.find('input[role="combobox"]')
const selectAll = (wrapper: Wrapper) => wrapper.find('.fw-multi-select-all input[type="checkbox"]')
const live = (wrapper: Wrapper) => wrapper.find('[aria-live="polite"]')

function lastValue(wrapper: Wrapper) {
    const events = wrapper.emitted('update:modelValue') ?? []
    return events[events.length - 1]?.[0]
}

async function openWith(wrapper: Wrapper) {
    await field(wrapper).trigger('click')
    await nextTick()
}

afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
})

describe('FwMultiSelect', () => {
    it('is a button combobox that opens a dialog, named by its label', () => {
        const wrapper = multi({ helperText: 'Kies een of meer.', required: true, error: true, errorText: 'Kies er een.' })
        const button = field(wrapper)

        expect(button.attributes()).toMatchObject({
            'aria-haspopup': 'dialog',
            'aria-expanded': 'false',
            'aria-controls': 'fn-popup',
            'aria-labelledby': 'fn-label',
            'aria-describedby': 'fn-helper fn-error',
            'aria-required': 'true',
            'aria-invalid': 'true',
        })
        expect(popup(wrapper).attributes()).toMatchObject({ id: 'fn-popup', 'aria-labelledby': 'fn-label' })
        expect(popup(wrapper).attributes('aria-modal')).toBeUndefined()
        expect(listbox(wrapper).attributes()).toMatchObject({ 'aria-multiselectable': 'true', tabindex: '0' })
        expect(button.text()).toBe('Selecteer')
        expect(wrapper.find('label').attributes('for')).toBeUndefined()
    })

    it('summarises the choice in choice order, or the all label', async () => {
        const wrapper = multi({ modelValue: ['kitchen', 'bar'] })

        expect(field(wrapper).text()).toBe('Keukenhulp, Barmedewerker')

        await wrapper.setProps({ modelValue: ['bar', 'host', 'kitchen'], allLabel: 'Alle functies' })
        expect(field(wrapper).text()).toBe('Alle functies')
    })

    it('shows the count when the chosen labels do not fit', async () => {
        const widths = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(50)
        const scroll = vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(200)
        const wrapper = multi({ modelValue: ['bar', 'host'] })
        await nextTick()
        await nextTick()

        expect(field(wrapper).text()).toBe('2 geselecteerd')
        expect(widths).toHaveBeenCalled()
        expect(scroll).toHaveBeenCalled()
    })

    it('opens with focus in the popup on the first chosen option and keeps open while choosing', async () => {
        const wrapper = multi({ modelValue: ['kitchen'] })

        await openWith(wrapper)
        expect(field(wrapper).attributes('aria-expanded')).toBe('true')
        expect(document.activeElement).toBe(listbox(wrapper).element)
        expect(listbox(wrapper).attributes('aria-activedescendant')).toBe('fn-opt-2')

        await rows(wrapper)[0].trigger('click')
        expect(lastValue(wrapper)).toEqual(['kitchen', 'bar'])
        expect(wrapper.emitted('change')?.[0]).toEqual([['kitchen', 'bar']])
        expect(field(wrapper).attributes('aria-expanded')).toBe('true')
    })

    it('draws a checkbox in each option and keeps disabled options out of reach', async () => {
        const wrapper = multi({ modelValue: ['bar'], open: true })

        expect(rows(wrapper)[0].attributes('aria-selected')).toBe('true')
        expect(rows(wrapper)[0].find('.fw-dropdown-list-box').attributes('aria-hidden')).toBe('true')
        expect(rows(wrapper)[0].find('input').exists()).toBe(false)
        expect(rows(wrapper)[3].attributes('aria-disabled')).toBe('true')

        await rows(wrapper)[3].trigger('click')
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })

    it('moves and toggles with the keys in the listbox, with type-ahead', async () => {
        const wrapper = multi()
        await field(wrapper).trigger('keydown', { key: 'ArrowDown' })
        await nextTick()
        const list = listbox(wrapper)

        expect(document.activeElement).toBe(list.element)
        expect(list.attributes('aria-activedescendant')).toBe('fn-opt-0')
        await list.trigger('keydown', { key: 'ArrowDown' })
        await list.trigger('keydown', { key: ' ' })
        expect(lastValue(wrapper)).toEqual(['host'])
        await list.trigger('keydown', { key: 'End' })
        expect(list.attributes('aria-activedescendant')).toBe('fn-opt-2')
        await list.trigger('keydown', { key: 'Home' })
        expect(list.attributes('aria-activedescendant')).toBe('fn-opt-0')
        await list.trigger('keydown', { key: 'k' })
        expect(list.attributes('aria-activedescendant')).toBe('fn-opt-2')
        await list.trigger('keydown', { key: 'Enter' })
        expect(lastValue(wrapper)).toEqual(['host', 'kitchen'])
    })

    it('closes on Escape and puts focus back on the field', async () => {
        const wrapper = multi()
        await openWith(wrapper)

        await listbox(wrapper).trigger('keydown', { key: 'Escape' })

        expect(field(wrapper).attributes('aria-expanded')).toBe('false')
        expect(document.activeElement).toBe(field(wrapper).element)
    })

    it('goes back to the field on Shift+Tab from the first stop', async () => {
        const wrapper = multi({ searchable: true, searchLabel: 'Zoeken' })
        await openWith(wrapper)

        await search(wrapper).trigger('keydown', { key: 'Tab', shiftKey: true })

        expect(field(wrapper).attributes('aria-expanded')).toBe('false')
        expect(document.activeElement).toBe(field(wrapper).element)
    })

    it('closes when the focus tabs out of the popup', async () => {
        const wrapper = multi()
        const after = document.createElement('button')
        document.body.append(after)
        await openWith(wrapper)

        await listbox(wrapper).trigger('focusout', { relatedTarget: after })

        expect(field(wrapper).attributes('aria-expanded')).toBe('false')
    })

    it('closes when a press lands outside', async () => {
        const wrapper = multi()
        await openWith(wrapper)

        document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        await nextTick()

        expect(field(wrapper).attributes('aria-expanded')).toBe('false')
    })

    it('searches from an input that drives the listbox, leaving out groups without matches', async () => {
        const wrapper = multi({ options: locations, searchable: true, searchLabel: 'Zoeken', noResultsLabel: 'Geen resultaten' })
        await openWith(wrapper)
        const input = search(wrapper)

        expect(document.activeElement).toBe(input.element)
        expect(input.attributes()).toMatchObject({ 'aria-autocomplete': 'list', 'aria-controls': 'fn-list', 'aria-label': 'Zoeken' })
        expect(listbox(wrapper).attributes('tabindex')).toBeUndefined()
        expect(wrapper.findAll('[role="group"]')).toHaveLength(2)

        await input.setValue('ziggo')
        expect(wrapper.emitted('search')?.[0]).toEqual(['ziggo'])
        expect(rows(wrapper).map(row => row.text())).toEqual(['Ziggo Dome'])
        expect(wrapper.findAll('[role="group"]')).toHaveLength(1)
        expect(input.attributes('aria-activedescendant')).toBe('fn-opt-0')

        await input.trigger('keydown', { key: 'Enter' })
        expect(lastValue(wrapper)).toEqual([5])

        await input.setValue('xyz')
        expect(rows(wrapper)).toHaveLength(0)
        expect(wrapper.find('[role="status"]').text()).toBe('Geen resultaten')
    })

    it('names each group by its heading', () => {
        const wrapper = multi({ options: locations, open: true })
        const group = wrapper.find('[role="group"]')

        expect(wrapper.find(`#${group.attributes('aria-labelledby')}`).text()).toBe('Rotterdam')
        expect(group.findAll('[role="option"]').map(row => row.attributes('id'))).toEqual(['fn-opt-0', 'fn-opt-1', 'fn-opt-2'])
    })

    it('selects all changeable options, mixed in between, keeping disabled ones as they are', async () => {
        const wrapper = multi({ options: locations, selectAllLabel: 'Alles selecteren', modelValue: [3, 4], open: true })
        const all = selectAll(wrapper)

        expect((all.element as HTMLInputElement).indeterminate).toBe(true)
        await all.setValue(true)
        expect(lastValue(wrapper)).toEqual([3, 4, 1, 2, 5])
        expect((selectAll(wrapper).element as HTMLInputElement).checked).toBe(true)
        await selectAll(wrapper).setValue(false)
        expect(lastValue(wrapper)).toEqual([3])
    })

    it('stays open on a click on the select all label', async () => {
        const wrapper = multi({ searchable: true, searchLabel: 'Zoeken', selectAllLabel: 'Alles selecteren' })
        await openWith(wrapper)
        const label = wrapper.find('.fw-multi-select-all label')

        // A browser moves the focus to nothing on a press on a label, unless the press is cancelled.
        const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
        label.element.dispatchEvent(press)
        if (!press.defaultPrevented) await search(wrapper).trigger('focusout', { relatedTarget: null })
        await label.trigger('click')

        expect(lastValue(wrapper)).toEqual(['bar', 'host', 'kitchen'])
        expect(field(wrapper).attributes('aria-expanded')).toBe('true')
    })

    it('acts on the matches only while searching', async () => {
        const wrapper = multi({ options: locations, searchable: true, searchLabel: 'Zoeken', selectAllLabel: 'Alles selecteren', modelValue: [1] })
        await openWith(wrapper)

        await search(wrapper).setValue('a')
        expect(rows(wrapper).map(row => row.text())).toEqual(['Ahoy', 'Maassilo', 'RAI'])
        expect((selectAll(wrapper).element as HTMLInputElement).indeterminate).toBe(true)

        await selectAll(wrapper).setValue(true)
        expect(lastValue(wrapper)).toEqual([1, 4])
    })

    it('previews the select all click on the rows it would change', async () => {
        const wrapper = multi({ selectAllLabel: 'Alles selecteren', modelValue: ['bar'], open: true })

        await wrapper.find('.fw-multi-select-all').trigger('mouseenter')

        expect(rows(wrapper).map(row => row.classes().includes('fw-dropdown-list-preview'))).toEqual([false, true, true, false])
        expect(wrapper.find('.fw-multi-select-all .fw-checkbox').classes()).toContain('fw-checkbox-preview')
    })

    it('says the count in a polite live region after a change', async () => {
        const wrapper = multi({ selectAllLabel: 'Alles selecteren', open: true })

        expect(live(wrapper).text()).toBe('')
        await selectAll(wrapper).setValue(true)

        expect(live(wrapper).text()).toBe('3 geselecteerd')
    })

    it('shows chips up to maxChips, then +n, next to the field button', () => {
        const wrapper = multi({ chips: true, removeLabel: (label: string) => `Verwijder ${label}`, modelValue: ['bar', 'host', 'kitchen'], maxChips: 2 })
        const chips = wrapper.findAll('.fw-multi-select-chip')

        expect(chips.map(chip => chip.text())).toEqual(['Barmedewerker', 'Gastheer', '+1'])
        expect(field(wrapper).find('.fw-multi-select-chip').exists()).toBe(false)
        expect(field(wrapper).text()).toBe('Barmedewerker, Gastheer, Keukenhulp')
        expect(chips[0].find('button').attributes('aria-label')).toBe('Verwijder Barmedewerker')
    })

    it('moves focus to the next chip after a removal, then to the field', async () => {
        const wrapper = multi({ chips: true, removeLabel: (label: string) => `Verwijder ${label}`, modelValue: ['bar', 'host'] })

        await wrapper.find('button[aria-label="Verwijder Barmedewerker"]').trigger('click')
        expect(lastValue(wrapper)).toEqual(['host'])
        await nextTick()
        expect(document.activeElement).toBe(wrapper.find('button[aria-label="Verwijder Gastheer"]').element)

        await wrapper.find('button[aria-label="Verwijder Gastheer"]').trigger('click')
        await nextTick()
        expect(document.activeElement).toBe(field(wrapper).element)
    })

    it('clears every choice and puts focus back on the field', async () => {
        const wrapper = multi({ modelValue: ['bar', 'host'], clearable: true, clearLabel: 'Wissen' })

        await wrapper.find('button[aria-label="Wissen"]').trigger('click')

        expect(lastValue(wrapper)).toEqual([])
        expect(wrapper.emitted('change')?.[0]).toEqual([[]])
        expect(document.activeElement).toBe(field(wrapper).element)
    })

    it('keeps the label of a chosen value when server results replace the options', async () => {
        const wrapper = multi({ options: locations, modelValue: [4], searchable: true, searchLabel: 'Zoeken', filter: false })

        await wrapper.setProps({ options: [{ value: 9, label: 'Ziggo Dome' }] })

        expect(field(wrapper).text()).toBe('RAI')
    })

    it('shows the loading row and a spinner while loading', () => {
        const wrapper = multi({ loading: true, loadingLabel: 'Laden…', open: true })

        expect(wrapper.find('.fw-multi-select-spinner').exists()).toBe(true)
        expect(wrapper.find('.fw-multi-select-caret').exists()).toBe(false)
        expect(wrapper.find('[role="status"]').text()).toBe('Laden…')
    })

    it('does not open when disabled', async () => {
        const wrapper = multi({ disabled: true })

        await field(wrapper).trigger('keydown', { key: 'ArrowDown' })

        expect(field(wrapper).attributes('disabled')).toBeDefined()
        expect(field(wrapper).attributes('aria-expanded')).toBe('false')
    })

    it('shows skeletons in the real sizes while loading, with nothing to focus', () => {
        const wrapper = multi({ skeleton: true, helperText: 'Hulp', size: 'lg' })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.find('button').exists()).toBe(false)
        expect(wrapper.find('label').exists()).toBe(false)
        expect(wrapper.findAll('.fw-skeleton')).toHaveLength(3)
        expect(wrapper.find('.fw-multi-select-skeleton').attributes('style')).toContain('var(--size-control-lg)')
    })

    it('warns in development without a label or aria-label', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        multi({ label: '' })

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('aria-label'))
        warn.mockRestore()
    })
})
