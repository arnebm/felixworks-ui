import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { h, nextTick, type Component } from 'vue'
import FwRepeater from '../FwRepeater.vue'

interface Rule { id: number, rate: string }

const rules = (): Rule[] => [{ id: 1, rate: '0,23' }, { id: 2, rate: '1' }, { id: 3, rate: '5' }]

let nextId = 10

function factory(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
    const wrapper: VueWrapper = mount(FwRepeater as Component, {
        attachTo: document.body,
        props: {
            label: 'Reiskostenregels',
            addLabel: 'Regel toevoegen',
            removeLabel: (i: number) => `Regel ${i + 1} verwijderen`,
            createRow: () => ({ id: nextId++, rate: '' }),
            modelValue: rules(),
            'onUpdate:modelValue': (rows: Rule[]) => wrapper.setProps({ modelValue: rows }),
            ...props,
        },
        slots: {
            row: ({ row, disabled }: { row: Rule, disabled: boolean }) => h('input', { class: 'rate', value: row.rate, disabled, 'aria-label': 'Tarief' }),
            ...slots,
        },
    })
    return wrapper
}

const rowsOf = (wrapper: ReturnType<typeof factory>) => wrapper.findAll('.fw-repeater-row:not(.fw-repeater-fixed)')

describe('FwRepeater', () => {
    afterEach(() => {
        document.body.innerHTML = ''
        vi.restoreAllMocks()
    })

    it('is a group named by label, with a named group per row', () => {
        const wrapper = factory({ rowLabel: (i: number) => `Regel ${i + 1}` })

        expect(wrapper.attributes('role')).toBe('group')
        expect(wrapper.attributes('aria-label')).toBe('Reiskostenregels')
        const rows = rowsOf(wrapper)
        expect(rows).toHaveLength(3)
        expect(rows[1].attributes('role')).toBe('group')
        expect(rows[1].attributes('aria-label')).toBe('Regel 2')
    })

    it('names rows with the label and number by default', () => {
        expect(rowsOf(factory())[0].attributes('aria-label')).toBe('Reiskostenregels 1')
    })

    it('renders the row slot with row, index and disabled', () => {
        const wrapper = factory()

        expect(wrapper.findAll('input.rate').map(input => (input.element as HTMLInputElement).value)).toEqual(['0,23', '1', '5'])
    })

    describe('columns', () => {
        it('shows the headers, hidden from screen readers, and builds the grid from the widths', () => {
            const wrapper = factory({ columns: [{ key: 'type', label: 'Type', width: '2fr' }, { key: 'rate', label: 'Tarief per' }] })

            const head = wrapper.find('.fw-repeater-head')
            expect(head.attributes('aria-hidden')).toBe('true')
            expect(head.findAll('.fw-repeater-heading').map(c => c.text())).toEqual(['Type', 'Tarief per'])
            expect(wrapper.attributes('style')).toContain('--fw-repeater-columns: 2fr minmax(0, 1fr)')
        })

        it('has no header without columns', () => {
            expect(factory().find('.fw-repeater-head').exists()).toBe(false)
        })
    })

    describe('add', () => {
        it('appends a row from createRow, emits add and focuses its first field', async () => {
            const wrapper = factory()

            await wrapper.find('.fw-repeater-add button').trigger('click')
            await nextTick()

            const emitted = wrapper.emitted('update:modelValue')!.slice(-1)[0][0] as Rule[]
            expect(emitted).toHaveLength(4)
            expect(wrapper.emitted('add')![0][0]).toEqual(emitted[3])
            expect(document.activeElement).toBe(wrapper.findAll('input.rate')[3].element)
        })

        it('hides the add button at max', () => {
            expect(factory({ max: 3 }).find('.fw-repeater-add').exists()).toBe(false)
            expect(factory({ max: 4 }).find('.fw-repeater-add').exists()).toBe(true)
        })

        it('shows the add label', () => {
            expect(factory().find('.fw-repeater-add').text()).toContain('Regel toevoegen')
        })
    })

    describe('remove', () => {
        it('has a named remove button per row that removes it and emits remove', async () => {
            const wrapper = factory()

            const buttons = wrapper.findAll('.fw-repeater-remove')
            expect(buttons.map(b => b.attributes('aria-label'))).toEqual(['Regel 1 verwijderen', 'Regel 2 verwijderen', 'Regel 3 verwijderen'])
            await buttons[1].trigger('click')

            expect((wrapper.emitted('update:modelValue')![0][0] as Rule[]).map(r => r.id)).toEqual([1, 3])
            expect(wrapper.emitted('remove')![0]).toEqual([{ id: 2, rate: '1' }, 1])
        })

        it('focuses the first field of the row above after removing', async () => {
            const wrapper = factory()

            await wrapper.findAll('.fw-repeater-remove')[2].trigger('click')
            await nextTick()

            expect(document.activeElement).toBe(wrapper.findAll('input.rate')[1].element)
        })

        it('focuses the add button after removing the first row', async () => {
            const wrapper = factory()

            await wrapper.findAll('.fw-repeater-remove')[0].trigger('click')
            await nextTick()

            expect(document.activeElement).toBe(wrapper.find('.fw-repeater-add button').element)
        })

        it('has no remove buttons at min, so the last row stays with min 1', () => {
            expect(factory({ min: 3 }).findAll('.fw-repeater-remove')).toHaveLength(0)
            expect(factory({ min: 1, modelValue: [{ id: 1, rate: '' }] }).findAll('.fw-repeater-remove')).toHaveLength(0)
            expect(factory({ min: 2 }).findAll('.fw-repeater-remove')).toHaveLength(3)
        })
    })

    describe('errors', () => {
        it('shows a row error under its row and links it with aria-describedby', () => {
            const wrapper = factory({ rowErrors: [undefined, 'Vul een tarief in'] })

            const row = rowsOf(wrapper)[1]
            const error = row.find('.fw-repeater-error')
            expect(error.text()).toBe('Vul een tarief in')
            expect(row.attributes('aria-describedby')).toBe(error.attributes('id'))
            expect(error.element.parentElement?.getAttribute('aria-live')).toBe('polite')
            expect(rowsOf(wrapper)[0].attributes('aria-describedby')).toBeUndefined()
        })

        it('shows a list error under the rows and links it to the root', () => {
            const wrapper = factory({ errorText: 'Pauzes overlappen elkaar' })

            const error = wrapper.find('.fw-repeater-list-error')
            expect(error.text()).toBe('Pauzes overlappen elkaar')
            expect(wrapper.attributes('aria-describedby')).toBe(error.attributes('id'))
        })

        it('has no list error without errorText', () => {
            const wrapper = factory()

            expect(wrapper.find('.fw-repeater-list-error').exists()).toBe(false)
            expect(wrapper.attributes('aria-describedby')).toBeUndefined()
        })
    })

    describe('fixed row', () => {
        it('renders the fixed slot as a named last row without a remove button', () => {
            const wrapper = factory({ fixedLabel: 'Diensten langer dan 9 uur' }, { fixed: () => h('span', { class: 'fixed' }, 'Langer dan 9 uur') })

            const fixed = wrapper.find('.fw-repeater-fixed')
            expect(fixed.attributes('aria-label')).toBe('Diensten langer dan 9 uur')
            expect(fixed.find('.fixed').exists()).toBe(true)
            expect(fixed.find('.fw-repeater-remove').exists()).toBe(false)
            expect(fixed.element.previousElementSibling).toBe(rowsOf(wrapper)[2].element)
        })
    })

    describe('disabled', () => {
        it('passes disabled to the slots and has no add or remove buttons', () => {
            const wrapper = factory({ disabled: true }, { fixed: ({ disabled }: { disabled: boolean }) => h('input', { class: 'fixed', disabled }) })

            expect(wrapper.findAll('input.rate').every(input => (input.element as HTMLInputElement).disabled)).toBe(true)
            expect((wrapper.find('input.fixed').element as HTMLInputElement).disabled).toBe(true)
            expect(wrapper.find('.fw-repeater-remove').exists()).toBe(false)
            expect(wrapper.find('.fw-repeater-add').exists()).toBe(false)
        })
    })

    it('keeps rows apart without ids, so fields stay with their row', async () => {
        const plain = [{ rate: 'a' }, { rate: 'b' }]
        const wrapper = factory({ modelValue: plain })

        await wrapper.findAll('.fw-repeater-remove')[0].trigger('click')

        expect(wrapper.findAll('input.rate').map(input => (input.element as HTMLInputElement).value)).toEqual(['b'])
    })

    it('warns when min is larger than max', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)

        factory({ min: 4, max: 2 })

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('min (4) is larger than max (2)'))
    })

    describe('density compact', () => {
        const two = (): Rule[] => [{ id: 1, rate: '0,23' }, { id: 2, rate: '1' }]

        it('adds with a small text button that has the add label, not FwAddButton', async () => {
            const wrapper = factory({ density: 'compact', min: 1, modelValue: [{ id: 1, rate: '' }] })

            expect(wrapper.classes()).toContain('fw-repeater-compact')
            expect(wrapper.find('.fw-add-button').exists()).toBe(false)
            const add = wrapper.find('.fw-repeater-add button')
            expect(add.classes()).toEqual(expect.arrayContaining(['fw-button-text', 'fw-button-sm']))
            expect(add.text()).toBe('Regel toevoegen')
            await add.trigger('click')
            expect(rowsOf(wrapper)).toHaveLength(2)
            expect(document.activeElement).toBe(wrapper.findAll('input.rate')[1].element)
        })

        it('has no remove column at min, and one on every row above min', async () => {
            const wrapper = factory({ density: 'compact', min: 1, modelValue: [{ id: 1, rate: '' }] })

            expect(wrapper.classes()).toContain('fw-repeater-no-remove')
            expect(wrapper.find('.fw-repeater-remove').exists()).toBe(false)

            await wrapper.find('.fw-repeater-add button').trigger('click')
            expect(wrapper.classes()).not.toContain('fw-repeater-no-remove')
            const removes = wrapper.findAll('.fw-repeater-remove')
            expect(removes).toHaveLength(2)
            expect(removes.map(button => button.attributes('aria-label'))).toEqual(['Regel 1 verwijderen', 'Regel 2 verwijderen'])
            expect(removes[0].classes()).toContain('fw-button-sm')
        })

        it('drops the remove column again at min and focuses the row above', async () => {
            const wrapper = factory({ density: 'compact', min: 1, modelValue: two() })

            await wrapper.findAll('.fw-repeater-remove')[1].trigger('click')
            await nextTick()
            expect(rowsOf(wrapper)).toHaveLength(1)
            expect(wrapper.classes()).toContain('fw-repeater-no-remove')
            expect(document.activeElement).toBe(wrapper.find('input.rate').element)
        })

        it('focuses the add button after removing the first row', async () => {
            const wrapper = factory({ density: 'compact', min: 1, modelValue: two() })

            await wrapper.findAll('.fw-repeater-remove')[0].trigger('click')
            await nextTick()
            expect(document.activeElement).toBe(wrapper.find('.fw-repeater-add button').element)
        })

        it('keeps errors and hides the add button at max and when disabled', () => {
            const atMax = factory({ density: 'compact', max: 2, modelValue: two(), errorText: 'Pauzes overlappen elkaar', rowErrors: ['Eindtijd ontbreekt'] })
            expect(atMax.find('.fw-repeater-add').exists()).toBe(false)
            expect(atMax.find('.fw-repeater-list-error').text()).toBe('Pauzes overlappen elkaar')
            expect(rowsOf(atMax)[0].find('.fw-repeater-error').text()).toBe('Eindtijd ontbreekt')

            const disabled = factory({ density: 'compact', disabled: true, modelValue: two() })
            expect(disabled.find('.fw-repeater-add').exists()).toBe(false)
            expect(disabled.find('.fw-repeater-remove').exists()).toBe(false)
        })

        it('shows a text-button skeleton to add, with nothing to click', () => {
            const wrapper = factory({ density: 'compact', skeleton: true })

            expect(wrapper.find('.fw-repeater-add-skeleton .fw-skeleton').exists()).toBe(true)
            expect(wrapper.find('.fw-add-button-skeleton').exists()).toBe(false)
            expect(wrapper.find('button').exists()).toBe(false)
        })

        it('keeps the default layout without density', () => {
            const wrapper = factory({ min: 1, modelValue: [{ id: 1, rate: '' }] })

            expect(wrapper.classes()).not.toContain('fw-repeater-compact')
            expect(wrapper.classes()).not.toContain('fw-repeater-no-remove')
            expect(wrapper.find('.fw-add-button').exists()).toBe(true)
        })
    })

    describe('skeleton', () => {
        it('keeps the header, shows field blocks per column and the add skeleton, with nothing to click', () => {
            const wrapper = factory({ skeleton: true, skeletonRows: 3, columns: [{ key: 'a', label: 'A' }, { key: 'b', label: 'B' }] })

            expect(wrapper.attributes('aria-busy')).toBe('true')
            expect(wrapper.find('.fw-repeater-head').exists()).toBe(true)
            expect(wrapper.findAll('.fw-repeater-line')).toHaveLength(3)
            expect(wrapper.findAll('.fw-repeater-line .fw-skeleton')).toHaveLength(6)
            expect(wrapper.find('.fw-add-button-skeleton').exists()).toBe(true)
            expect(wrapper.find('input').exists()).toBe(false)
            expect(wrapper.find('button').exists()).toBe(false)
        })

        it('has no aria-busy when not loading', () => {
            expect(factory().attributes('aria-busy')).toBeUndefined()
        })
    })
})
