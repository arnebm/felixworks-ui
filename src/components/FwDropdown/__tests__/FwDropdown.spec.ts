import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwDropdown from '../FwDropdown.vue'

import type { FwDropdownOption } from '../FwDropdown.types'

const options: FwDropdownOption[] = [
    { value: 'client', label: 'Klant voert uren in' },
    { value: 'agency', label: 'Uitzendbureau voert uren in', description: 'De klant keurt de uren goed of af.' },
    { value: 'none', label: 'Niemand', disabled: true },
    { value: 'first', label: 'Wie het eerst komt' },
]

type Wrapper = ReturnType<typeof mount<typeof FwDropdown>>
const mounted: Wrapper[] = []

function render(props: Record<string, unknown> = {}) {
    const wrapper = mount(FwDropdown, {
        props: { id: 'own', options, placeholder: 'Selecteer', ariaLabel: 'Eigenaarschap', ...props },
        attachTo: document.body,
    })
    mounted.push(wrapper)
    return wrapper
}

const field = (wrapper: Wrapper) => wrapper.find('button')
const list = (wrapper: Wrapper) => wrapper.find('[role="listbox"]')
const items = (wrapper: Wrapper) => wrapper.findAll('[role="option"]')
const isOpen = (wrapper: Wrapper) => (list(wrapper).element as HTMLElement).style.display !== 'none'
const key = (wrapper: Wrapper, name: string) => field(wrapper).trigger('keydown', { key: name })

afterEach(() => {
    mounted.splice(0).forEach(wrapper => wrapper.unmount())
})

