import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { h } from 'vue'
import FwModal from '../FwModal.vue'

// jsdom has no transitions, so Bootstrap's modal is replaced by a stand-in that fires the same events at once and
// turns Escape and a backdrop click into `hidePrevented.bs.modal`, as Bootstrap does with a static backdrop.
const { FakeModal, instances } = vi.hoisted(() => {
    const instances: InstanceType<typeof FakeModal>[] = []

    class FakeModal {
        config: Record<string, unknown>
        disposed = false
        element: HTMLElement
        isShown = false
        hide = vi.fn(() => {
            if (!this.isShown) return
            if (!this.fire('hide.bs.modal')) return
            this.isShown = false
            this.element.classList.remove('show')
            this.fire('hidden.bs.modal')
        })

        show = vi.fn(() => {
            if (this.isShown) return
            if (!this.fire('show.bs.modal')) return
            this.isShown = true
            this.element.classList.add('show')
            this.fire('shown.bs.modal')
        })

        dispose = vi.fn(() => {
            this.disposed = true
        })

        constructor(element: HTMLElement, config: Record<string, unknown>) {
            this.element = element
            this.config = config
            element.addEventListener('keydown', (event) => {
                if (event.key === 'Escape') this.fire('hidePrevented.bs.modal')
            })
            element.addEventListener('click', (event) => {
                if (event.target === element) this.fire('hidePrevented.bs.modal')
            })
        }

        /** Dispatches a cancelable event; true when nobody prevented it. */
        fire(name: string): boolean {
            return this.element.dispatchEvent(new Event(name, { cancelable: true }))
        }

        static getOrCreateInstance(element: HTMLElement, config: Record<string, unknown>) {
            const modal = new FakeModal(element, config)
            instances.push(modal)
            return modal
        }
    }

    return { FakeModal, instances }
})

vi.mock('bootstrap', () => ({ Modal: FakeModal }))

enableAutoUnmount(afterEach)

beforeEach(() => {
    instances.length = 0
})

function modal(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
    return mount(FwModal, {
        props: { title: 'Dienst verwijderen', closeLabel: 'Sluiten', 'onUpdate:open': vi.fn(), ...props },
        slots: { default: '<p>Weet je het zeker?</p>', ...slots },
        attachTo: document.body,
    })
}

const root = () => document.body.querySelector<HTMLElement>('.fw-modal')!
const closeButton = () => document.body.querySelector<HTMLButtonElement>('.fw-modal-close')!

async function openModal(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
    const wrapper = modal(props, slots)
    await wrapper.setProps({ open: true })
    await flushPromises()
    return wrapper
}

