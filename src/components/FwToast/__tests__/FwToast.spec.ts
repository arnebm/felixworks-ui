import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import FwToast from '../FwToast.vue'
import FwToastStack from '../FwToastStack.vue'
import { useToasts } from '../useToasts'

function toast(props: Record<string, unknown> = {}, attrs: Record<string, unknown> = {}) {
    return mount(FwToast, { props: { closeLabel: 'Sluiten', message: 'Dienst opgeslagen', ...props }, attrs })
}

describe('FwToast', () => {
    beforeEach(() => {
        vi.useFakeTimers()
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    it('shows the message, the title and a success icon by default', () => {
        const wrapper = toast({ title: 'Opgeslagen' })

        expect(wrapper.find('.fw-toast-title').text()).toBe('Opgeslagen')
        expect(wrapper.find('.fw-toast-message').text()).toBe('Dienst opgeslagen')
        expect(wrapper.classes()).toContain('fw-toast-success')
        expect(wrapper.find('.fw-toast-icon').classes()).toContain('ph-check-circle')
        expect(wrapper.find('.fw-toast-icon').attributes('aria-hidden')).toBe('true')
    })

    it('replaces the message with the default slot', () => {
        const wrapper = mount(FwToast, { props: { closeLabel: 'Sluiten' }, slots: { default: '<strong>3</strong> diensten' } })

        expect(wrapper.find('.fw-toast-message').html()).toContain('<strong>3</strong> diensten')
    })

    it.each([
        ['danger', 'ph-warning-circle'],
        ['info', 'ph-info'],
        ['warning', 'ph-warning'],
    ])('shows the %s variant with its icon', (variant, icon) => {
        const wrapper = toast({ variant })

        expect(wrapper.classes()).toContain(`fw-toast-${variant}`)
        expect(wrapper.find('.fw-toast-icon').classes()).toContain(icon)
    })

    it('is a polite status, and an alert for danger', () => {
        expect(toast().attributes()).toMatchObject({ role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' })
        expect(toast({ variant: 'danger' }).attributes()).toMatchObject({ role: 'alert', 'aria-live': 'assertive' })
    })

    it('is no live region with live off', () => {
        const wrapper = toast({ live: false })

        expect(wrapper.attributes('role')).toBeUndefined()
        expect(wrapper.attributes('aria-live')).toBeUndefined()
    })

    it('has a named close button that emits close', async () => {
        const wrapper = toast()
        const button = wrapper.find('button.fw-toast-close')

        expect(button.attributes('aria-label')).toBe('Sluiten')
        await button.trigger('click')

        expect(wrapper.emitted('close')).toEqual([['close']])
    })

    it('closes on Escape', async () => {
        const wrapper = toast()

        await wrapper.find('button.fw-toast-close').trigger('keydown', { key: 'Escape' })

        expect(wrapper.emitted('close')).toEqual([['close']])
    })

    it('closes by itself after the duration, 5000ms by default', () => {
        const wrapper = toast()

        vi.advanceTimersByTime(4999)
        expect(wrapper.emitted('close')).toBeUndefined()

        vi.advanceTimersByTime(1)
        expect(wrapper.emitted('close')).toEqual([['timeout']])
    })

    it('shows the countdown line with the duration', () => {
        const wrapper = toast({ duration: 3000 })

        expect(wrapper.find('.fw-toast-timer').exists()).toBe(true)
        expect(wrapper.attributes('style')).toContain('--fw-toast-duration: 3000ms')
    })

    it('stays with duration 0', () => {
        const wrapper = toast({ duration: 0 })

        vi.advanceTimersByTime(60000)

        expect(wrapper.emitted('close')).toBeUndefined()
        expect(wrapper.find('.fw-toast-timer').exists()).toBe(false)
    })

    it('pauses on hover and goes on with the time that was left', async () => {
        const wrapper = toast({ duration: 5000 })

        vi.advanceTimersByTime(3000)
        await wrapper.trigger('mouseenter')
        expect(wrapper.classes()).toContain('fw-toast-paused')

        vi.advanceTimersByTime(10000)
        expect(wrapper.emitted('close')).toBeUndefined()

        await wrapper.trigger('mouseleave')
        vi.advanceTimersByTime(1999)
        expect(wrapper.emitted('close')).toBeUndefined()

        vi.advanceTimersByTime(1)
        expect(wrapper.emitted('close')).toEqual([['timeout']])
    })

    it('pauses while focus is inside, also when it moves between its buttons', async () => {
        const wrapper = toast({ duration: 5000 })
        const close = wrapper.find('button.fw-toast-close')

        await close.trigger('focusin')
        await close.trigger('focusout', { relatedTarget: wrapper.element })
        vi.advanceTimersByTime(10000)
        expect(wrapper.emitted('close')).toBeUndefined()

        await close.trigger('focusout', { relatedTarget: document.body })
        vi.advanceTimersByTime(5000)
        expect(wrapper.emitted('close')).toEqual([['timeout']])
    })

    it('never closes by itself with an action', () => {
        const wrapper = toast({ duration: 3000, actionLabel: 'Bekijken' })

        vi.advanceTimersByTime(60000)

        expect(wrapper.emitted('close')).toBeUndefined()
        expect(wrapper.find('.fw-toast-timer').exists()).toBe(false)
    })

    it('emits action and then closes from the action button', async () => {
        const wrapper = toast({ actionLabel: 'Ongedaan maken' })
        const action = wrapper.find('button.fw-toast-action')

        expect(action.text()).toBe('Ongedaan maken')
        await action.trigger('click')

        expect(wrapper.emitted('action')).toHaveLength(1)
        expect(wrapper.emitted('close')).toEqual([['action']])
    })

    it('makes the action a link with actionTo', () => {
        const wrapper = toast({ actionLabel: 'Bekijken', actionTo: '/facturen/12' })

        expect(wrapper.find('a.fw-toast-action').attributes('href')).toBe('/facturen/12')
    })

    it('forwards attributes to the root', () => {
        const wrapper = toast({}, { id: 'saved', 'data-test': 'toast' })

        expect(wrapper.attributes()).toMatchObject({ id: 'saved', 'data-test': 'toast' })
    })

    it('warns in development without a message', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)

        mount(FwToast, { props: { closeLabel: 'Sluiten' } })

        expect(warn).toHaveBeenCalledWith('[FwToast] A toast needs a message.')
        warn.mockRestore()
    })
})

describe('FwToastStack', () => {
    const toasts = [
        { id: 1, message: 'Dienst opgeslagen' },
        { id: 2, variant: 'danger' as const, title: 'Fout', message: 'Opslaan is mislukt' },
    ]

    function stack(props: Record<string, unknown> = {}) {
        return mount(FwToastStack, {
            props: { ariaLabel: 'Meldingen', closeLabel: 'Sluiten', toasts, ...props },
            global: { stubs: { transition: false } },
        })
    }

    it('is a named region with a list of toasts that are no live regions themselves', () => {
        const wrapper = stack()
        const items = wrapper.findAll('li.fw-toast-stack-item')

        expect(wrapper.element.tagName).toBe('SECTION')
        expect(wrapper.attributes('aria-label')).toBe('Meldingen')
        expect(items).toHaveLength(2)
        expect(items[0].find('.fw-toast').attributes('role')).toBeUndefined()
        expect(items[1].find('.fw-toast').classes()).toContain('fw-toast-danger')
    })

    it('has a status and an alert region before any toast, and announces new toasts in them', async () => {
        const wrapper = stack({ toasts: [] })
        const status = wrapper.find('[role="status"]')
        const alert = wrapper.find('[role="alert"]')

        expect(status.attributes('aria-live')).toBe('polite')
        expect(alert.attributes('aria-live')).toBe('assertive')
        expect(status.text()).toBe('')

        await wrapper.setProps({ toasts })

        expect(status.text()).toBe('Dienst opgeslagen')
        expect(alert.text()).toBe('Fout: Opslaan is mislukt')
    })

    it('puts the newest last at the bottom and first at the top', () => {
        const messages = (w: ReturnType<typeof stack>) => w.findAll('.fw-toast-message').map(m => m.text())

        expect(messages(stack())).toEqual(['Dienst opgeslagen', 'Opslaan is mislukt'])
        expect(messages(stack({ position: 'top' }))).toEqual(['Opslaan is mislukt', 'Dienst opgeslagen'])
        expect(stack({ position: 'top' }).classes()).toContain('fw-toast-stack-top')
    })

    it('emits dismiss with the id and the reason', async () => {
        const wrapper = stack()

        await wrapper.findAll('button.fw-toast-close')[1].trigger('click')

        expect(wrapper.emitted('dismiss')).toEqual([[2, 'close']])
    })

    it('emits action with the id', async () => {
        const wrapper = stack({ toasts: [{ id: 'a', message: 'Factuur aangemaakt', actionLabel: 'Bekijken' }] })

        await wrapper.find('button.fw-toast-action').trigger('click')

        expect(wrapper.emitted('action')).toEqual([['a']])
        expect(wrapper.emitted('dismiss')).toEqual([['a', 'action']])
    })

    it('passes 5000ms when a toast has no duration', () => {
        vi.useFakeTimers()
        const wrapper = stack()

        vi.advanceTimersByTime(5000)

        expect(wrapper.emitted('dismiss')).toEqual([[1, 'timeout'], [2, 'timeout']])
        vi.useRealTimers()
    })

    it('moves focus to the newest toast left when the focused one goes', async () => {
        const wrapper = mount(FwToastStack, {
            props: { ariaLabel: 'Meldingen', closeLabel: 'Sluiten', toasts },
            attachTo: document.body,
        })
        wrapper.findAll<HTMLButtonElement>('button.fw-toast-close')[1].element.focus()

        await wrapper.setProps({ toasts: [toasts[0]] })
        await nextTick()

        expect(document.activeElement).toBe(wrapper.find('[data-fw-toast-id="1"] button.fw-toast-close').element)
        wrapper.unmount()
    })
})

describe('useToasts', () => {
    it('shows toasts with an id, dismisses and clears them', () => {
        const { clear, dismiss, show, toasts } = useToasts()

        const first = show({ message: 'Dienst opgeslagen' })
        show({ id: 'x', variant: 'danger', message: 'Mislukt' })

        expect(toasts.value.map(t => t.id)).toEqual([first, 'x'])

        dismiss(first)
        expect(toasts.value.map(t => t.id)).toEqual(['x'])

        clear()
        expect(toasts.value).toEqual([])
    })

    it('replaces a toast with the same id and moves it to the end', () => {
        const { show, toasts } = useToasts()

        show({ id: 'a', message: 'Een' })
        show({ id: 'b', message: 'Twee' })
        show({ id: 'a', message: 'Een, opnieuw' })

        expect(toasts.value.map(t => t.message)).toEqual(['Twee', 'Een, opnieuw'])
    })

    it('keeps at most max toasts, dropping the oldest', () => {
        const { show, toasts } = useToasts({ max: 2 })

        show({ message: '1' })
        show({ message: '2' })
        show({ message: '3' })

        expect(toasts.value.map(t => t.message)).toEqual(['2', '3'])
    })

    it('gives each queue its own toasts', () => {
        const a = useToasts()
        const b = useToasts()

        a.show({ message: 'A' })

        expect(b.toasts.value).toEqual([])
    })
})
