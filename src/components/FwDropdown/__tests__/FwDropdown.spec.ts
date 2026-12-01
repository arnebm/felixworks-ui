import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwDropdown from '../FwDropdown.vue'

import type { RadioOption } from '../FwDropdown.types'

const options: RadioOption[] = [
    { id: 1, label: 'Amsterdam Centrum', value: 'ams' },
    { id: 2, label: 'Rotterdam', value: 'rtm', description: '(2 diensten open)' },
    { id: 3, label: 'Utrecht', value: 'utr', disabled: true },
]

const mounted: ReturnType<typeof mount>[] = []

function render(props: Record<string, unknown> = {}) {
    const wrapper = mount(FwDropdown, {
        props: { id: 'location', options, placeholder: 'Kies een locatie', ...props },
        attachTo: document.body,
    })
    mounted.push(wrapper)
    return wrapper
}

const menu = (wrapper: ReturnType<typeof mount>) => wrapper.find('.fw-dropdown-menu')
const isOpen = (wrapper: ReturnType<typeof mount>) => (menu(wrapper).element as HTMLElement).style.display !== 'none'

afterEach(() => {
    mounted.splice(0).forEach(wrapper => wrapper.unmount())
    vi.useRealTimers()
})

describe('FwDropdown', () => {
    it('shows the placeholder, or the selected label', async () => {
        const wrapper = render()
        expect(wrapper.find('.fw-dropdown-trigger').text()).toBe('Kies een locatie')

        await wrapper.setProps({ modelValue: options[1] })
        expect(wrapper.find('.fw-dropdown-trigger').text()).toBe('Rotterdam')
    })

    it('wires the trigger, menu and options by id', () => {
        const wrapper = render()
        const trigger = wrapper.find('button')

        expect(trigger.attributes('id')).toBe('dropdown-toggle-location')
        expect(trigger.attributes('aria-haspopup')).toBe('true')
        expect(trigger.attributes('aria-controls')).toBe('dropdown-menu-location')
        expect(menu(wrapper).attributes('id')).toBe('dropdown-menu-location')
        expect(wrapper.find('[role="radiogroup"]').attributes('aria-labelledby')).toBe('dropdown-toggle-location')
        expect(wrapper.findAll('input').map(input => input.attributes('id'))).toEqual(['radio-location-1', 'radio-location-2', 'radio-location-3'])
        expect(wrapper.findAll('input').every(input => input.attributes('name') === 'location')).toBe(true)
    })

    it('opens and closes on trigger click', async () => {
        const wrapper = render()
        const trigger = wrapper.find('button')

        await trigger.trigger('click')
        expect(isOpen(wrapper)).toBe(true)
        expect(trigger.attributes('aria-expanded')).toBe('true')
        expect(wrapper.emitted('open')).toHaveLength(1)

        await trigger.trigger('click')
        expect(isOpen(wrapper)).toBe(false)
        expect(trigger.attributes('aria-expanded')).toBe('false')
        expect(wrapper.emitted('close')).toHaveLength(1)
    })

    it('selects an option and closes', async () => {
        vi.useFakeTimers()
        const wrapper = render()
        await wrapper.find('button').trigger('click')

        await wrapper.findAll('input')[1].setValue(true)
        await wrapper.findAll('label')[1].trigger('click')
        vi.runAllTimers()
        await wrapper.vm.$nextTick()

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([options[1]])
        expect(wrapper.emitted('change')?.[0]).toEqual([options[1]])
        expect(isOpen(wrapper)).toBe(false)
        expect(document.activeElement).toBe(wrapper.find('button').element)
    })

    it('marks the selected option', () => {
        const wrapper = render({ modelValue: options[0] })

        expect(wrapper.findAll('label')[0].classes()).toContain('is-selected')
        expect((wrapper.findAll('input')[0].element as HTMLInputElement).checked).toBe(true)
    })

    it('keeps disabled options out of reach', async () => {
        vi.useFakeTimers()
        const wrapper = render()
        await wrapper.find('button').trigger('click')

        expect(wrapper.findAll('input')[2].attributes('disabled')).toBeDefined()
        await wrapper.findAll('label')[2].trigger('click')
        vi.runAllTimers()

        expect(isOpen(wrapper)).toBe(true)
    })

    it('closes on a pointerdown outside and removes the listener', async () => {
        const removeSpy = vi.spyOn(document, 'removeEventListener')
        const wrapper = render()
        await wrapper.find('button').trigger('click')

        document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        await wrapper.vm.$nextTick()

        expect(isOpen(wrapper)).toBe(false)
        expect(removeSpy).toHaveBeenCalledWith('pointerdown', expect.any(Function), true)
        removeSpy.mockRestore()
    })

    it('opens with ArrowDown and focuses the selected option', async () => {
        const wrapper = render({ modelValue: options[1] })

        await wrapper.find('button').trigger('keydown', { key: 'ArrowDown' })
        await wrapper.vm.$nextTick()

        expect(isOpen(wrapper)).toBe(true)
        expect(document.activeElement).toBe(wrapper.findAll('input')[1].element)
    })

    it('focuses the first enabled option without a selection', async () => {
        const wrapper = render()

        await wrapper.find('button').trigger('keydown', { key: 'ArrowDown' })
        await wrapper.vm.$nextTick()

        expect(document.activeElement).toBe(wrapper.findAll('input')[0].element)
    })

    it('closes on Escape and returns focus to the trigger', async () => {
        const wrapper = render()
        await wrapper.find('button').trigger('keydown', { key: 'ArrowDown' })
        await wrapper.vm.$nextTick()

        await wrapper.findAll('input')[0].trigger('keydown', { key: 'Escape' })

        expect(isOpen(wrapper)).toBe(false)
        expect(document.activeElement).toBe(wrapper.find('button').element)
    })

    it('chooses the focused option on Enter and closes', async () => {
        const wrapper = render()
        await wrapper.find('button').trigger('keydown', { key: 'ArrowDown' })
        await wrapper.vm.$nextTick()

        await wrapper.findAll('input')[0].trigger('keydown', { key: 'Enter' })

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([options[0]])
        expect(isOpen(wrapper)).toBe(false)
        expect(document.activeElement).toBe(wrapper.find('button').element)
    })

    it('does not open when disabled', async () => {
        const wrapper = render({ disabled: true })

        await wrapper.find('button').trigger('keydown', { key: 'ArrowDown' })

        expect(wrapper.find('button').attributes('disabled')).toBeDefined()
        expect(isOpen(wrapper)).toBe(false)
    })

    it('shows spinners and the loading label while loading', () => {
        const wrapper = render({ loading: true, loadingLabel: 'Laden' })

        expect(wrapper.find('.fw-dropdown-spinner-inline').exists()).toBe(true)
        expect(wrapper.find('[role="radiogroup"]').attributes('aria-busy')).toBe('true')
        expect(wrapper.find('.fw-dropdown-loading .fw-dropdown-sr').text()).toBe('Laden')
    })

    it('renders the trigger slot with the selection', () => {
        const wrapper = mount(FwDropdown, {
            props: { options, modelValue: options[0] },
            slots: { default: '<template #default="{ selected }">Gekozen: {{ selected.label }}</template>' },
        })
        mounted.push(wrapper)

        expect(wrapper.find('button').text()).toBe('Gekozen: Amsterdam Centrum')
    })

    it('hides the caret with showCaretDown false', () => {
        const wrapper = render({ showCaretDown: false })

        expect(wrapper.find('.fw-dropdown-caret').exists()).toBe(false)
    })

    it('opens and closes through the exposed methods', async () => {
        const wrapper = render()

        ;(wrapper.vm as unknown as { open: () => void }).open()
        await wrapper.vm.$nextTick()
        expect(isOpen(wrapper)).toBe(true)

        ;(wrapper.vm as unknown as { close: () => void }).close()
        await wrapper.vm.$nextTick()
        expect(isOpen(wrapper)).toBe(false)
    })
})
