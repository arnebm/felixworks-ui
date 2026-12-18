import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { mount } from '@vue/test-utils'
import FwTable from '../FwTable.vue'

import type { FwTableColumn, FwTableRow } from '../FwTable.types'

const columns: FwTableColumn[] = [
    { key: 'name', label: 'Medewerker' },
    { key: 'start', label: 'Begintijd' },
    { key: 'amount', label: 'Bedrag', align: 'end' },
    { key: 'actions', label: 'Acties', hideLabel: true },
]

const rows: FwTableRow[] = [
    { id: 1, name: 'Anne de Vries', start: '18:00', amount: '€ 77,50' },
    { id: 2, name: 'Sem Jansen', start: '17:00', amount: '€ 93,00', rejection: 'Eindtijd klopt niet' },
]

function mountTable(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
    return mount(FwTable, { props: { caption: 'Uren van Koningsdag', columns, rows, ...props }, slots: slots as never })
}

describe('FwTable', () => {
    it('renders a real table with a visually hidden caption that names the region', () => {
        const wrapper = mountTable()

        const caption = wrapper.find('caption')
        expect(caption.text()).toBe('Uren van Koningsdag')
        expect(caption.classes()).toContain('visually-hidden')
        expect(wrapper.attributes('role')).toBe('region')
        expect(wrapper.attributes('aria-labelledby')).toBe(caption.attributes('id'))
    })

    it('renders column headers with scope col, and hides a hideLabel header visually only', () => {
        const wrapper = mountTable()

        const headers = wrapper.findAll('thead th')
        expect(headers.map(th => th.attributes('scope'))).toEqual(['col', 'col', 'col', 'col'])
        expect(headers.map(th => th.text())).toEqual(['Medewerker', 'Begintijd', 'Bedrag', 'Acties'])
        expect(headers[3].find('span').classes()).toContain('visually-hidden')
    })

    it('shows row values as text, with the first column as row header', () => {
        const wrapper = mountTable()

        const firstRow = wrapper.findAll('tbody tr')[0]
        const header = firstRow.find('th')
        expect(header.attributes('scope')).toBe('row')
        expect(header.text()).toBe('Anne de Vries')
        expect(firstRow.findAll('td').map(td => td.text())).toEqual(['18:00', '€ 77,50', ''])
    })

    it('uses a column marked rowHeader as the row header instead of the first one', () => {
        const wrapper = mountTable({ columns: [{ key: 'start', label: 'Begintijd' }, { key: 'name', label: 'Medewerker', rowHeader: true }] })

        expect(wrapper.find('tbody tr th').text()).toBe('Anne de Vries')
    })

    it('aligns cells and headers of an end column', () => {
        const wrapper = mountTable()

        expect(wrapper.findAll('thead th')[2].classes()).toContain('fw-table-align-end')
        expect(wrapper.findAll('tbody tr')[0].findAll('td')[1].classes()).toContain('fw-table-align-end')
    })

    it('sets fixed column widths through a colgroup', () => {
        const wrapper = mountTable({ columns: [{ key: 'name', label: 'Medewerker', width: '12rem' }, { key: 'start', label: 'Begintijd' }] })

        const cols = wrapper.findAll('colgroup col')
        expect(cols[0].attributes('style')).toContain('width: 12rem')
        expect(cols[1].attributes('style')).toBeUndefined()
    })

    it('renders components in a cell slot with the row, value and index', () => {
        const wrapper = mountTable({}, {
            'cell-actions': ({ row, index }: { index: number, row: FwTableRow }) => h('button', { type: 'button' }, `Bewerk ${String(row.name)} ${index}`),
            'cell-amount': ({ value }: { value: unknown }) => h('strong', String(value)),
        })

        expect(wrapper.findAll('tbody button').map(b => b.text())).toEqual(['Bewerk Anne de Vries 0', 'Bewerk Sem Jansen 1'])
        expect(wrapper.find('tbody strong').text()).toBe('€ 77,50')
    })

    it('renders a header slot', () => {
        const wrapper = mountTable({}, { 'header-amount': ({ column }: { column: FwTableColumn }) => h('em', column.label) })

        expect(wrapper.find('thead em').text()).toBe('Bedrag')
    })

    it('renders a full-width details row only where the slot renders something', () => {
        const wrapper = mountTable({}, {
            details: ({ row }: { row: FwTableRow }) => (row.rejection ? h('p', String(row.rejection)) : null),
        })

        const details = wrapper.findAll('tr.fw-table-details')
        expect(details).toHaveLength(1)
        expect(details[0].find('td').attributes('colspan')).toBe('4')
        expect(details[0].text()).toBe('Eindtijd klopt niet')
        expect(details[0].element.previousElementSibling?.textContent).toContain('Sem Jansen')
    })

    it('renders a totals row in tfoot, with a total slot', () => {
        const wrapper = mountTable({ totals: { name: 'Totaal', amount: '€ 170,50' } }, {
            'total-amount': ({ value }: { value: unknown }) => h('span', { class: 'sum' }, String(value)),
        })

        const total = wrapper.find('tfoot tr')
        expect(total.find('th').attributes('scope')).toBe('row')
        expect(total.find('th').text()).toBe('Totaal')
        expect(total.find('.sum').text()).toBe('€ 170,50')
    })

    it('has no totals row without totals', () => {
        expect(mountTable().find('tfoot').exists()).toBe(false)
    })

    it('uses rowKey to identify rows', () => {
        const wrapper = mountTable({ rowKey: (row: FwTableRow) => String(row.name) })

        expect(wrapper.findAll('tbody tr')).toHaveLength(2)
    })

    it('applies compact and sticky first column', () => {
        const wrapper = mountTable({ compact: true, stickyFirstColumn: true })

        expect(wrapper.classes()).toEqual(expect.arrayContaining(['fw-table-compact', 'fw-table-sticky']))
    })

    it('has row lines by default, and none with rowLines false', () => {
        expect(mountTable().classes()).not.toContain('fw-table-no-row-lines')
        expect(mountTable({ rowLines: false }).classes()).toContain('fw-table-no-row-lines')
    })

    it('keeps the totals row and its content with rowLines false', () => {
        const wrapper = mountTable({ rowLines: false, totals: { name: 'Totaal', amount: '€ 170,50' } })

        expect(wrapper.find('tfoot .fw-table-totals').exists()).toBe(true)
        expect(wrapper.find('tfoot').text()).toContain('€ 170,50')
    })

    it('forwards attributes to the root', () => {
        const wrapper = mount(FwTable, { props: { caption: 'Uren', columns, rows }, attrs: { 'data-test': 'hours' } })

        expect(wrapper.attributes('data-test')).toBe('hours')
    })

    describe('empty', () => {
        it('shows the empty state under the headers when there are no rows', () => {
            const wrapper = mountTable({ rows: [], emptyTitle: 'Geen urenregistraties gevonden', emptyDescription: 'Probeer een andere periode.' })

            expect(wrapper.findAll('thead th')).toHaveLength(4)
            const cell = wrapper.find('tr.fw-table-empty td')
            expect(cell.attributes('colspan')).toBe('4')
            expect(cell.find('.fw-empty-state').text()).toContain('Geen urenregistraties gevonden')
            expect(cell.text()).toContain('Probeer een andere periode.')
            expect(wrapper.find('tfoot').exists()).toBe(false)
        })

        it('lets the empty slot replace the empty state', () => {
            const wrapper = mountTable({ rows: [] }, { empty: () => h('p', { class: 'custom' }, 'Niets') })

            expect(wrapper.find('tr.fw-table-empty .custom').text()).toBe('Niets')
        })

        it('shows only the headers without an empty title or slot', () => {
            const wrapper = mountTable({ rows: [] })

            expect(wrapper.find('tbody').exists()).toBe(false)
        })
    })

    describe('skeleton', () => {
        it('keeps the headers, shows skeleton rows and sets aria-busy', () => {
            const wrapper = mountTable({ skeleton: true, rows: undefined, skeletonRows: 2, totals: { name: 'Totaal' } })

            expect(wrapper.attributes('aria-busy')).toBe('true')
            expect(wrapper.findAll('thead th')).toHaveLength(4)
            const bodyRows = wrapper.findAll('tbody tr')
            expect(bodyRows).toHaveLength(2)
            expect(bodyRows[0].findAll('.fw-skeleton')).toHaveLength(4)
            expect(wrapper.find('tfoot').exists()).toBe(false)
        })

        it('renders no cell slots, so there is nothing to click or focus', () => {
            const wrapper = mountTable({ skeleton: true }, { 'cell-actions': () => h('button', { type: 'button' }, 'Bewerk') })

            expect(wrapper.find('tbody button').exists()).toBe(false)
            expect(wrapper.text()).not.toContain('Anne de Vries')
        })

        it('has no aria-busy when not loading', () => {
            expect(mountTable().attributes('aria-busy')).toBeUndefined()
        })
    })
})