describe('FwModal', () => {
    it('creates a Bootstrap modal with a static backdrop, teleported to the body, content only while open', async () => {
        const wrapper = modal()

        expect(root().parentElement).toBe(document.body)
        expect(instances[0].config).toEqual({ backdrop: 'static', focus: true, keyboard: false })
        expect(root().querySelector('.fw-modal-content')).toBeNull()

        await wrapper.setProps({ open: true })
        await flushPromises()

        expect(instances[0].show).toHaveBeenCalled()
        expect(root().classList).toContain('show')
        expect(root().textContent).toContain('Weet je het zeker?')
        expect(wrapper.emitted('shown')).toHaveLength(1)
    })

    it('names the dialog after its title and describes it with the description', async () => {
        await openModal({ description: 'Dit kan niet ongedaan worden gemaakt.' })
        const title = root().querySelector('h2')!
        const description = root().querySelector('.fw-modal-description')!

        expect(root().getAttribute('aria-labelledby')).toBe(title.id)
        expect(title.textContent?.trim()).toBe('Dienst verwijderen')
        expect(root().getAttribute('aria-describedby')).toBe(description.id)
    })

    it('forwards attributes to the modal element', () => {
        modal({ class: 'my-modal', 'data-test': 'delete' })

        expect(root().classList).toContain('my-modal')
        expect(root().dataset.test).toBe('delete')
    })

    it('sets the size class, sm by default', async () => {
        const wrapper = modal()
        expect(root().classList).toContain('fw-modal-sm')

        await wrapper.setProps({ size: 'lg' })
        expect(root().classList).toContain('fw-modal-lg')
    })

    it('closes on Escape, the backdrop and the close button, with close and update:open', async () => {
        const wrapper = await openModal()

        root().querySelector('p')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        expect(wrapper.emitted('close')).toHaveLength(1)
        expect(wrapper.emitted('update:open')?.[0]).toEqual([false])

        root().click()
        expect(wrapper.emitted('close')).toHaveLength(2)

        expect(closeButton().getAttribute('aria-label')).toBe('Sluiten')
        closeButton().click()
        expect(wrapper.emitted('close')).toHaveLength(3)
    })

    it('hides the Bootstrap modal when the owner closes it, and unmounts the content', async () => {
        const wrapper = await openModal()

        await wrapper.setProps({ open: false })
        await flushPromises()

        expect(instances[0].hide).toHaveBeenCalled()
        expect(wrapper.emitted('close')).toBeUndefined()
        expect(wrapper.emitted('hidden')).toHaveLength(1)
        expect(root().querySelector('.fw-modal-content')).toBeNull()
    })

    it('stays open when not dismissible: no close button, Escape and the backdrop do nothing', async () => {
        const wrapper = await openModal({ dismissible: false })

        root().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        root().click()

        expect(closeButton()).toBeNull()
        expect(wrapper.emitted('close')).toBeUndefined()
    })

    it('stays open while loading, with aria-busy and a disabled close button', async () => {
        const wrapper = await openModal({ loading: true })

        root().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        closeButton().click()
        instances[0].hide()

        expect(root().getAttribute('aria-busy')).toBe('true')
        expect(closeButton().disabled).toBe(true)
        expect(wrapper.emitted('close')).toBeUndefined()
        expect(instances[0].isShown).toBe(true)
    })

    it('ignores an Escape that something inside already used', async () => {
        const wrapper = await openModal({}, { default: '<input class="inner">' })
        const input = root().querySelector('.inner')!
        input.addEventListener('keydown', event => event.preventDefault())

        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))

        expect(wrapper.emitted('close')).toBeUndefined()
    })

    it('keeps v-model in step when a data-bs-dismiss button closes it through Bootstrap', async () => {
        const wrapper = await openModal()

        instances[0].hide()

        expect(wrapper.emitted('close')).toHaveLength(1)
        expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
    })

    it('moves focus to initialFocus and back to the opener on close', async () => {
        const trigger = document.createElement('button')
        document.body.append(trigger)
        trigger.focus()

        const wrapper = await openModal({ initialFocus: '.first' }, { default: '<input class="first">' })
        expect(document.activeElement).toBe(root().querySelector('.first'))

        await wrapper.setProps({ open: false })
        await flushPromises()

        expect(document.activeElement).toBe(trigger)
        trigger.remove()
    })

    it('takes the theme of the place it is used in', async () => {
        const wall = document.createElement('div')
        wall.dataset.theme = 'blue'
        document.body.append(wall)
        const wrapper = mount(FwModal, { props: { title: 'Titel', closeLabel: 'Sluiten' }, attachTo: wall })

        await wrapper.setProps({ open: true })
        await flushPromises()

        expect(root().dataset.theme).toBe('blue')
        wrapper.unmount()
        wall.remove()
    })

    it('renders the title and footer slots', async () => {
        await openModal({}, {
            title: '<span class="custom-title">Eigen titel</span>',
            'footer-start': '<button class="cancel">Annuleren</button>',
            'footer-end': '<button class="confirm">Verwijderen</button>',
        })

        expect(root().querySelector('h2 .custom-title')).not.toBeNull()
        expect(root().querySelector('.fw-modal-footer-start .cancel')).not.toBeNull()
        expect(root().querySelector('.fw-modal-footer-end .confirm')).not.toBeNull()
    })

    it('has no footer without footer slots', async () => {
        await openModal()

        expect(root().querySelector('.fw-modal-footer')).toBeNull()
    })

    it('is a form with as="form" and emits submit', async () => {
        const wrapper = await openModal({ as: 'form' }, { 'footer-end': '<button type="submit">Opslaan</button>' })
        const form = root().querySelector('form')!

        const event = new Event('submit', { bubbles: true, cancelable: true })
        form.dispatchEvent(event)

        expect(form.classList).toContain('fw-modal-content')
        expect(event.defaultPrevented).toBe(true)
        expect(wrapper.emitted('submit')).toHaveLength(1)
    })

    it('renders in place without Bootstrap when inline', () => {
        const wrapper = mount(FwModal, {
            props: { inline: true, title: 'Dienst verwijderen', closeLabel: 'Sluiten' },
            slots: { default: () => h('p', 'Inhoud') },
        })

        expect(instances).toHaveLength(0)
        expect(wrapper.find('.fw-modal').attributes()).toMatchObject({ role: 'dialog' })
        expect(wrapper.find('.fw-modal').classes()).toContain('fw-modal-inline')
        expect(wrapper.find('.fw-modal').attributes('aria-modal')).toBeUndefined()
        expect(wrapper.text()).toContain('Inhoud')
    })

    it('shows skeleton lines while the content loads, keeping the close button', async () => {
        await openModal({ skeleton: true, title: undefined }, { 'footer-end': '<button class="confirm">Opslaan</button>' })

        expect(root().getAttribute('aria-busy')).toBe('true')
        expect(root().querySelectorAll('h2 .fw-skeleton')).toHaveLength(1)
        expect(root().querySelectorAll('.fw-modal-body .fw-skeleton-line')).toHaveLength(3)
        expect(root().textContent).not.toContain('Weet je het zeker?')
        expect(root().querySelector('.fw-modal-footer')).toBeNull()
        expect(closeButton()).not.toBeNull()
    })

    it('hides and then disposes the Bootstrap modal when unmounted while open', async () => {
        const wrapper = await openModal()
        const instance = instances[0]

        wrapper.unmount()

        expect(instance.hide).toHaveBeenCalled()
        expect(instance.dispose).toHaveBeenCalled()
    })

    it('disposes the Bootstrap modal when unmounted closed', () => {
        const wrapper = modal()

        wrapper.unmount()

        expect(instances[0].dispose).toHaveBeenCalled()
        expect(instances[0].hide).not.toHaveBeenCalled()
    })
})
