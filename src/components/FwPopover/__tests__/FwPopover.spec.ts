import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import FwPopover from '../FwPopover.vue'

import type { FwPopoverItem } from '../FwPopover.types'

const items: FwPopoverItem[] = [
    { key: 'here', label: 'Aanwezig', icon: 'check-circle', heading: 'Aanwezigheid' },
    { key: 'ill', label: 'Ziek', description: 'Telt niet mee voor de uren' },
    { key: 'start', label: 'Starttijd instellen', heading: 'Tijden' },
    { key: 'off', label: 'Niet beschikbaar', disabled: true },
    { key: 'delete', label: 'Verwijderen', icon: 'trash', danger: true, separator: true },
]

const trigger = '<button type="button" class="opener">Acties</button>'

function popover(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
    return mount(FwPopover, {
        attachTo: document.body,
        props: { ariaLabel: 'Acties', items, open: false, 'onUpdate:open': vi.fn(), ...props },
        slots: { trigger, ...slots },
    })
}

// v-model:open: feed every update back in, like a parent with v-model would.
function controlled(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
    const wrapper: ReturnType<typeof popover> = popover({ ...props, 'onUpdate:open': (value: boolean) => wrapper.setProps({ open: value }) }, slots)
    return wrapper
}

const lastOpen = (wrapper: ReturnType<typeof popover>) => wrapper.emitted<[boolean]>('update:open')?.slice(-1)[0]?.[0]
const panel = () => document.body.querySelector<HTMLElement>('.fw-popover-panel')
const rows = () => [...document.body.querySelectorAll<HTMLElement>('[role="menuitem"]')]

afterEach(() => {
    document.body.innerHTML = ''
    vi.useRealTimers()
})

