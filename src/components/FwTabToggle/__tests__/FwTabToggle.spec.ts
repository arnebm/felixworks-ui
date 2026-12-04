import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwTabToggle from '../FwTabToggle.vue'

const options = [
    { value: 'a', label: 'Aangemeld', panelId: 'panel-a' },
    { value: 'b', label: 'Afgemeld', panelId: 'panel-b' },
    { value: 'c', label: 'Archief', disabled: true },
]

function tabs(props: Record<string, unknown> = {}) {
    return mount(FwTabToggle, {
        props: { ariaLabel: 'Lijsten', options, modelValue: 'a', 'onUpdate:modelValue': vi.fn(), id: 'lists', ...props },
    })
}

function lastEmitted(wrapper: ReturnType<typeof tabs>) {
    const events = wrapper.emitted('update:modelValue') ?? []
    return events[events.length - 1]
}

describe('FwTabToggle', () => {
    it('is a named tablist of tab buttons, the selected one in the tab order', () => {
        const wrapper = tabs()
        const list = wrapper.find('[role="tablist"]')
        const buttons = wrapper.findAll('[role="tab"]')

        expect(list.attributes('aria-label')).toBe('Lijsten')
        expect(buttons).toHaveLength(3)
        expect(buttons[0].attributes()).toMatchObject({ 'aria-selected': 'true', tabindex: '0', 'aria-controls': 'panel-a', id: 'lists-a' })
        expect(buttons[1].attributes()).toMatchObject({ 'aria-selected': 'false', tabindex: '-1' })
        expect(buttons[2].attributes('disabled')).toBeDefined()
    })

    it('selects a tab on click', async () => {
        const wrapper = tabs()

        await wrapper.findAll('[role="tab"]')[1].trigger('click')

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['b'])
    })

    it('moves with the arrow keys, wrapping and skipping disabled tabs', async () => {
        const wrapper = tabs({ modelValue: 'b' })
        const list = wrapper.find('[role="tablist"]')

        await list.trigger('keydown', { key: 'ArrowRight' })
        expect(lastEmitted(wrapper)).toEqual(['a'])

        await list.trigger('keydown', { key: 'ArrowLeft' })
        expect(lastEmitted(wrapper)).toEqual(['a'])

        await list.trigger('keydown', { key: 'End' })
        expect(lastEmitted(wrapper)).toEqual(['b'])
    })

    it('sets the layout class, fill by default', () => {
        expect(tabs().classes()).toContain('fw-tab-toggle-fill')
        expect(tabs({ layout: 'start' }).classes()).toContain('fw-tab-toggle-start')
    })

    it('is a nav of links with aria-current when options have `to`', async () => {
        const push = vi.fn(() => Promise.resolve())
        const $router = { push, resolve: (to: unknown) => ({ href: `/app${String(to)}` }) }
        const wrapper = mount(FwTabToggle, {
            props: {
                ariaLabel: 'Secties',
                modelValue: 'profile',
                options: [{ value: 'profile', label: 'Profiel', to: '/profile' }, { value: 'docs', label: 'Documenten', to: '/docs' }],
            },
            global: { config: { globalProperties: { $router } } },
        })
        const links = wrapper.findAll('a')

        expect(wrapper.element.tagName).toBe('NAV')
        expect(wrapper.attributes('aria-label')).toBe('Secties')
        expect(wrapper.find('[role="tablist"]').exists()).toBe(false)
        expect(links[0].attributes()).toMatchObject({ href: '/app/profile', 'aria-current': 'page' })
        expect(links[1].attributes('aria-current')).toBeUndefined()

        await links[1].trigger('click', { button: 0 })

        expect(push).toHaveBeenCalledWith('/docs')
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['docs'])
    })

    it('shows a skeleton bar per tab while loading, with nothing to click', () => {
        const wrapper = tabs({ skeleton: true })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.findAll('.fw-skeleton')).toHaveLength(3)
        expect(wrapper.find('button').exists()).toBe(false)
        expect(wrapper.find('[role="tablist"]').exists()).toBe(false)
        expect(wrapper.text()).toBe('')
    })

    it('shows two bars while loading without options', () => {
        const wrapper = tabs({ skeleton: true, options: [] })

        expect(wrapper.findAll('.fw-skeleton')).toHaveLength(2)
    })
})
