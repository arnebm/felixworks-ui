import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { Dropdown } from 'bootstrap'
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

const field = (wrapper: Wrapper) => wrapper.find('.fw-dropdown-control')
const list = (wrapper: Wrapper) => wrapper.find('.fw-dropdown-list')
const items = (wrapper: Wrapper) => wrapper.findAll('[role="menuitemradio"]')
const isOpen = (wrapper: Wrapper) => list(wrapper).classes().includes('show')
const key = async (wrapper: Wrapper, element: Element, name: string) => {
    element.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }))
    await wrapper.vm.$nextTick()
}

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

    it('uses Bootstrap dropdown markup with its own option buttons', () => {
        const wrapper = render()

        expect(wrapper.find('.fw-dropdown').classes()).toContain('dropdown')
        expect(field(wrapper).attributes()).toMatchObject({
            id: 'own',
            'data-bs-toggle': 'dropdown',
            'aria-expanded': 'false',
            'aria-controls': 'own-list',
            'aria-label': 'Eigenaarschap',
        })
        expect(list(wrapper).classes()).toContain('dropdown-menu')
        expect(list(wrapper).attributes('id')).toBe('own-list')
        expect(list(wrapper).attributes('aria-label')).toBe('Eigenaarschap')
        expect(items(wrapper)).toHaveLength(4)
        items(wrapper).forEach((item) => {
            expect(item.element.tagName).toBe('BUTTON')
            expect(item.classes()).toContain('dropdown-item')
        })
        expect(items(wrapper)[2].attributes('disabled')).toBeDefined()
    })

    it('names the field by its label followed by its value', async () => {
        const wrapper = render()

        expect(field(wrapper).attributes('aria-labelledby')).toBe('own own-value')
        expect(wrapper.find('#own-value').text()).toBe('Selecteer')
        await wrapper.setProps({ modelValue: 'agency' })
        expect(wrapper.find('#own-value').text()).toBe('Uitzendbureau voert uren in')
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
        expect(field(wrapper).attributes('aria-expanded')).toBe('false')
        expect(wrapper.emitted('update:open')?.[1]).toEqual([false])
    })

    it('renders open from the open prop and closes when it turns false', async () => {
        const wrapper = render({ open: true })

        expect(isOpen(wrapper)).toBe(true)
        expect(wrapper.find('.fw-dropdown').classes()).toContain('is-open')

        await wrapper.setProps({ open: false })
        expect(isOpen(wrapper)).toBe(false)
    })

    it('chooses an option on click, closes and returns focus to the field', async () => {
        const wrapper = render({ open: true })

        await items(wrapper)[1].trigger('click')

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['agency'])
        expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
        expect(isOpen(wrapper)).toBe(false)
        expect(document.activeElement).toBe(field(wrapper).element)
    })

    it('marks the chosen option with aria-checked and a check icon', () => {
        const wrapper = render({ modelValue: 'agency' })

        expect(items(wrapper).map(item => item.attributes('aria-checked'))).toEqual(['false', 'true', 'false', 'false'])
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

    it('opens on ArrowDown and moves focus through the enabled options', async () => {
        // Bootstrap only focuses options it sees as visible; jsdom gives every element an empty layout.
        const rects = vi.spyOn(Element.prototype, 'getClientRects').mockReturnValue([new DOMRect(0, 0, 1, 1)] as unknown as DOMRectList)
        const wrapper = render()
        const control = field(wrapper).element as HTMLElement
        control.focus()

        await key(wrapper, field(wrapper).element, 'ArrowDown')
        expect(isOpen(wrapper)).toBe(true)
        expect(document.activeElement).toBe(items(wrapper)[0].element)

        await key(wrapper, document.activeElement!, 'ArrowDown')
        expect(document.activeElement).toBe(items(wrapper)[1].element)

        await key(wrapper, document.activeElement!, 'ArrowDown')
        expect(document.activeElement).toBe(items(wrapper)[3].element)
        rects.mockRestore()
    })

    it('closes on Escape and returns focus to the field', async () => {
        const wrapper = render()
        const control = field(wrapper).element as HTMLElement
        control.focus()
        await key(wrapper, field(wrapper).element, 'ArrowDown')

        await key(wrapper, document.activeElement!, 'Escape')

        expect(isOpen(wrapper)).toBe(false)
        expect(document.activeElement).toBe(field(wrapper).element)
        expect(wrapper.emitted('update:open')?.slice(-1)[0]).toEqual([false])
    })

    it('closes on a click outside', async () => {
        const wrapper = render()
        await field(wrapper).trigger('click')

        document.body.click()
        await wrapper.vm.$nextTick()

        expect(isOpen(wrapper)).toBe(false)
    })

    it('does not open when disabled', async () => {
        const wrapper = render({ disabled: true, open: true })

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

    it('disposes the Bootstrap dropdown on unmount', () => {
        const wrapper = render()
        const element = field(wrapper).element

        expect(Dropdown.getInstance(element)).not.toBeNull()
        wrapper.unmount()
        mounted.splice(mounted.indexOf(wrapper), 1)
        expect(Dropdown.getInstance(element)).toBeNull()
    })
})