describe('FwPopover', () => {
    it('opens on a trigger click and closes on the next', async () => {
        const wrapper = controlled()

        await wrapper.find('.opener').trigger('click')
        await flushPromises()
        expect(lastOpen(wrapper)).toBe(true)
        expect(panel()).not.toBeNull()

        await wrapper.find('.opener').trigger('click')
        await flushPromises()
        expect(lastOpen(wrapper)).toBe(false)
        expect(panel()).toBeNull()
    })

    it('wires the trigger: haspopup, expanded and controls', async () => {
        const wrapper = popover()
        const opener = wrapper.find('.opener')

        expect(opener.attributes()).toMatchObject({ 'aria-haspopup': 'menu', 'aria-expanded': 'false' })
        expect(opener.attributes('aria-controls')).toBeUndefined()

        await wrapper.setProps({ open: true })
        await flushPromises()

        expect(opener.attributes('aria-expanded')).toBe('true')
        expect(opener.attributes('aria-controls')).toBe(panel()?.id)
    })

    it('is a named menu of menuitems, grouped under headings and divided', async () => {
        popover({ open: true })
        await flushPromises()

        expect(panel()?.getAttribute('role')).toBe('menu')
        expect(panel()?.getAttribute('aria-label')).toBe('Acties')
        expect(rows()).toHaveLength(5)
        const groups = [...document.body.querySelectorAll('.fw-popover-group')]
        expect(groups.map(group => group.getAttribute('role'))).toEqual(['group', 'group', 'none'])
        expect(groups[0].getAttribute('aria-label')).toBe('Aanwezigheid')
        expect(document.body.querySelectorAll('hr.fw-popover-divider')).toHaveLength(2)
        expect(rows()[1].textContent).toContain('Telt niet mee voor de uren')
        expect(rows()[3].getAttribute('aria-disabled')).toBe('true')
        expect(rows()[4].classList).toContain('fw-popover-item-danger')
    })

    it('focuses the first row on open and moves with the arrow keys, Home and End', async () => {
        const wrapper = controlled()
        await wrapper.find('.opener').trigger('click')
        await flushPromises()

        expect(document.activeElement).toBe(rows()[0])

        const key = (k: string) => panel()!.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }))
        key('ArrowDown')
        expect(document.activeElement).toBe(rows()[1])
        key('ArrowUp')
        key('ArrowUp')
        expect(document.activeElement).toBe(rows()[4])
        key('Home')
        expect(document.activeElement).toBe(rows()[0])
        key('End')
        expect(document.activeElement).toBe(rows()[4])
    })

    it('emits select, closes and gives the focus back to the trigger', async () => {
        const wrapper = controlled({ open: true })
        await flushPromises()

        rows()[1].click()
        await flushPromises()

        expect(wrapper.emitted('select')).toEqual([['ill']])
        expect(lastOpen(wrapper)).toBe(false)
        expect(document.activeElement).toBe(wrapper.find('.opener').element)
    })

    it('stays open with closeOnSelect off, and ignores disabled rows', async () => {
        const wrapper = controlled({ open: true, closeOnSelect: false })
        await flushPromises()

        rows()[3].click()
        rows()[0].click()
        await flushPromises()

        expect(wrapper.emitted('select')).toEqual([['here']])
        expect(panel()).not.toBeNull()
    })

    it('closes on Escape without letting it reach a modal around it, focus back on the trigger', async () => {
        const outer = vi.fn()
        document.body.addEventListener('keydown', outer)
        const wrapper = controlled({ open: true })
        await flushPromises()

        rows()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        await flushPromises()

        expect(lastOpen(wrapper)).toBe(false)
        expect(outer).not.toHaveBeenCalled()
        expect(document.activeElement).toBe(wrapper.find('.opener').element)
        document.body.removeEventListener('keydown', outer)
    })

    it('closes on a pointer press outside, not inside', async () => {
        const wrapper = controlled({ open: true })
        await flushPromises()

        panel()!.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        expect(lastOpen(wrapper)).toBeUndefined()

        document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        await flushPromises()
        expect(lastOpen(wrapper)).toBe(false)
    })

    it('closes when the focus leaves it', async () => {
        const after = document.createElement('button')
        document.body.append(after)
        const wrapper = controlled({ open: true })
        await flushPromises()

        await wrapper.find('.fw-popover').trigger('focusout', { relatedTarget: after })

        expect(lastOpen(wrapper)).toBe(false)
    })

    it('shows free content as a named dialog, focuses its first field and passes close', async () => {
        const wrapper = controlled({ items: [], ariaLabel: 'Starttijd instellen' }, {
            default: '<template #default="{ close }"><input class="time"><button type="button" class="apply" @click="close">Toepassen</button></template>',
        })
        expect(wrapper.find('.opener').attributes('aria-haspopup')).toBe('dialog')

        await wrapper.find('.opener').trigger('click')
        await flushPromises()

        expect(panel()?.getAttribute('role')).toBe('dialog')
        expect(panel()?.getAttribute('aria-label')).toBe('Starttijd instellen')
        expect(document.activeElement?.classList).toContain('time')

        document.body.querySelector<HTMLElement>('.apply')!.click()
        await flushPromises()

        expect(lastOpen(wrapper)).toBe(false)
        expect(document.activeElement).toBe(wrapper.find('.opener').element)
    })

    describe('hover', () => {
        const hover = (props: Record<string, unknown> = {}) => controlled({ trigger: 'hover', items: [], ...props }, {
            default: 'Jan de Vries, Sanne Bakker',
        })
        const pointer = (type: string, pointerType = 'mouse') => Object.assign(new Event(type), { pointerType })

        it('describes the trigger with a tooltip panel that stays in the DOM', () => {
            const wrapper = hover()
            const tip = panel()!

            expect(tip.getAttribute('role')).toBe('tooltip')
            expect(tip.style.display).toBe('none')
            expect(wrapper.find('.opener').attributes('aria-describedby')).toBe(tip.id)
            expect(wrapper.find('.opener').attributes('aria-expanded')).toBeUndefined()
        })

        it('opens on pointer enter and closes a moment after leaving', async () => {
            vi.useFakeTimers()
            const wrapper = hover()
            const root = wrapper.find('.fw-popover').element

            root.dispatchEvent(pointer('pointerenter'))
            await flushPromises()
            expect(lastOpen(wrapper)).toBe(true)

            root.dispatchEvent(pointer('pointerleave'))
            root.dispatchEvent(pointer('pointerenter'))
            vi.runAllTimers()
            expect(lastOpen(wrapper)).toBe(true)

            root.dispatchEvent(pointer('pointerleave'))
            vi.runAllTimers()
            await flushPromises()
            expect(lastOpen(wrapper)).toBe(false)
        })

        it('opens on keyboard focus and closes on Escape, the focus staying on the trigger', async () => {
            const wrapper = hover()
            const opener = wrapper.find('.opener').element as HTMLElement

            opener.focus()
            await flushPromises()
            expect(lastOpen(wrapper)).toBe(true)
            expect(document.activeElement).toBe(opener)

            opener.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
            await flushPromises()
            expect(lastOpen(wrapper)).toBe(false)
            expect(document.activeElement).toBe(opener)
        })

        it('toggles on a tap, and a click does nothing', async () => {
            const wrapper = hover()

            await wrapper.find('.opener').trigger('click')
            expect(lastOpen(wrapper)).toBeUndefined()

            wrapper.find('.fw-popover-trigger').element.dispatchEvent(pointer('pointerdown', 'touch'))
            await flushPromises()
            expect(lastOpen(wrapper)).toBe(true)
        })
    })

    it('never opens while disabled, and drops the popup ARIA', async () => {
        const wrapper = controlled({ disabled: true })

        await wrapper.find('.opener').trigger('click')

        expect(lastOpen(wrapper)).toBeUndefined()
        expect(panel()).toBeNull()
        expect(wrapper.find('.opener').attributes('aria-expanded')).toBeUndefined()
    })

    it('draws an arrow when asked', async () => {
        popover({ open: true, arrow: true })
        await flushPromises()

        expect(panel()?.querySelector('.popover-arrow')).not.toBeNull()
        expect(panel()?.classList).toContain('bs-popover-bottom')
    })

    it('flips to the other side when there is no room', async () => {
        vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(200)
        const wrapper = popover({ placement: 'bottom-start' })
        vi.spyOn(wrapper.find('.fw-popover-trigger').element, 'getBoundingClientRect')
            .mockReturnValue(new DOMRect(10, window.innerHeight - 40, 80, 32))

        await wrapper.setProps({ open: true })
        await flushPromises()

        expect(panel()?.classList).toContain('fw-popover-top')
        expect(panel()?.classList).toContain('bs-popover-top')
        vi.restoreAllMocks()
    })

    it('forwards attributes to the root', () => {
        const wrapper = popover({ class: 'extra', 'data-test': 'menu' })

        expect(wrapper.classes()).toEqual(expect.arrayContaining(['fw-popover', 'extra']))
        expect(wrapper.attributes('data-test')).toBe('menu')
    })

    it('has no skeleton: the trigger and the content are the app\'s own', () => {
        const wrapper = popover()

        expect(wrapper.attributes('aria-busy')).toBeUndefined()
        expect(wrapper.find('.fw-skeleton').exists()).toBe(false)
    })
})
