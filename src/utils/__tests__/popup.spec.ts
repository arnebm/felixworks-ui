import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import { usePopup } from '../popup'

const VIEWPORT = { width: 1000, height: 800 }
const POPUP = { width: 200, height: 300 }

function rect(x: number, y: number, width: number, height: number): DOMRect {
    return { x, y, left: x, top: y, width, height, right: x + width, bottom: y + height, toJSON: () => ({}) } as DOMRect
}

/** jsdom has no layout: give an element a box. */
function setBox(el: HTMLElement, box: DOMRect) {
    el.getBoundingClientRect = () => box
    Object.defineProperty(el, 'offsetWidth', { configurable: true, value: box.width })
    Object.defineProperty(el, 'offsetHeight', { configurable: true, value: box.height })
    el.style.width = `${box.width}px`
    el.style.height = `${box.height}px`
}

function host(opts: { align?: 'end' | 'start', gap?: string, open?: boolean } = {}) {
    const open = ref(opts.open ?? false)
    const Host = defineComponent({
        setup() {
            const root = ref<HTMLElement>()
            const anchor = ref<HTMLElement>()
            const popup = ref<HTMLElement>()
            const { onFocusout, placement } = usePopup(open, {
                align: opts.align ? () => opts.align! : undefined,
                anchor: () => anchor.value,
                gap: opts.gap,
                popup: () => popup.value,
                root: () => root.value,
            })
            return () => h('div', { ref: root, class: 'root', onFocusout }, [
                h('button', { ref: anchor, class: 'anchor' }),
                h('div', { ref: popup, class: 'popup', 'data-placement': placement.value }),
            ])
        },
    })
    const wrapper = mount(Host, { attachTo: document.body })
    return { open, wrapper, anchor: wrapper.find<HTMLElement>('.anchor').element, popup: wrapper.find<HTMLElement>('.popup').element }
}

/** The watcher waits a tick; Floating UI resolves in promises. */
async function settle() {
    for (let i = 0; i < 5; i++) await nextTick()
    await new Promise(resolve => setTimeout(resolve))
}

beforeEach(() => {
    Object.defineProperty(document.documentElement, 'clientWidth', { configurable: true, value: VIEWPORT.width })
    Object.defineProperty(document.documentElement, 'clientHeight', { configurable: true, value: VIEWPORT.height })
    document.documentElement.style.setProperty('--space-1', '0.25rem')
    document.documentElement.style.setProperty('--space-2', '0.5rem')
})

afterEach(() => {
    document.body.innerHTML = ''
    document.documentElement.removeAttribute('style')
})

describe('usePopup', () => {
    it('places the popup fixed under the field, at its start, and gives it the field width', async () => {
        const { open, anchor, popup } = host()
        setBox(anchor, rect(100, 100, 320, 40))
        setBox(popup, rect(0, 0, POPUP.width, POPUP.height))
        open.value = true
        await settle()
        expect(popup.style.position).toBe('fixed')
        expect(popup.style.top).toBe('140px')
        expect(popup.style.left).toBe('100px')
        expect(popup.style.getPropertyValue('--fw-popup-anchor-width')).toBe('320px')
        expect(popup.dataset.placement).toBe('below')
    })

    it('opens above when there is no room below and more above', async () => {
        const { open, anchor, popup } = host()
        setBox(anchor, rect(100, 700, 320, 40))
        setBox(popup, rect(0, 0, POPUP.width, POPUP.height))
        open.value = true
        await settle()
        expect(popup.style.top).toBe(`${700 - POPUP.height}px`)
        expect(popup.dataset.placement).toBe('above')
    })

    it('lines up with the end of the field and keeps the gap token', async () => {
        const { open, anchor, popup } = host({ align: 'end', gap: '--space-1' })
        setBox(anchor, rect(400, 100, 320, 40))
        setBox(popup, rect(0, 0, POPUP.width, POPUP.height))
        open.value = true
        await settle()
        expect(popup.style.left).toBe(`${400 + 320 - POPUP.width}px`)
        expect(popup.style.top).toBe('144px')
    })

    it('slides along the screen edge, space-2 from it', async () => {
        const { open, anchor, popup } = host()
        setBox(anchor, rect(900, 100, 80, 40))
        setBox(popup, rect(0, 0, POPUP.width, POPUP.height))
        open.value = true
        await settle()
        expect(popup.style.left).toBe(`${VIEWPORT.width - POPUP.width - 8}px`)
    })

    it('places a popup that is open from the start', async () => {
        const { anchor, popup } = host({ open: true })
        setBox(anchor, rect(100, 100, 320, 40))
        setBox(popup, rect(0, 0, POPUP.width, POPUP.height))
        await settle()
        expect(popup.style.position).toBe('fixed')
    })

    it('closes on a press outside the root, not inside it', async () => {
        const { open, popup } = host({ open: true })
        await settle()
        popup.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        expect(open.value).toBe(true)
        document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        expect(open.value).toBe(false)
    })

    it('closes when the focus leaves the root', async () => {
        const { open, wrapper } = host({ open: true })
        await settle()
        await wrapper.find('.root').trigger('focusout', { relatedTarget: document.body })
        expect(open.value).toBe(false)
    })
})
