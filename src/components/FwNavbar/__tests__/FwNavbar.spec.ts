import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwNavbar from '../FwNavbar.vue'

import type { VueWrapper } from '@vue/test-utils'

const items = [
    { value: 'planning', label: 'Planning', to: '/planning', icon: 'calendar-blank' as const },
    { value: 'employees', label: 'Medewerkers', to: '/employees' },
    { value: 'help', label: 'Help', href: 'https://help.example.com' },
]

const mounted: VueWrapper[] = []

function navbar(props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) {
    const wrapper = mount(FwNavbar, {
        props: { ariaLabel: 'Hoofdmenu', menuLabel: 'Menu', items, modelValue: 'planning', ...props },
        attachTo: document.body,
        ...options,
    })
    mounted.push(wrapper)
    return wrapper
}

afterEach(() => {
    mounted.splice(0).forEach(wrapper => wrapper.unmount())
})

describe('FwNavbar', () => {
    it('is a header with a named nav landmark', () => {
        const wrapper = navbar()

        expect(wrapper.element.tagName).toBe('HEADER')
        expect(wrapper.find('nav').attributes('aria-label')).toBe('Hoofdmenu')
    })

    it('renders the items as links, the current one with aria-current="page"', () => {
        const links = navbar().findAll('.fw-navbar-item')

        expect(links.map(link => link.text())).toEqual(['Planning', 'Medewerkers', 'Help'])
        expect(links[0].attributes()).toMatchObject({ href: '/planning', 'aria-current': 'page' })
        expect(links[0].find('.ph-calendar-blank').exists()).toBe(true)
        expect(links[1].attributes('aria-current')).toBeUndefined()
        expect(links[2].attributes('href')).toBe('https://help.example.com')
    })

    it('sets v-model on a click and navigates through the router when there is one', async () => {
        const push = vi.fn(() => Promise.resolve())
        const $router = { push, resolve: (to: unknown) => ({ href: `/app${String(to)}` }) }
        const wrapper = navbar({}, { global: { config: { globalProperties: { $router } } } })
        const links = wrapper.findAll('a')

        expect(links[1].attributes('href')).toBe('/app/employees')

        await links[1].trigger('click', { button: 0 })

        expect(push).toHaveBeenCalledWith('/employees')
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['employees'])
    })

    it('leaves a modified click and a plain href to the browser', async () => {
        const push = vi.fn(() => Promise.resolve())
        const $router = { push, resolve: (to: unknown) => ({ href: String(to) }) }
        const wrapper = navbar({}, { global: { config: { globalProperties: { $router } } } })
        const links = wrapper.findAll('a')

        await links[1].trigger('click', { button: 0, ctrlKey: true })
        await links[2].trigger('click', { button: 0 })

        expect(push).not.toHaveBeenCalled()
    })

    it('renders an item without to or href as a button', async () => {
        const wrapper = navbar({ items: [{ value: 'a', label: 'Overzicht' }, { value: 'b', label: 'Kaart' }], modelValue: 'a' })
        const buttons = wrapper.findAll('.fw-navbar-item')

        expect(buttons[0].element.tagName).toBe('BUTTON')
        expect(buttons[0].attributes()).toMatchObject({ type: 'button', 'aria-current': 'true' })

        await buttons[1].trigger('click')

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['b'])
    })

    it('wires the menu button to the item panel and toggles menuOpen', async () => {
        const wrapper = navbar()
        const toggle = wrapper.find('.fw-navbar-toggle')
        const list = wrapper.find('ul.fw-navbar-items')

        expect(toggle.text()).toBe('Menu')
        expect(toggle.attributes('aria-expanded')).toBe('false')
        expect(toggle.attributes('aria-controls')).toBe(list.attributes('id'))

        await toggle.trigger('click')

        expect(wrapper.emitted('update:menuOpen')?.[0]).toEqual([true])
        expect(toggle.attributes('aria-expanded')).toBe('true')
        expect(wrapper.classes()).toContain('fw-navbar-open')
        expect(toggle.find('.ph-x').exists()).toBe(true)
    })

    it('closes the menu with Escape and puts focus back on the menu button', async () => {
        const wrapper = navbar({ menuOpen: true, 'onUpdate:menuOpen': vi.fn() })
        const link = wrapper.find('a')
        ;(link.element as HTMLElement).focus()

        await link.trigger('keydown', { key: 'Escape' })
        await wrapper.vm.$nextTick()

        expect(wrapper.emitted('update:menuOpen')?.[0]).toEqual([false])
        expect(document.activeElement).toBe(wrapper.find('.fw-navbar-toggle').element)
    })

    it('closes the menu after choosing an item and on a click outside', async () => {
        const chosen = navbar({ menuOpen: true, items: [{ value: 'a', label: 'Overzicht' }] })
        await chosen.find('.fw-navbar-item').trigger('click')
        expect(chosen.emitted('update:menuOpen')?.[0]).toEqual([false])

        const outside = navbar({ menuOpen: true })
        await outside.find('.fw-navbar-toggle').trigger('keydown', { key: 'a' })
        expect(outside.emitted('update:menuOpen')).toBeUndefined()
        document.body.click()
        expect(outside.emitted('update:menuOpen')?.[0]).toEqual([false])
    })

    it('without items, the menu button controls the app menu', async () => {
        const wrapper = navbar({ items: [], menuControls: 'main-menu' })
        const toggle = wrapper.find('.fw-navbar-toggle')

        expect(wrapper.find('ul.fw-navbar-items').exists()).toBe(false)
        expect(toggle.attributes('aria-controls')).toBe('main-menu')

        expect(toggle.find('.ph-fill.ph-caret-down').exists()).toBe(true)
        await toggle.trigger('click')
        expect(wrapper.emitted('update:menuOpen')?.[0]).toEqual([true])
        expect(toggle.find('.ph-list').exists()).toBe(true)
        await wrapper.setProps({ menuOpen: true })
        expect(toggle.find('.ph-fill.ph-caret-up').exists()).toBe(true)
    })

    it('has no caret on the menu button when it opens the item panel', () => {
        expect(navbar().find('.fw-navbar-toggle .fw-navbar-toggle-caret').exists()).toBe(false)
    })

    it('shows the title in an h1, or the title slot', () => {
        expect(navbar({ title: 'Planning' }).find('h1').text()).toBe('Planning')
        expect(navbar({}, { slots: { title: '<span class="custom">Evenement</span>' } }).find('h1 .custom').text()).toBe('Evenement')
        expect(navbar().find('h1').exists()).toBe(false)
    })

    it('puts the start group, the title and the end group in the bar as its three columns', () => {
        const wrapper = navbar({ title: 'Planning' }, { slots: { logo: '<img alt="Felix" src="logo.svg">' } })
        const columns = wrapper.findAll('.fw-navbar-bar > *').map(column => column.classes()[0])

        expect(columns).toEqual(['fw-navbar-start', 'fw-navbar-title', 'fw-navbar-end'])
        expect(wrapper.find('.fw-navbar-start .fw-navbar-logo').exists()).toBe(true)
        expect(wrapper.find('.fw-navbar-start nav').exists()).toBe(true)
    })

    it('warns in development about an action that is not FwButton outline-inverse', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        navbar({}, { slots: { actions: '<button class="btn fw-button fw-button-outline">Exporteren</button>' } })
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('outline-inverse'))
        warn.mockClear()
        navbar({}, { slots: { actions: '<button class="btn fw-button fw-button-outline-inverse">Exporteren</button>' } })
        expect(warn).not.toHaveBeenCalledWith(expect.stringContaining('outline-inverse'))
        warn.mockRestore()
    })

    it('renders the logo and actions slots', () => {
        const wrapper = navbar({}, { slots: { logo: '<img alt="Felix" src="logo.svg">', actions: '<button class="export">Exporteren</button>' } })

        expect(wrapper.find('.fw-navbar-logo img').attributes('alt')).toBe('Felix')
        expect(wrapper.find('.fw-navbar-actions .export').text()).toBe('Exporteren')
    })

    it('shows the user with an avatar and a detail line, not interactive without a menu', () => {
        const wrapper = navbar({ userName: 'Jan de Vries', userDetail: 'Ahoy Rotterdam' })
        const user = wrapper.find('.fw-navbar-user-toggle')

        expect(user.element.tagName).toBe('DIV')
        expect(user.find('.fw-avatar').text()).toBe('JV')
        expect(user.find('.fw-navbar-user-name').text()).toBe('Jan de Vries')
        expect(user.find('.fw-navbar-user-detail').text()).toBe('Ahoy Rotterdam')
    })

    it('opens the user menu with Bootstrap\'s dropdown', async () => {
        const wrapper = navbar(
            { userName: 'Jan de Vries' },
            { slots: { 'user-menu': '<li><a class="dropdown-item" href="/logout">Uitloggen</a></li>' } },
        )
        const toggle = wrapper.find('button.fw-navbar-user-toggle')

        expect(toggle.attributes()).toMatchObject({ 'aria-expanded': 'false', 'data-bs-toggle': 'dropdown' })
        expect(wrapper.find('.dropdown-menu .dropdown-item').text()).toBe('Uitloggen')

        await toggle.trigger('click')

        expect(toggle.attributes('aria-expanded')).toBe('true')
        expect(wrapper.find('.dropdown-menu').classes()).toContain('show')
    })

    it('forwards attributes to the root', () => {
        const wrapper = navbar({ id: 'top', class: 'sticky-top', 'data-test': 'nav' })

        expect(wrapper.attributes()).toMatchObject({ id: 'top', 'data-test': 'nav' })
        expect(wrapper.classes()).toContain('sticky-top')
    })

    it('shows skeleton shapes while loading, with nothing to click or focus', () => {
        const wrapper = navbar(
            { skeleton: true, title: 'Planning', userName: 'Jan de Vries' },
            { slots: { logo: '<a href="/">Felix</a>', actions: '<button>Exporteren</button>' } },
        )

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.findAll('.fw-navbar-skeleton-item')).toHaveLength(3)
        expect(wrapper.find('.fw-navbar-user .fw-avatar-skeleton').exists()).toBe(true)
        expect(wrapper.findAll('.fw-skeleton').length).toBeGreaterThanOrEqual(5)
        expect(wrapper.find('button').exists()).toBe(false)
        expect(wrapper.find('nav').exists()).toBe(false)
        expect(wrapper.find('h1').exists()).toBe(false)
        expect(wrapper.find('.fw-navbar-logo').attributes('inert')).toBeDefined()
        expect(wrapper.text()).toBe('Felix')
    })
})
