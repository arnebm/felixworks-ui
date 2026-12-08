import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import FwSelect from '../FwSelect.vue'

const options = [
    { value: 'client', label: 'Opdrachtgever' },
    { value: 'agency', label: 'Uitzendbureau', description: 'Het bureau keurt de uren goed.' },
    { value: 'first', label: 'Wie het eerst invult' },
    { value: 'employee', label: 'Medewerker', disabled: true },
]

const countries = ['België', 'Curaçao', 'Duitsland', 'Nederland'].map(label => ({ value: label, label }))

function select(props: Record<string, unknown> = {}) {
    return mount(FwSelect, {
        attachTo: document.body,
        props: { id: 'own', label: 'Eigenaarschap', options, placeholder: 'Selecteer', modelValue: null, 'onUpdate:modelValue': vi.fn(), ...props },
    })
}

type Wrapper = ReturnType<typeof select>

const combobox = (wrapper: Wrapper) => wrapper.find('[role="combobox"]')
const rows = (wrapper: Wrapper) => wrapper.findAll('[role="option"]')
const press = (wrapper: Wrapper, key: string) => combobox(wrapper).trigger('keydown', { key })

function lastValue(wrapper: Wrapper) {
    const events = wrapper.emitted('update:modelValue') ?? []
    return events[events.length - 1]?.[0]
}

afterEach(() => {
    document.body.innerHTML = ''
})