describe('FwDropdown', () => {
    it('shows the placeholder, or the chosen label', async () => {
        const wrapper = render()
        expect(wrapper.find('.fw-dropdown-value').text()).toBe('Selecteer')
        expect(wrapper.find('.fw-dropdown-value').classes()).toContain('is-placeholder')

        await wrapper.setProps({ modelValue: 'agency' })
        expect(wrapper.find('.fw-dropdown-value').text()).toBe('Uitzendbureau voert uren in')
        expect(wrapper.find('.fw-dropdown-value').classes()).not.toContain('is-placeholder')
    })

    it('wires the combobox, listbox and options', () => {
        const wrapper = render()

        expect(field(wrapper).attributes()).toMatchObject({
            id: 'own',
            role: 'combobox',
            'aria-haspopup': 'listbox',
            'aria-expanded': 'false',
            'aria-controls': 'own-list',
            'aria-label': 'Eigenaarschap',
        })
        expect(list(wrapper).attributes('id')).toBe('own-list')
        expect(list(wrapper).attributes('aria-label')).toBe('Eigenaarschap')
        expect(items(wrapper).map(item => item.attributes('id'))).toEqual(['own-opt-0', 'own-opt-1', 'own-opt-2', 'own-opt-3'])
        expect(items(wrapper)[2].attributes('aria-disabled')).toBe('true')
    })

    it('labels the list by the field when there is no aria-label', () => {
        const wrapper = render({ ariaLabel: undefined })

        expect(field(wrapper).attributes('aria-label')).toBeUndefined()
        expect(list(wrapper).attributes('aria-labelledby')).toBe('own')
    })

    it('opens and closes on click, through v-model:open', async () => {
        const wrapper = render()

        await field(wrapper).trigger('click')
        expect(isOpen(wrapper)).toBe(true)
        expect(field(wrapper).attributes('aria-expanded')).toBe('true')
        expect(wrapper.emitted('update:open')?.[0]).toEqual([true])

        await field(wrapper).trigger('click')
        expect(isOpen(wrapper)).toBe(false)
        expect(wrapper.emitted('update:open')?.[1]).toEqual([false])
    })

    it('renders open from the open prop', () => {
        const wrapper = render({ open: true })

        expect(isOpen(wrapper)).toBe(true)
        expect(wrapper.find('.fw-dropdown').classes()).toContain('is-open')
    })

    it('chooses an option on click and closes', async () => {
        const wrapper = render({ open: true })

        await items(wrapper)[1].trigger('click')

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['agency'])
        expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
    })

    it('marks the chosen option with aria-selected and a check icon', () => {
        const wrapper = render({ modelValue: 'agency' })

        expect(items(wrapper).map(item => item.attributes('aria-selected'))).toEqual(['false', 'true', 'false', 'false'])
        expect(items(wrapper)[1].classes()).toContain('is-selected')
        expect(items(wrapper)[1].find('.ph-check').exists()).toBe(true)
        expect(items(wrapper)[0].find('.ph-check').exists()).toBe(false)
    })

    it('ignores clicks on disabled options', async () => {
        const wrapper = render({ open: true })

        await items(wrapper)[2].trigger('click')

        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
        expect(isOpen(wrapper)).toBe(true)
    })

    it('shows the second line for a description', () => {
        const wrapper = render()

        expect(items(wrapper)[1].find('.fw-dropdown-option-description').text()).toBe('De klant keurt de uren goed of af.')
    })

    it('turns the caret up while open', async () => {
        const wrapper = render()
        expect(wrapper.find('.ph-caret-down').exists()).toBe(true)

        await field(wrapper).trigger('click')
        expect(wrapper.find('.ph-caret-up').exists()).toBe(true)
    })

    it('opens on ArrowDown with the chosen option active', async () => {
        const wrapper = render({ modelValue: 'agency' })

        await key(wrapper, 'ArrowDown')

        expect(isOpen(wrapper)).toBe(true)
        expect(field(wrapper).attributes('aria-activedescendant')).toBe('own-opt-1')
    })

    it('moves with the arrow keys, skipping disabled options and wrapping', async () => {
        const wrapper = render()
        await key(wrapper, 'ArrowDown')
        expect(field(wrapper).attributes('aria-activedescendant')).toBe('own-opt-0')

        await key(wrapper, 'ArrowDown')
        await key(wrapper, 'ArrowDown')
        expect(field(wrapper).attributes('aria-activedescendant')).toBe('own-opt-3')

        await key(wrapper, 'ArrowDown')
        expect(field(wrapper).attributes('aria-activedescendant')).toBe('own-opt-0')

        await key(wrapper, 'ArrowUp')
        expect(field(wrapper).attributes('aria-activedescendant')).toBe('own-opt-3')
        expect(items(wrapper)[3].classes()).toContain('is-active')
    })

    it('jumps to the first and last enabled option with Home and End', async () => {
        const wrapper = render({ options: [...options, { value: 'x', label: 'X', disabled: true }] })
        await key(wrapper, 'ArrowDown')

        await key(wrapper, 'End')
        expect(field(wrapper).attributes('aria-activedescendant')).toBe('own-opt-3')

        await key(wrapper, 'Home')
        expect(field(wrapper).attributes('aria-activedescendant')).toBe('own-opt-0')
    })

    it('chooses the active option with Enter or Space', async () => {
        const wrapper = render()

        await key(wrapper, 'Enter')
        expect(isOpen(wrapper)).toBe(true)
        await key(wrapper, 'ArrowDown')
        await key(wrapper, 'Enter')
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['agency'])
        expect(isOpen(wrapper)).toBe(false)

        await key(wrapper, ' ')
        await key(wrapper, 'ArrowDown')
        await key(wrapper, ' ')
        expect(wrapper.emitted('update:modelValue')?.[1]).toEqual(['first'])
    })

    it('closes on Escape and Tab', async () => {
        const wrapper = render()

        await key(wrapper, 'ArrowDown')
        await key(wrapper, 'Escape')
        expect(isOpen(wrapper)).toBe(false)

        await key(wrapper, 'ArrowDown')
        await key(wrapper, 'Tab')
        expect(isOpen(wrapper)).toBe(false)
    })

    it('closes on a pointerdown outside and removes the listener', async () => {
        const removeSpy = vi.spyOn(document, 'removeEventListener')
        const wrapper = render()
        await field(wrapper).trigger('click')

        document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        await wrapper.vm.$nextTick()

        expect(isOpen(wrapper)).toBe(false)
        expect(removeSpy).toHaveBeenCalledWith('pointerdown', expect.any(Function), true)
        removeSpy.mockRestore()
    })

    it('stays open on a pointerdown inside', async () => {
        const wrapper = render({ open: true })

        items(wrapper)[0].element.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        await wrapper.vm.$nextTick()

        expect(isOpen(wrapper)).toBe(true)
    })

    it('does not open when disabled', async () => {
        const wrapper = render({ disabled: true })

        await key(wrapper, 'ArrowDown')

        expect(field(wrapper).attributes('disabled')).toBeDefined()
        expect(wrapper.find('.fw-dropdown').classes()).toContain('is-disabled')
        expect(isOpen(wrapper)).toBe(false)
    })

    it('takes the card class for surface card', () => {
        expect(render().find('.fw-dropdown').classes()).not.toContain('fw-dropdown-on-card')
        expect(render({ surface: 'card' }).find('.fw-dropdown').classes()).toContain('fw-dropdown-on-card')
    })

    it('generates an id when none is given', () => {
        const wrapper = render({ id: undefined })
        const id = field(wrapper).attributes('id')

        expect(id).toMatch(/^fw-dropdown-/)
        expect(list(wrapper).attributes('id')).toBe(`${id}-list`)
    })
})
