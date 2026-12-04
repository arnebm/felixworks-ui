import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import FwTooltip from '../FwTooltip.vue'

import type { FwTooltipProps } from '../FwTooltip.types'

const wrappers: ReturnType<typeof mount>[] = []

function render(props: FwTooltipProps, slots: Record<string, string> = {}) {
    const wrapper = mount(FwTooltip, { props, slots, attachTo: document.body })
    wrappers.push(wrapper)
    return wrapper
}

const bubble = () => document.querySelector<HTMLElement>('[role="tooltip"]')!
const isShown = () => bubble().style.display !== 'none'

function pointer(el: Element, type: string, pointerType = 'mouse') {
    const event = new Event(type, { bubbles: type === 'pointerdown' })
    Object.assign(event, { pointerType })
    el.dispatchEvent(event)
}

function rect(el: Element, box: Partial<DOMRect>) {
    el.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0, toJSON: () => ({}), ...box })
}

describe('FwTooltip', () => {
    beforeEach(() => {
        vi.useFakeTimers()
    })

    afterEach(() => {
        wrappers.splice(0).forEach(wrapper => wrapper.unmount())
        vi.useRealTimers()
        vi.restoreAllMocks()
    })

    it('renders an icon button named by label that is described by the bubble', () => {
        const wrapper = render({ icon: 'question', label: 'Meer informatie', text: 'Uitleg' })
        const button = wrapper.find('button')

        expect(button.attributes('type')).toBe('button')
        expect(button.attributes('aria-label')).toBe('Meer informatie')
        expect(button.attributes('aria-describedby')).toBe(bubble().id)
        expect(bubble().textContent).toContain('Uitleg')
        expect(wrapper.find('.ph-question').exists()).toBe(true)
        expect(isShown()).toBe(false)
    })

    it('sets the icon size and passes attributes to the root', () => {
        const wrapper = mount(FwTooltip, { props: { icon: 'info', size: 'sm', label: 'Info', text: 'Uitleg' }, attrs: { class: 'ms-2' } })
        wrappers.push(wrapper)

        expect(wrapper.classes()).toEqual(expect.arrayContaining(['fw-tooltip', 'fw-tooltip-sm', 'ms-2']))
        expect(wrapper.find('.ph-info').attributes('style')).toContain('var(--size-icon-sm')
    })

    it('opens on hover after the delay and closes after leaving', async () => {
        const wrapper = render({ icon: 'info', label: 'Info', text: 'Uitleg', delay: 200 })

        pointer(wrapper.element, 'pointerenter')
        vi.advanceTimersByTime(100)
        await nextTick()
        expect(isShown()).toBe(false)

        vi.advanceTimersByTime(100)
        await nextTick()
        expect(isShown()).toBe(true)

        pointer(wrapper.element, 'pointerleave')
        vi.advanceTimersByTime(200)
        await nextTick()
        expect(isShown()).toBe(false)
    })

    it('stays open while the pointer moves onto the bubble', async () => {
        const wrapper = render({ icon: 'info', label: 'Info', text: 'Uitleg', delay: 0 })

        pointer(wrapper.element, 'pointerenter')
        await nextTick()
        pointer(wrapper.element, 'pointerleave')
        pointer(bubble(), 'pointerenter')
        vi.advanceTimersByTime(500)
        await nextTick()

        expect(isShown()).toBe(true)
    })

    it('opens at once on focus, closes on blur', async () => {
        const wrapper = render({ icon: 'info', label: 'Info', text: 'Uitleg', delay: 1000 })

        await wrapper.find('button').trigger('focusin')
        expect(isShown()).toBe(true)

        await wrapper.find('button').trigger('focusout')
        expect(isShown()).toBe(false)
    })

    it('hides on Escape and keeps the key from reaching a surrounding modal', async () => {
        const wrapper = render({ icon: 'info', label: 'Info', text: 'Uitleg' })
        const modal = vi.fn()
        wrapper.element.parentElement!.addEventListener('keydown', modal)

        await wrapper.find('button').trigger('focusin')
        await nextTick()
        wrapper.find('button').element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        await nextTick()

        expect(isShown()).toBe(false)
        expect(modal).not.toHaveBeenCalled()

        wrapper.find('button').element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        expect(modal).toHaveBeenCalledTimes(1)
    })

    it('toggles on a tap', async () => {
        const wrapper = render({ icon: 'info', label: 'Info', text: 'Uitleg' })
        const button = wrapper.find('button')

        pointer(button.element, 'pointerdown', 'touch')
        await button.trigger('focusin')
        await button.trigger('click')
        expect(isShown()).toBe(true)

        pointer(button.element, 'pointerdown', 'touch')
        await button.trigger('click')
        expect(isShown()).toBe(false)
    })

    it('closes when tapping elsewhere', async () => {
        const wrapper = render({ icon: 'info', label: 'Info', text: 'Uitleg' })
        const button = wrapper.find('button')

        pointer(button.element, 'pointerdown', 'touch')
        await button.trigger('click')
        await nextTick()
        pointer(document.body, 'pointerdown', 'touch')
        await nextTick()

        expect(isShown()).toBe(false)
    })

    it('describes the focusable element in the default slot', () => {
        const wrapper = render({ text: 'Uren opsturen' }, { default: '<button type="button" aria-describedby="hint">Send</button>' })
        const button = wrapper.find('button')

        expect(button.attributes('aria-describedby')).toBe(`hint ${bubble().id}`)
        expect(wrapper.find('.fw-tooltip-trigger').attributes('tabindex')).toBeUndefined()
    })

    it('makes a slot trigger without a focusable element focusable itself', async () => {
        const wrapper = render({ text: 'Goedgekeurd' }, { default: '<i role="img" aria-label="Status"></i>' })
        await nextTick()
        const trigger = wrapper.find('.fw-tooltip-trigger')

        expect(trigger.attributes('tabindex')).toBe('0')
        expect(trigger.attributes('aria-describedby')).toBe(bubble().id)
    })

    it('renders the content slot in place of text', () => {
        render({ text: 'Tekst', open: true }, { default: '<button>A</button>', content: '<strong>Uit de slot</strong>' })

        expect(bubble().querySelector('strong')?.textContent).toBe('Uit de slot')
        expect(bubble().textContent).not.toContain('Tekst')
    })

    it('stays open with open', async () => {
        render({ text: 'Uitleg', open: true }, { default: '<button>A</button>' })
        await nextTick()

        expect(isShown()).toBe(true)
    })

    it('copies the theme of the surface it sits on', async () => {
        const host = document.createElement('div')
        host.dataset.theme = 'blue'
        document.body.append(host)
        const wrapper = mount(FwTooltip, { props: { text: 'Uitleg', open: true }, slots: { default: '<button>A</button>' }, attachTo: host })
        wrappers.push(wrapper)
        await nextTick()
        await nextTick()

        expect(bubble().dataset.theme).toBe('blue')
    })

    describe('placement', () => {
        beforeEach(() => {
            vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(200)
            vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(50)
            vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1000)
            window.innerHeight = 800
        })

        async function placed(props: FwTooltipProps, box: Partial<DOMRect>) {
            const wrapper = render({ icon: 'info', label: 'Info', text: 'Uitleg', ...props })
            rect(wrapper.find('button').element, box)
            await wrapper.find('button').trigger('focusin')
            await nextTick()
            await nextTick()
            return bubble()
        }

        it('sits above the trigger, centred on it', async () => {
            const el = await placed({}, { top: 400, bottom: 432, left: 484, width: 32 })

            expect(el.classList).toContain('fw-tooltip-bubble-top')
            expect(el.style.top).toBe('350px')
            expect(el.style.left).toBe('400px')
            expect(el.style.getPropertyValue('--fw-tooltip-arrow-x')).toBe('100px')
        })

        it('sits below with placement bottom', async () => {
            const el = await placed({ placement: 'bottom' }, { top: 400, bottom: 432, left: 484, width: 32 })

            expect(el.classList).toContain('fw-tooltip-bubble-bottom')
            expect(el.style.top).toBe('432px')
        })

        it('flips when there is no room', async () => {
            const el = await placed({ placement: 'top' }, { top: 20, bottom: 52, left: 484, width: 32 })

            expect(el.classList).toContain('fw-tooltip-bubble-bottom')
            expect(el.style.top).toBe('52px')
        })

        it('slides at the screen edge and keeps the arrow on the trigger', async () => {
            const el = await placed({}, { top: 400, bottom: 432, left: 4, width: 32 })

            expect(el.style.left).toBe('16px')
            expect(el.style.getPropertyValue('--fw-tooltip-arrow-x')).toBe('12px')
        })
    })

    describe('truncate', () => {
        function cutOff(el: Element, cut: boolean) {
            Object.defineProperty(el, 'scrollWidth', { configurable: true, value: cut ? 300 : 100 })
            Object.defineProperty(el, 'clientWidth', { configurable: true, value: 100 })
        }

        it('shows nothing while the text fits', async () => {
            const wrapper = render({ truncate: true }, { default: 'AenF Horeca' })
            const trigger = wrapper.find('.fw-tooltip-truncate-text')
            cutOff(trigger.element, false)

            await wrapper.trigger('focusin')

            expect(isShown()).toBe(false)
            expect(trigger.attributes('tabindex')).toBeUndefined()
            expect(trigger.attributes('aria-describedby')).toBeUndefined()
        })

        it('shows the trigger text when it is cut off', async () => {
            const wrapper = render({ truncate: true, delay: 0 }, { default: 'AenF Horeca Uitzendbureau Amsterdam' })
            const trigger = wrapper.find('.fw-tooltip-truncate-text')
            cutOff(trigger.element, true)

            pointer(wrapper.element, 'pointerenter')
            await nextTick()

            expect(isShown()).toBe(true)
            expect(bubble().textContent).toContain('AenF Horeca Uitzendbureau Amsterdam')
            expect(trigger.attributes('tabindex')).toBe('0')
            expect(trigger.attributes('aria-describedby')).toBe(bubble().id)
        })
    })

    it('warns in development about an icon trigger without a label', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        render({ icon: 'info', text: 'Uitleg' })

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('[FwTooltip]'))
    })
})
