import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwPagination from '../FwPagination.vue'

const labels = { ariaLabel: 'Paginering', prevLabel: 'Vorige', nextLabel: 'Volgende' }

/** The row as text: numbers and … for the ellipsis. */
const row = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('.fw-pagination-page, .fw-pagination-gap').map(cell => cell.text()).join(' ')
const page = (wrapper: ReturnType<typeof mount>, n: number) => wrapper.findAll('.fw-pagination-page').find(cell => cell.text() === String(n))!
const prev = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('.fw-pagination-step')[0]
const next = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('.fw-pagination-step')[1]

describe('FwPagination', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders a named nav with buttons and the current page', () => {
        const wrapper = mount(FwPagination, { props: { ...labels, total: 100, modelValue: 2, pageLabel: 'Pagina {page}' } })

        expect(wrapper.find('nav').attributes('aria-label')).toBe('Paginering')
        expect(row(wrapper)).toBe('1 2 3 4')
        expect(page(wrapper, 2).attributes('aria-current')).toBe('page')
        expect(page(wrapper, 2).classes()).toContain('fw-pagination-current')
        expect(page(wrapper, 3).attributes('aria-current')).toBeUndefined()
        expect(page(wrapper, 3).attributes('aria-label')).toBe('Pagina 3')
        expect(page(wrapper, 3).element.tagName).toBe('BUTTON')
        expect(prev(wrapper).attributes('aria-label')).toBe('Vorige')
        expect(next(wrapper).attributes('aria-label')).toBe('Volgende')
    })

    it.each([
        [1, '1 2 3 4 5 … 20'],
        [4, '1 2 3 4 5 … 20'],
        [5, '1 … 4 5 6 … 20'],
        [10, '1 … 9 10 11 … 20'],
        [16, '1 … 15 16 17 … 20'],
        [17, '1 … 16 17 18 19 20'],
        [20, '1 … 16 17 18 19 20'],
    ])('keeps 7 cells on page %i: %s', (current, expected) => {
        const wrapper = mount(FwPagination, { props: { ...labels, total: 500, modelValue: current } })

        expect(row(wrapper)).toBe(expected)
        expect(wrapper.find('.fw-pagination-gap').attributes('aria-hidden')).toBe('true')
    })

    it('shows every number up to 7 pages', () => {
        const wrapper = mount(FwPagination, { props: { ...labels, total: 175, modelValue: 4 } })

        expect(row(wrapper)).toBe('1 2 3 4 5 6 7')
    })

    it('keeps more numbers with more siblings', () => {
        const wrapper = mount(FwPagination, { props: { ...labels, total: 500, modelValue: 10, siblings: 2 } })

        expect(row(wrapper)).toBe('1 … 8 9 10 11 12 … 20')
    })

    it('goes to a page on a click: v-model and change', async () => {
        const wrapper = mount(FwPagination, { props: { ...labels, total: 500, modelValue: 10 } })

        await page(wrapper, 11).trigger('click')
        await next(wrapper).trigger('click')
        await prev(wrapper).trigger('click')

        expect(wrapper.emitted('update:modelValue')).toEqual([[11], [12], [11]])
        expect(wrapper.emitted('change')).toEqual([[11], [12], [11]])
    })

    it('does nothing on the current page', async () => {
        const wrapper = mount(FwPagination, { props: { ...labels, total: 500, modelValue: 10 } })

        await page(wrapper, 10).trigger('click')

        expect(wrapper.emitted('change')).toBeUndefined()
    })

    it('keeps the arrows focusable but inert at the ends', async () => {
        const first = mount(FwPagination, { props: { ...labels, total: 100, modelValue: 1 } })
        const last = mount(FwPagination, { props: { ...labels, total: 100, modelValue: 4 } })

        expect(prev(first).attributes('aria-disabled')).toBe('true')
        expect(prev(first).attributes('disabled')).toBeUndefined()
        expect(next(last).attributes('aria-disabled')).toBe('true')

        await prev(first).trigger('click')
        await next(last).trigger('click')

        expect(first.emitted('change')).toBeUndefined()
        expect(last.emitted('change')).toBeUndefined()
    })

    it('fills in the results text', async () => {
        const wrapper = mount(FwPagination, {
            props: { ...labels, total: 90, modelValue: 2, resultsLabel: 'Resultaten: {from}-{to} van {total}' },
        })
        const status = wrapper.find('[role="status"]')

        expect(status.text()).toBe('Resultaten: 26-50 van 90')

        await wrapper.setProps({ modelValue: 4 })

        expect(wrapper.find('[role="status"]').text()).toBe('Resultaten: 76-90 van 90')
    })

    it('lets the results slot replace the text', () => {
        const wrapper = mount(FwPagination, {
            props: { ...labels, total: 90, modelValue: 1, resultsLabel: '{from}-{to}' },
            slots: { results: '<template #results="{ from, to, total, text }">{{ text }} | {{ from }} {{ to }} {{ total }}</template>' },
        })

        expect(wrapper.find('[role="status"]').text()).toBe('1-25 | 1 25 90')
    })

    it('moves the page back when the total shrinks, without change', async () => {
        const wrapper = mount(FwPagination, { props: { ...labels, total: 500, modelValue: 20 } })

        await wrapper.setProps({ total: 120 })

        expect(wrapper.emitted('update:modelValue')?.slice(-1)).toEqual([[5]])
        expect(wrapper.emitted('change')).toBeUndefined()
    })

    it('keeps the page while there is no total yet', () => {
        const wrapper = mount(FwPagination, { props: { ...labels, total: 0, modelValue: 3, emptyLabel: 'Leeg' } })

        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })

    it('names the nav by its label', () => {
        const wrapper = mount(FwPagination, { props: { ...labels, total: 100, label: 'Medewerkers' } })
        const label = wrapper.find('.fw-pagination-label')

        expect(wrapper.find('nav').attributes('aria-labelledby')).toBe(label.attributes('id'))
        expect(wrapper.find('nav').attributes('aria-label')).toBeUndefined()
        expect(label.text()).toBe('Medewerkers')
    })

    it('warns without a label or aria-label', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        mount(FwPagination, { props: { prevLabel: 'V', nextLabel: 'N', total: 10 } })

        expect(warn).toHaveBeenCalledWith('[FwPagination] A pagination without a label needs an aria-label.')
    })

    it('ignores clicks while loading and shows the loading text', async () => {
        const wrapper = mount(FwPagination, {
            props: { ...labels, total: 500, modelValue: 10, loading: true, loadingLabel: 'Laden', resultsLabel: '{from}' },
        })

        expect(wrapper.find('nav').attributes('aria-busy')).toBe('true')
        expect(wrapper.find('[role="status"]').text()).toBe('Laden')
        expect(wrapper.find('.fw-pagination-spinner').exists()).toBe(true)
        expect(page(wrapper, 11).attributes('aria-disabled')).toBe('true')

        await page(wrapper, 11).trigger('click')

        expect(wrapper.emitted('change')).toBeUndefined()
    })

    it('shows the error with a retry button, and the numbers stay usable', async () => {
        const wrapper = mount(FwPagination, {
            props: { ...labels, total: 500, modelValue: 10, error: true, errorLabel: 'Mislukt.', retryLabel: 'Opnieuw' },
        })
        const alert = wrapper.find('[role="alert"]')

        expect(alert.text()).toContain('Mislukt.')
        expect(wrapper.find('[role="status"]').exists()).toBe(false)

        await alert.find('button').trigger('click')
        await page(wrapper, 11).trigger('click')

        expect(wrapper.emitted('retry')).toHaveLength(1)
        expect(wrapper.emitted('change')).toEqual([[11]])
    })

    it('shows the empty text alone, or nothing without one', () => {
        const empty = mount(FwPagination, { props: { ...labels, total: 0, emptyLabel: 'Geen resultaten' } })
        const nothing = mount(FwPagination, { props: { ...labels, total: 0 } })

        expect(empty.find('.fw-pagination-pages').exists()).toBe(false)
        expect(empty.find('[role="status"]').text()).toBe('Geen resultaten')
        expect(nothing.find('nav').exists()).toBe(false)
    })

    it('hides the numbers on a single page with hideSinglePage', () => {
        const wrapper = mount(FwPagination, {
            props: { ...labels, total: 12, hideSinglePage: true, resultsLabel: '{from}-{to} van {total}' },
        })

        expect(wrapper.find('.fw-pagination-pages').exists()).toBe(false)
        expect(wrapper.find('[role="status"]').text()).toBe('1-12 van 12')
    })

    it('takes the whole row out of the Tab order when disabled', async () => {
        const wrapper = mount(FwPagination, { props: { ...labels, total: 500, modelValue: 10, disabled: true } })

        expect(wrapper.classes()).toContain('fw-pagination-disabled')
        expect(wrapper.findAll('button').every(button => button.attributes('disabled') !== undefined)).toBe(true)
    })

    describe('links', () => {
        it('renders the pages as links and still sets the v-model', async () => {
            const wrapper = mount(FwPagination, {
                props: { ...labels, total: 500, modelValue: 10, pageTo: (n: number) => `?page=${n}` },
            })

            expect(page(wrapper, 11).element.tagName).toBe('A')
            expect(page(wrapper, 11).attributes('href')).toBe('?page=11')
            expect(next(wrapper).attributes('href')).toBe('?page=11')

            await page(wrapper, 11).trigger('click')

            expect(wrapper.emitted('change')).toEqual([[11]])
        })

        it('keeps a disabled end focusable, without an href', () => {
            const wrapper = mount(FwPagination, {
                props: { ...labels, total: 500, modelValue: 1, pageTo: (n: number) => `?page=${n}` },
            })

            expect(prev(wrapper).attributes('href')).toBeUndefined()
            expect(prev(wrapper).attributes('role')).toBe('link')
            expect(prev(wrapper).attributes('tabindex')).toBe('0')
            expect(prev(wrapper).attributes('aria-disabled')).toBe('true')
        })

        it('goes through the router on a plain click', async () => {
            const push = vi.fn(() => Promise.resolve())
            const router = { push, resolve: (to: string) => ({ href: `/list${to}` }) }
            const wrapper = mount(FwPagination, {
                props: { ...labels, total: 500, modelValue: 10, pageTo: (n: number) => `?page=${n}` },
                global: { config: { globalProperties: { $router: router } } },
            })

            expect(page(wrapper, 11).attributes('href')).toBe('/list?page=11')

            await page(wrapper, 11).trigger('click', { button: 0 })

            expect(push).toHaveBeenCalledWith('?page=11')
        })
    })

    describe('skeleton', () => {
        it('shows a bone per cell and a results line, with nothing to focus', () => {
            const wrapper = mount(FwPagination, { props: { ...labels, skeleton: true, resultsLabel: '{from}' } })

            expect(wrapper.find('nav').attributes('aria-busy')).toBe('true')
            expect(wrapper.findAll('.fw-pagination-bone')).toHaveLength(9)
            expect(wrapper.find('.fw-pagination-bone').classes()).toContain('fw-skeleton-rect')
            expect(wrapper.findAll('.fw-skeleton')).toHaveLength(10)
            expect(wrapper.find('button').exists()).toBe(false)
            expect(wrapper.find('a').exists()).toBe(false)
        })

        it('has as many bones as the row when the total is known', () => {
            const wrapper = mount(FwPagination, { props: { ...labels, skeleton: true, total: 75 } })

            expect(wrapper.findAll('.fw-pagination-bone')).toHaveLength(5)
        })
    })
})