describe('FwSelect', () => {
    it('is a button combobox named by its label, pointing at its listbox', () => {
        const wrapper = select({ helperText: 'Kies wie de uren invult.', required: true })
        const button = combobox(wrapper)

        expect(button.element.tagName).toBe('BUTTON')
        expect(button.attributes()).toMatchObject({
            'aria-haspopup': 'listbox',
            'aria-expanded': 'false',
            'aria-controls': 'own-list',
            'aria-labelledby': 'own-label',
            'aria-describedby': 'own-helper',
            'aria-required': 'true',
        })
        expect(wrapper.find('#own-label').text()).toContain('Eigenaarschap')
        expect(wrapper.find('#own-list').attributes('role')).toBe('listbox')
        expect(button.text()).toBe('Selecteer')
    })

    it('shows the chosen label', () => {
        const wrapper = select({ modelValue: 'agency' })

        expect(combobox(wrapper).text()).toBe('Uitzendbureau')
        expect(wrapper.find('.fw-select-placeholder').exists()).toBe(false)
    })

    it('reserves the width of every option with fitOptions, hidden from assistive technology', () => {
        const wrapper = select({ modelValue: 'agency', fitOptions: true })
        const sizer = wrapper.find('.fw-select-sizer')

        expect(wrapper.find('.fw-select').classes()).toContain('fw-select-fit')
        expect(sizer.attributes('aria-hidden')).toBe('true')
        expect(sizer.findAll('span').map(span => span.text())).toEqual([...options.map(option => option.label), 'Selecteer'])
        expect(combobox(wrapper).find('.fw-select-value').text()).toBe('Uitzendbureau')
    })

    it('closes on a second click on the caret, keeping focus in the field', async () => {
        const wrapper = select()
        const caret = wrapper.find('.fw-select-caret')

        await caret.trigger('click')
        expect(combobox(wrapper).attributes('aria-expanded')).toBe('true')

        const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
        caret.element.dispatchEvent(press)
        await caret.trigger('click')

        expect(press.defaultPrevented).toBe(true)
        expect(combobox(wrapper).attributes('aria-expanded')).toBe('false')
        expect(document.activeElement).toBe(combobox(wrapper).element)
    })

    it('has no sizer without fitOptions', () => {
        expect(select().find('.fw-select-sizer').exists()).toBe(false)
    })

    it('opens on click on the chosen option, and chooses with a click', async () => {
        const wrapper = select({ modelValue: 'agency' })

        await combobox(wrapper).trigger('click')
        expect(combobox(wrapper).attributes('aria-expanded')).toBe('true')
        expect(combobox(wrapper).attributes('aria-activedescendant')).toBe('own-opt-1')
        expect(rows(wrapper)[1].attributes('aria-selected')).toBe('true')

        await rows(wrapper)[2].trigger('click')
        expect(lastValue(wrapper)).toBe('first')
        expect(wrapper.emitted('change')?.[0]).toEqual(['first'])
        expect(combobox(wrapper).attributes('aria-expanded')).toBe('false')
    })

    it('does not choose a disabled option', async () => {
        const wrapper = select()

        await combobox(wrapper).trigger('click')
        await rows(wrapper)[3].trigger('click')

        expect(rows(wrapper)[3].attributes('aria-disabled')).toBe('true')
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })

    it('moves with the arrow keys over enabled options, stopping at the ends, and chooses with Enter', async () => {
        const wrapper = select()

        await press(wrapper, 'ArrowDown')
        expect(combobox(wrapper).attributes('aria-activedescendant')).toBe('own-opt-0')
        await press(wrapper, 'ArrowDown')
        await press(wrapper, 'ArrowDown')
        await press(wrapper, 'ArrowDown')
        expect(combobox(wrapper).attributes('aria-activedescendant')).toBe('own-opt-2')
        await press(wrapper, 'Home')
        expect(combobox(wrapper).attributes('aria-activedescendant')).toBe('own-opt-0')
        await press(wrapper, 'End')
        expect(combobox(wrapper).attributes('aria-activedescendant')).toBe('own-opt-2')

        await press(wrapper, 'Enter')
        expect(lastValue(wrapper)).toBe('first')
        expect(combobox(wrapper).attributes('aria-expanded')).toBe('false')
    })

    it('closes on Escape without a change', async () => {
        const wrapper = select({ modelValue: 'client' })

        await press(wrapper, 'ArrowDown')
        await press(wrapper, 'ArrowDown')
        await press(wrapper, 'Escape')

        expect(combobox(wrapper).attributes('aria-expanded')).toBe('false')
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })

    it('jumps to the option that starts with the letters typed', async () => {
        const wrapper = select()

        await press(wrapper, 'w')
        expect(combobox(wrapper).attributes('aria-expanded')).toBe('true')
        expect(combobox(wrapper).attributes('aria-activedescendant')).toBe('own-opt-2')
    })

    it('closes when a press lands outside', async () => {
        const wrapper = select()

        await combobox(wrapper).trigger('click')
        document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        await nextTick()

        expect(combobox(wrapper).attributes('aria-expanded')).toBe('false')
    })

    it('filters while typing when searchable, ignoring case and accents', async () => {
        const wrapper = select({ label: 'Land', options: countries, searchable: true, noResultsLabel: 'Geen resultaten' })
        const input = combobox(wrapper)

        expect(input.element.tagName).toBe('INPUT')
        expect(input.attributes('aria-autocomplete')).toBe('list')
        expect(wrapper.find('label').attributes('for')).toBe('own')

        await input.setValue('cura')
        expect(wrapper.emitted('search')?.[0]).toEqual(['cura'])
        expect(rows(wrapper).map(row => row.text())).toEqual(['Curaçao'])
        expect(input.attributes('aria-activedescendant')).toBe('own-opt-0')

        await press(wrapper, 'Enter')
        expect(lastValue(wrapper)).toBe('Curaçao')

        await input.setValue('xyz')
        expect(rows(wrapper)).toHaveLength(0)
        expect(wrapper.find('[role="status"]').text()).toBe('Geen resultaten')
    })

    it('keeps the options as given when filter is off', async () => {
        const wrapper = select({ options: countries, searchable: true, filter: false })

        await combobox(wrapper).setValue('cura')

        expect(rows(wrapper)).toHaveLength(4)
    })

    it('puts the chosen label back when the search closes', async () => {
        const wrapper = select({ options: countries, searchable: true, modelValue: 'Nederland' })
        const input = combobox(wrapper)

        await input.setValue('bel')
        await press(wrapper, 'Escape')

        expect((input.element as HTMLInputElement).value).toBe('Nederland')
    })

    it('shows the loading row and a spinner while loading', async () => {
        const wrapper = select({ loading: true, loadingLabel: 'Laden…', open: true })

        expect(wrapper.find('.fw-select-spinner').exists()).toBe(true)
        expect(wrapper.find('.fw-select-caret').exists()).toBe(false)
        expect(wrapper.find('[role="status"]').text()).toBe('Laden…')
    })

    it('clears with the clear button', async () => {
        const wrapper = select({ modelValue: 'client', clearable: true, clearLabel: 'Wissen' })
        const clear = wrapper.find('button[aria-label="Wissen"]')

        await clear.trigger('click')

        expect(lastValue(wrapper)).toBeNull()
        expect(wrapper.emitted('change')?.[0]).toEqual([null])
        expect(document.activeElement).toBe(combobox(wrapper).element)
    })

    it('marks an error and points at the error text', () => {
        const wrapper = select({ error: true, errorText: 'Kies een functie.' })

        expect(combobox(wrapper).attributes('aria-invalid')).toBe('true')
        expect(combobox(wrapper).attributes('aria-describedby')).toBe('own-error')
        expect(wrapper.find('#own-error').text()).toBe('Kies een functie.')
    })

    it('does not open when disabled', async () => {
        const wrapper = select({ disabled: true })

        await press(wrapper, 'ArrowDown')

        expect(combobox(wrapper).attributes('disabled')).toBeDefined()
        expect(combobox(wrapper).attributes('aria-expanded')).toBe('false')
    })

    it('shows skeletons in the real sizes while loading, with nothing to focus', () => {
        const wrapper = select({ skeleton: true, helperText: 'Hulp', size: 'lg' })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.find('[role="combobox"]').exists()).toBe(false)
        expect(wrapper.find('label').exists()).toBe(false)
        expect(wrapper.findAll('.fw-skeleton')).toHaveLength(3)
        expect(wrapper.find('.fw-select-skeleton').attributes('style')).toContain('var(--size-control-lg)')
    })

    it('warns in development without a label or aria-label', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        select({ label: '' })

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('aria-label'))
        warn.mockRestore()
    })
})
