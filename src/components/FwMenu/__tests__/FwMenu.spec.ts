import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import FwMenu from '../FwMenu.vue'

import type { FwMenuGroup, FwMenuItem } from '../FwMenu.types'

const tiles: FwMenuItem[] = [
    { icon: 'calendar-blank', key: 'planning', label: 'Planning' },
    { badge: 3, badgeLabel: '3 nieuwe aanvragen', icon: 'handshake', key: 'connect', label: 'Felix Connect' },
]
const groups: FwMenuGroup[] = [
    { column: 'start', title: 'Beheer', items: [
        { icon: 'users', key: 'employees', label: 'Medewerkers' },
        { href: '/logout', icon: 'sign-out', key: 'logout', label: 'Uitloggen' },
    ] },
    { column: 'end', title: 'Mijn felix', items: [{ icon: 'receipt', key: 'billing', label: 'Facturatie' }] },
    { column: 'end', languages: true, title: 'Taal' },
]
const languages = [
    { label: 'Nederlands', value: 'nl' },
    { label: 'English', value: 'en' },
]
const base = { closeLabel: 'Menu sluiten', groups, languages, tiles, title: 'Menu' }

const inline = (props: Record<string, unknown> = {}) => mount(FwMenu, { props: { ...base, inline: true, ...props } })

describe('FwMenu', () => {
    afterEach(() => {
        vi.restoreAllMocks()
        document.body.innerHTML = ''
    })

    it('renders a named dialog with a title, tiles and groups', () => {
        const wrapper = inline()
        const dialog = wrapper.find('[role="dialog"]')
        const title = wrapper.find('.fw-menu-title')

        expect(dialog.attributes('aria-labelledby')).toBe(title.attributes('id'))
        expect(title.text()).toBe('Menu')
        expect(wrapper.findAll('.fw-menu-tile').map(tile => tile.text())).toEqual(['Planning', 'Felix Connect 3, 3 nieuwe aanvragen'])
        expect(wrapper.findAll('.fw-menu-group-title').map(group => group.text())).toEqual(['Beheer', 'Mijn felix', 'Taal'])
    })

    it('names each link list by its group title', () => {
        const wrapper = inline()
        const list = wrapper.find('.fw-menu-links')

        expect(wrapper.find(`#${list.attributes('aria-labelledby')}`).text()).toBe('Beheer')
    })

    it('places the groups row by row, starting a new row when the cell is taken', () => {
        const wrapper = inline()
        const cells = wrapper.findAll('.fw-menu-group').map(group => {
            const { gridRow, gridColumn } = (group.element as HTMLElement).style
            return [gridRow, gridColumn]
        })

        expect(cells).toEqual([['1', '1'], ['1', '2'], ['2', '2']])
    })

    it('renders an item as a link with href, else as a button', () => {
        const wrapper = inline()
        const links = wrapper.findAll('.fw-menu-link')

        expect(links[0].element.tagName).toBe('BUTTON')
        expect(links[0].attributes('type')).toBe('button')
        expect(links[1].element.tagName).toBe('A')
        expect(links[1].attributes('href')).toBe('/logout')
    })

    it('emits select and asks to close when an item is chosen', async () => {
        const wrapper = inline({ inline: false, open: true })
        await nextTick()

        await wrapper.findComponent({ name: 'FwMenu' }).vm.$nextTick()
        const tile = document.body.querySelector<HTMLElement>('.fw-menu-tile')
        tile?.click()

        expect(wrapper.emitted('select')?.[0]).toEqual([tiles[0]])
        expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
        wrapper.unmount()
    })

    it('does not select a disabled item', async () => {
        const wrapper = inline({ tiles: [{ ...tiles[0], disabled: true }] })
        const tile = wrapper.find('.fw-menu-tile')

        expect(tile.attributes('disabled')).toBeDefined()
        await tile.trigger('click')

        expect(wrapper.emitted('select')).toBeUndefined()
    })

    it('reads the count dot as its label', () => {
        const badge = inline().findAll('.fw-menu-tile')[1]

        expect(badge.find('.fw-menu-badge').attributes('aria-hidden')).toBe('true')
        expect(badge.find('.visually-hidden').text()).toBe(', 3 nieuwe aanvragen')
    })

    it('hides an empty count and shows a skeleton dot while it loads', () => {
        const wrapper = inline({ tiles: [{ ...tiles[0], badge: 0 }, { ...tiles[1], badge: 'loading' }] })
        const [empty, loading] = wrapper.findAll('.fw-menu-tile')

        expect(empty.find('.fw-menu-badge').exists()).toBe(false)
        expect(loading.find('.fw-menu-badge-loading .fw-skeleton').exists()).toBe(true)
        expect(loading.find('.fw-menu-badge-loading').attributes('aria-hidden')).toBe('true')
    })

    it('shows the languages as radios with v-model:language', async () => {
        const wrapper = inline({ language: 'nl' })
        const group = wrapper.find('[role="radiogroup"]')
        const radios = group.findAll('input[type="radio"]')

        expect(wrapper.find(`#${group.attributes('aria-labelledby')}`).text()).toBe('Taal')
        expect(radios.map(radio => (radio.element as HTMLInputElement).checked)).toEqual([true, false])
        expect(new Set(radios.map(radio => radio.attributes('name'))).size).toBe(1)

        await radios[1].setValue(true)

        expect(wrapper.emitted('update:language')?.[0]).toEqual(['en'])
    })

    it('names the close button', () => {
        const close = inline().find('.fw-menu-close')

        expect(close.attributes('aria-label')).toBe('Menu sluiten')
    })

    it('teleports to the body as a Bootstrap modal and takes the theme of its place', async () => {
        const host = document.createElement('div')
        host.dataset.theme = 'coperama'
        document.body.append(host)
        const wrapper = mount(FwMenu, { props: { ...base, open: true }, attachTo: host })
        await nextTick()
        await nextTick()

        const modal = document.body.querySelector<HTMLElement>('body > .modal.fw-menu-modal')

        expect(modal).not.toBeNull()
        expect(modal?.dataset.theme).toBe('coperama')
        expect(modal?.querySelector('.fw-menu-title')?.textContent?.trim()).toBe('Menu')
        wrapper.unmount()
    })

    it('mounts no content while closed', () => {
        const wrapper = mount(FwMenu, { props: { ...base, open: false }, attachTo: document.body })

        expect(document.body.querySelector('.fw-menu-modal')).not.toBeNull()
        expect(document.body.querySelector('.fw-menu')).toBeNull()
        wrapper.unmount()
    })

    it('forwards attributes to the dialog root', () => {
        const wrapper = mount(FwMenu, { props: { ...base, inline: true }, attrs: { 'data-test': 'menu' } })

        expect(wrapper.find('[data-test="menu"]').classes()).toContain('fw-menu-inline')
    })

    it('warns in development about too many tiles or a language group without languages', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        inline({ languages: [], tiles: [...tiles, ...tiles, tiles[0]] })

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('four tiles'))
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('`languages`'))
    })
})
