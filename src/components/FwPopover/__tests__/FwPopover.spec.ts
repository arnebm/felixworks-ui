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

    describe('form layout', () => {
        const fields = '<template #default><input class="time"></template>'
        const actions = '<template #actions="{ close }"><button type="button" class="cancel" @click="close">Annuleren</button><button type="submit" class="apply">Toepassen</button></template>'

        it('is a dialog named by its title and described by its description, with header, fields and actions', async () => {
            const wrapper = controlled({ items: [], ariaLabel: undefined, title: 'Starttijd instellen', description: '3 medewerkers geselecteerd' }, { default: fields, actions })
            expect(wrapper.find('.opener').attributes('aria-haspopup')).toBe('dialog')

            await wrapper.find('.opener').trigger('click')
            await flushPromises()

            const el = panel()!
            const title = el.querySelector('.fw-popover-form-title')!
            const description = el.querySelector('.fw-popover-form-description')!
            expect(el.getAttribute('role')).toBe('dialog')
            expect(el.hasAttribute('aria-label')).toBe(false)
            expect(el.getAttribute('aria-labelledby')).toBe(title.id)
            expect(title.textContent?.trim()).toBe('Starttijd instellen')
            expect(el.getAttribute('aria-describedby')).toBe(description.id)
            expect(description.textContent?.trim()).toBe('3 medewerkers geselecteerd')
            expect(el.classList).toContain('fw-popover-form-panel')
            expect(el.querySelector('form.fw-popover-form')?.hasAttribute('novalidate')).toBe(true)
            expect(el.querySelector('.fw-popover-form-fields .time')).not.toBeNull()
            expect(el.querySelector('.fw-popover-form-actions .apply')).not.toBeNull()
            expect(document.activeElement?.classList).toContain('time')
        })

        it('emits submit on the submit button and on Enter, and stays open', async () => {
            const wrapper = controlled({ items: [], open: true, title: 'Starttijd instellen' }, { default: fields, actions })
            await flushPromises()

            document.body.querySelector<HTMLElement>('.apply')!.click()
            await flushPromises()
            expect(wrapper.emitted('submit')).toHaveLength(1)

            // Enter in a field submits the form (implicit submission), the same event.
            document.body.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
            await flushPromises()
            expect(wrapper.emitted('submit')).toHaveLength(2)
            expect(lastOpen(wrapper)).not.toBe(false)
            expect(panel()).not.toBeNull()
        })

        it('gives the focus back to the trigger when the app closes it after a submit', async () => {
            const wrapper = popover({ items: [], open: false, title: 'Starttijd instellen' }, { default: fields, actions })
            await wrapper.setProps({ open: true })
            await flushPromises()
            expect(document.activeElement?.classList).toContain('time')

            await wrapper.setProps({ open: false })
            await flushPromises()

            expect(document.activeElement).toBe(wrapper.find('.opener').element)
        })

        it('as a confirmation (no fields) focuses Annuleren, which closes it and returns the focus', async () => {
            const wrapper = controlled({ items: [], title: 'Ziek melden', description: '3 medewerkers krijgen de status Ziek.' }, { actions })

            await wrapper.find('.opener').trigger('click')
            await flushPromises()

            expect(panel()?.querySelector('.fw-popover-form-fields')).toBeNull()
            expect(document.activeElement?.classList).toContain('cancel')

            document.body.querySelector<HTMLElement>('.cancel')!.click()
            await flushPromises()

            expect(wrapper.emitted('submit')).toBeUndefined()
            expect(lastOpen(wrapper)).toBe(false)
            expect(document.activeElement).toBe(wrapper.find('.opener').element)
        })

        it('has no description element without a description', async () => {
            popover({ items: [], open: true, title: 'Beoordelen' }, { default: fields, actions })
            await flushPromises()

            expect(panel()?.querySelector('.fw-popover-form-description')).toBeNull()
            expect(panel()?.hasAttribute('aria-describedby')).toBe(false)
        })

        it('needs no aria-label, and warns when a title meets items or hover', () => {
            const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
            popover({ items: [], ariaLabel: undefined, title: 'Beoordelen' })
            expect(warn).not.toHaveBeenCalled()

            popover({ title: 'Beoordelen' })
            expect(warn).toHaveBeenCalledWith(expect.stringContaining('title (the form layout)'))
            warn.mockRestore()
        })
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

    describe('position (Floating UI)', () => {
        const VIEW = { width: 1000, height: 800 }

        /** jsdom has no layout: give the viewport, the trigger and the panel a size. */
        function layout(wrapper: ReturnType<typeof popover>, trigger: DOMRect, size = { width: 240, height: 200 }) {
            vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(VIEW.width)
            vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(VIEW.height)
            // The arrow is 16 by 8 (popover-arrow-width by -height); everything else has the panel's size.
            vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
                return this.classList.contains('fw-popover-arrow') ? 16 : size.width
            })
            vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
                return this.classList.contains('fw-popover-arrow') ? 8 : size.height
            })
            vi.spyOn(wrapper.find('.fw-popover-trigger').element, 'getBoundingClientRect').mockReturnValue(trigger)
            document.documentElement.style.setProperty('--space-2', '8px')
            document.documentElement.style.setProperty('--popover-arrow-height', '8px')
            document.documentElement.style.setProperty('--radius-md', '8px')
        }

        afterEach(() => {
            vi.restoreAllMocks()
            document.documentElement.removeAttribute('style')
        })

        it('sits fixed under the trigger, space-2 away, at its start', async () => {
            const wrapper = popover({ placement: 'bottom-start' })
            layout(wrapper, new DOMRect(100, 100, 80, 32))
            await wrapper.setProps({ open: true })
            await flushPromises()

            expect(panel()?.style.left).toBe('100px')
            expect(panel()?.style.top).toBe(`${100 + 32 + 8}px`)
            expect(panel()?.classList).toContain('bs-popover-bottom')
        })

        it('flips to the other side when there is no room', async () => {
            const wrapper = popover({ placement: 'bottom-start' })
            layout(wrapper, new DOMRect(10, VIEW.height - 40, 80, 32))
            await wrapper.setProps({ open: true })
            await flushPromises()

            expect(panel()?.classList).toContain('fw-popover-top')
            expect(panel()?.classList).toContain('bs-popover-top')
            expect(panel()?.style.top).toBe(`${VIEW.height - 40 - 8 - 200}px`)
        })

        it('slides along the screen edge, space-2 from it', async () => {
            const wrapper = popover({ placement: 'bottom-start' })
            layout(wrapper, new DOMRect(VIEW.width - 60, 100, 50, 32))
            await wrapper.setProps({ open: true })
            await flushPromises()

            expect(panel()?.style.left).toBe(`${VIEW.width - 240 - 8}px`)
        })

        it('points the arrow at the middle of the trigger, the arrow height further away', async () => {
            const wrapper = popover({ placement: 'bottom', arrow: true })
            layout(wrapper, new DOMRect(400, 100, 80, 32), { width: 240, height: 200 })
            await wrapper.setProps({ open: true })
            await flushPromises()

            // Centred on the trigger's middle (440): the panel from 440 - 120 = 320, the 16px arrow at 440 - 320 - 8.
            expect(panel()?.style.left).toBe('320px')
            expect(panel()?.style.top).toBe(`${100 + 32 + 8 + 8}px`)
            expect(panel()?.querySelector<HTMLElement>('.fw-popover-arrow')?.style.left).toBe('112px')
        })

        it('keeps the arrow radius-md from the corner when the panel slides', async () => {
            const wrapper = popover({ placement: 'bottom', arrow: true })
            layout(wrapper, new DOMRect(0, 100, 20, 32))
            await wrapper.setProps({ open: true })
            await flushPromises()

            expect(panel()?.style.left).toBe('8px')
            expect(panel()?.querySelector<HTMLElement>('.fw-popover-arrow')?.style.left).toBe('8px')
        })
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

    it('inline: renders the panel open in place, without trigger or outside-click closing', async () => {
        const wrapper = mount(FwPopover, {
            attachTo: document.body,
            props: { inline: true, title: 'Starttijd instellen' },
            slots: { default: '<input class="field">' },
        })
        await flushPromises()
        expect(wrapper.classes()).toContain('fw-popover-inline')
        expect(wrapper.find('.fw-popover-trigger').exists()).toBe(false)
        expect(wrapper.find('.fw-popover-panel').attributes('style')).toBeUndefined()
        expect(wrapper.find('.field').exists()).toBe(true)
        document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
        await flushPromises()
        expect(wrapper.find('.fw-popover-panel').exists()).toBe(true)
        expect(document.activeElement).not.toBe(wrapper.find('.fw-popover-panel').element)
    })
})
