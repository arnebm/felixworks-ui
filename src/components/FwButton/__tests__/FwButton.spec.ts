import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwButton from '../FwButton.vue'

describe('FwButton', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders a native button of type button with the label', () => {
        const wrapper = mount(FwButton, { props: { label: 'Opslaan' } })

        expect(wrapper.element.tagName).toBe('BUTTON')
        expect(wrapper.attributes('type')).toBe('button')
        expect(wrapper.text()).toBe('Opslaan')
        expect(wrapper.classes()).toEqual(expect.arrayContaining(['btn', 'fw-button', 'fw-button-primary', 'fw-button-md']))
    })

    it('lets the default slot replace the label', () => {
        const wrapper = mount(FwButton, { props: { label: 'Label' }, slots: { default: 'Slot' } })

        expect(wrapper.text()).toBe('Slot')
    })

    it('applies the variant and size classes', () => {
        const wrapper = mount(FwButton, { props: { label: 'Verwijderen', variant: 'danger', size: 'sm' } })

        expect(wrapper.classes()).toEqual(expect.arrayContaining(['fw-button-danger', 'fw-button-sm']))
    })

    it('passes the native type', () => {
        const wrapper = mount(FwButton, { props: { label: 'Opslaan', type: 'submit' } })

        expect(wrapper.attributes('type')).toBe('submit')
    })

    it('emits click', async () => {
        const wrapper = mount(FwButton, { props: { label: 'Opslaan' } })

        await wrapper.trigger('click')

        expect(wrapper.emitted('click')).toHaveLength(1)
    })

    it('is natively disabled and emits no click when disabled', async () => {
        const wrapper = mount(FwButton, { props: { label: 'Opslaan', disabled: true } })

        await wrapper.trigger('click')

        expect(wrapper.attributes('disabled')).toBeDefined()
        expect(wrapper.attributes('aria-disabled')).toBeUndefined()
        expect(wrapper.emitted('click')).toBeUndefined()
    })

    it('stays focusable while loading, blocks the click and announces the loading label', async () => {
        const wrapper = mount(FwButton, { props: { label: 'Opslaan', loading: true, loadingLabel: 'Bezig met opslaan' } })

        await wrapper.trigger('click')

        expect(wrapper.attributes('disabled')).toBeUndefined()
        expect(wrapper.attributes('aria-disabled')).toBe('true')
        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.find('.fw-button-spinner').exists()).toBe(true)
        expect(wrapper.find('.visually-hidden').text()).toBe('Bezig met opslaan')
        expect(wrapper.emitted('click')).toBeUndefined()
    })

    it.each([
        [false, 1],
        [true, 0],
    ])('submits its form only when not loading (loading: %s)', (loading, submits) => {
        const onSubmit = vi.fn((event: Event) => event.preventDefault())
        const wrapper = mount({
            components: { FwButton },
            setup: () => ({ loading, onSubmit }),
            template: '<form @submit="onSubmit"><FwButton type="submit" label="Opslaan" :loading="loading" /></form>',
        }, { attachTo: document.body })

        wrapper.find('button').element.click()

        expect(onSubmit).toHaveBeenCalledTimes(submits)
        wrapper.unmount()
    })

    it('keeps the label in the accessible name while loading', () => {
        const wrapper = mount(FwButton, { props: { label: 'Opslaan', loading: true } })

        expect(wrapper.find('.fw-button-label').text()).toBe('Opslaan')
    })

    it('renders icons before and after the label', () => {
        const wrapper = mount(FwButton, { props: { label: 'Plaatsen', iconLeft: 'plus', iconRight: 'arrow-right' } })
        const icons = wrapper.findAll('.fw-icon')

        expect(icons).toHaveLength(2)
        expect(icons[0].classes()).toContain('ph-plus')
        expect(icons[1].classes()).toContain('ph-arrow-right')
        expect(icons[0].attributes('aria-hidden')).toBe('true')
    })

    it('applies the subtle variant', () => {
        const wrapper = mount(FwButton, { props: { label: 'Inschrijflijst', variant: 'subtle', size: 'sm' } })

        expect(wrapper.classes()).toContain('fw-button-subtle')
    })

    describe('indicator', () => {
        it('puts a hidden dot on the left icon and fills the icon', () => {
            const wrapper = mount(FwButton, { props: { label: 'Inschrijflijst', iconLeft: 'clipboard-text', indicator: true } })
            const icon = wrapper.find('.fw-button-icon')

            expect(icon.exists()).toBe(true)
            expect(icon.find('.fw-icon').classes()).toEqual(expect.arrayContaining(['ph-fill', 'ph-clipboard-text']))
            expect(icon.find('.fw-button-indicator').attributes('aria-hidden')).toBe('true')
            expect(wrapper.element.firstElementChild).toBe(icon.element)
        })

        it('reads the indicator label after the label', () => {
            const wrapper = mount(FwButton, {
                props: { label: 'Inschrijflijst', iconLeft: 'clipboard-text', indicator: true, indicatorLabel: '5 van 8 ingeschreven' },
            })
            const hidden = wrapper.findAll('.visually-hidden').map(el => el.text())

            expect(hidden).toContain(', 5 van 8 ingeschreven')
        })

        it('shows no dot and no indicator label without indicator', () => {
            const wrapper = mount(FwButton, { props: { label: 'Inschrijflijst', iconLeft: 'clipboard-text', indicatorLabel: '5 van 8 ingeschreven' } })

            expect(wrapper.find('.fw-button-indicator').exists()).toBe(false)
            expect(wrapper.find('.fw-icon').classes()).toContain('ph')
            expect(wrapper.text()).not.toContain('5 van 8')
        })

        it('warns in development without a left icon', () => {
            const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

            mount(FwButton, { props: { label: 'Inschrijflijst', indicator: true } })

            expect(warn).toHaveBeenCalledWith(expect.stringContaining('`indicator` puts a dot on the left icon'))
            warn.mockRestore()
        })
    })

    it('uses small icons in the small size', () => {
        const wrapper = mount(FwButton, { props: { label: 'Toevoegen', size: 'sm', iconLeft: 'plus' } })

        expect(wrapper.find('.fw-icon').attributes('style')).toContain('var(--size-icon-sm')
    })

    it('renders an icon-only button with its aria-label', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        const wrapper = mount(FwButton, { props: { iconLeft: 'plus', ariaLabel: 'Toevoegen' } })

        expect(wrapper.classes()).toContain('fw-button-icon-only')
        expect(wrapper.attributes('aria-label')).toBe('Toevoegen')
        expect(warn).not.toHaveBeenCalled()
    })

    it('warns about an icon-only button without an aria-label', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        mount(FwButton, { props: { iconLeft: 'plus' } })

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('aria-label'))
    })

    it('sets aria-pressed for a toggle button only', () => {
        const toggle = mount(FwButton, { props: { label: 'Filter', pressed: true } })
        const off = mount(FwButton, { props: { label: 'Filter', pressed: false } })
        const plain = mount(FwButton, { props: { label: 'Filter' } })

        expect(toggle.attributes('aria-pressed')).toBe('true')
        expect(toggle.classes()).toContain('active')
        expect(off.attributes('aria-pressed')).toBe('false')
        expect(plain.attributes('aria-pressed')).toBeUndefined()
    })

    it('shows an icon-only toggle in the icon, not in a fill', () => {
        const on = mount(FwButton, { props: { iconLeft: 'heart', ariaLabel: 'Favoriet', pressed: true, pressedTone: 'danger' } })
        const off = mount(FwButton, { props: { iconLeft: 'heart', ariaLabel: 'Favoriet', pressed: false, pressedTone: 'danger' } })

        expect(on.attributes('aria-pressed')).toBe('true')
        expect(on.classes()).toContain('fw-button-icon-toggle')
        expect(on.classes()).toContain('fw-button-pressed-danger')
        expect(on.classes()).not.toContain('active')
        expect(on.find('.fw-icon').classes()).toContain('ph-fill')
        expect(off.find('.fw-icon').classes()).toContain('ph')
        expect(off.find('.fw-icon').classes()).not.toContain('ph-fill')
    })

    it('keeps the regular icon on a labelled toggle', () => {
        const wrapper = mount(FwButton, { props: { label: 'Filter', iconLeft: 'funnel', pressed: true } })

        expect(wrapper.classes()).not.toContain('fw-button-icon-toggle')
        expect(wrapper.find('.fw-icon').classes()).not.toContain('ph-fill')
    })

    it('renders a link with href, target and rel', () => {
        const wrapper = mount(FwButton, { props: { label: 'Openen', href: '/events', target: '_blank', rel: 'noopener' } })

        expect(wrapper.element.tagName).toBe('A')
        expect(wrapper.attributes()).toMatchObject({ href: '/events', target: '_blank', rel: 'noopener' })
        expect(wrapper.attributes('type')).toBeUndefined()
    })

    it('takes a disabled link out of the tab order', async () => {
        const wrapper = mount(FwButton, { props: { label: 'Openen', href: '/events', disabled: true } })

        await wrapper.trigger('click')

        expect(wrapper.attributes('href')).toBeUndefined()
        expect(wrapper.attributes('aria-disabled')).toBe('true')
        expect(wrapper.attributes('tabindex')).toBe('-1')
        expect(wrapper.attributes('role')).toBe('link')
        expect(wrapper.emitted('click')).toBeUndefined()
    })

    it('keeps a loading link focusable', () => {
        const wrapper = mount(FwButton, { props: { label: 'Openen', href: '/events', loading: true } })

        expect(wrapper.attributes('href')).toBeUndefined()
        expect(wrapper.attributes('tabindex')).toBe('0')
    })

    it('forwards other attributes to the root', () => {
        const wrapper = mount(FwButton, { props: { label: 'Opslaan' }, attrs: { 'aria-describedby': 'hint', 'data-test': 'save' } })

        expect(wrapper.attributes('aria-describedby')).toBe('hint')
        expect(wrapper.attributes('data-test')).toBe('save')
    })

    it('stretches with block', () => {
        const wrapper = mount(FwButton, { props: { label: 'Opslaan', block: true } })

        expect(wrapper.classes()).toContain('fw-button-block')
    })

    describe('to', () => {
        const routerWith = (push = vi.fn(() => Promise.resolve())) => ({
            push,
            resolve: (to: unknown) => ({ href: typeof to === 'string' ? to : '/resolved' }),
        })

        it('is a plain href without the router when it is a string', () => {
            const wrapper = mount(FwButton, { props: { label: 'Open', to: '/events' } })

            expect(wrapper.element.tagName).toBe('A')
            expect(wrapper.attributes('href')).toBe('/events')
        })

        it('resolves the href through the router and navigates on a plain click', async () => {
            const $router = routerWith()
            const wrapper = mount(FwButton, {
                props: { label: 'Open', to: { name: 'events' } },
                global: { config: { globalProperties: { $router } } },
            })

            expect(wrapper.attributes('href')).toBe('/resolved')

            await wrapper.trigger('click', { button: 0 })

            expect(wrapper.emitted('click')).toHaveLength(1)
            expect($router.push).toHaveBeenCalledWith({ name: 'events' })
        })

        it('leaves a modified click to the browser', async () => {
            const $router = routerWith()
            const wrapper = mount(FwButton, {
                props: { label: 'Open', to: '/events' },
                global: { config: { globalProperties: { $router } } },
            })

            await wrapper.trigger('click', { button: 0, metaKey: true })

            expect($router.push).not.toHaveBeenCalled()
        })

        it('does not navigate while disabled', async () => {
            const $router = routerWith()
            const wrapper = mount(FwButton, {
                props: { label: 'Open', to: '/events', disabled: true },
                global: { config: { globalProperties: { $router } } },
            })

            await wrapper.trigger('click', { button: 0 })

            expect($router.push).not.toHaveBeenCalled()
            expect(wrapper.attributes('href')).toBeUndefined()
        })
    })
})
