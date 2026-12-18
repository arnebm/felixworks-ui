import FwAvatar from '../FwAvatar/FwAvatar.vue'
import FwButton from '../FwButton/FwButton.vue'
import FwInput from '../FwInput/FwInput.vue'
import FwTable from './FwTable.vue'
import FwTooltip from '../FwTooltip/FwTooltip.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { FwTableColumn, FwTableRow } from './FwTable.types'
import type { Meta, StoryObj } from '@storybook/vue3-vite'

const columns: FwTableColumn[] = [
    { key: 'name', label: 'Medewerker' },
    { key: 'start', label: 'Begintijd' },
    { key: 'end', label: 'Eindtijd' },
    { key: 'pause', label: 'Pauze', width: '7rem' },
    { key: 'hours', label: 'Uren', align: 'end' },
    { key: 'amount', label: 'Bedrag', align: 'end' },
    { key: 'actions', label: 'Acties', align: 'end', hideLabel: true },
]

const rows: FwTableRow[] = [
    { id: 1, name: 'Anne de Vries', start: '18:00', end: '23:30', pause: '30', hours: '5,0', amount: '€ 77,50' },
    { id: 2, name: 'Sem Jansen', start: '17:00', end: '23:30', pause: '30', hours: '6,0', amount: '€ 93,00', rejection: 'Afgekeurd door 013 Tilburg: de eindtijd klopt niet, de bar sloot om 23:00.' },
    { id: 3, name: 'Lotte Bakker', start: '18:00', end: '00:00', pause: '30', hours: '5,5', amount: '€ 85,25' },
]

const totals = { name: 'Totaal', hours: '16,5', amount: '€ 255,75' }

// The cells of the Urenlijst: an avatar, time buttons, a pause field, an edit button and a details row.
const cells = `
    <template #header-amount="{ column }">
        {{ column.label }} <FwTooltip text="Uurloon × gewerkte uren, plus declaraties" icon="info" label="Uitleg bedrag" />
    </template>
    <template #cell-name="{ row }">
        <span class="story-person"><FwAvatar :name="row.name" size="sm" />{{ row.name }}</span>
    </template>
    <template #cell-start="{ value }"><FwButton variant="text" :label="value" /></template>
    <template #cell-end="{ value }"><FwButton variant="text" :label="value" /></template>
    <template #cell-pause="{ value, row }"><FwInput :model-value="value" :aria-label="'Pauze van ' + row.name + ' in minuten'" /></template>
    <template #cell-actions="{ row }"><FwButton variant="clear" icon-left="pencil-simple" :aria-label="'Bewerk ' + row.name" /></template>
    <template #details="{ row }"><p v-if="row.rejection" class="story-details">{{ row.rejection }}</p></template>`

const storyStyle = `<component is="style">
    .story-person{display:inline-flex;gap:var(--space-2);align-items:center;white-space:nowrap}
    .story-details{margin:0;padding:var(--space-2) var(--space-3);font:var(--type-body-sm);background:var(--color-bg-field-on-card);border-radius:var(--radius-md)}
    .story-card{padding:var(--space-8) var(--space-6);background:var(--color-bg-card);border-radius:var(--radius-lg)}
</component>`

const components = { FwAvatar, FwButton, FwInput, FwTable, FwTooltip }

const meta = {
    title: 'Status & data/FwTable',
    component: FwTable,
    tags: ['autodocs'],
    globals: { surface: 'card' },
    args: {
        caption: 'Uren van Koningsdag 2026',
        columns,
        compact: false,
        emptyDescription: 'Probeer een andere periode of andere filters.',
        emptyTitle: 'Geen urenregistraties gevonden',
        rowLines: true,
        rows,
        skeleton: false,
        skeletonRows: 3,
        stickyFirstColumn: false,
        totals,
    },
    render: args => ({
        components,
        setup: () => ({ args }),
        template: `${storyStyle}<FwTable v-bind="args">${cells}</FwTable>`,
    }),
} satisfies Meta<typeof FwTable>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const PlainText: Story = {
    render: args => ({
        components,
        setup: () => ({ args }),
        template: '<FwTable v-bind="args" />',
    }),
}

export const Compact: Story = {
    args: {
        caption: 'Reiskosten',
        columns: [
            { key: 'type', label: 'Type' },
            { key: 'rate', label: 'Tarief', align: 'end' },
            { key: 'max', label: 'Maximum', align: 'end' },
        ],
        compact: true,
        rows: [
            { id: 'km', type: 'Per kilometer', rate: '€ 0,23', max: '€ 25,00' },
            { id: 'ov', type: 'OV-vergoeding', rate: 'Volledig', max: '€ 40,00' },
        ],
        totals: undefined,
    },
    render: args => ({
        components,
        setup: () => ({ args }),
        template: '<FwTable v-bind="args" />',
    }),
}

// The Urenlijst: no lines under the header or between rows, the default padding, and a 2px line above the totals.
export const NoRowLinesWithTotals: Story = {
    args: { rowLines: false },
}

export const StickyFirstColumn: Story = {
    args: { stickyFirstColumn: true },
    render: args => ({
        components,
        setup: () => ({ args }),
        template: `${storyStyle}<div style="max-width: 480px"><FwTable v-bind="args">${cells}</FwTable></div>`,
    }),
}

export const Empty: Story = {
    args: { rows: [] },
}

export const Skeleton: Story = {
    args: { rows: undefined, skeleton: true },
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: args => ({
        components: { ...components, SurfaceGrid },
        setup: () => ({ args }),
        template: `
            ${storyStyle}
            <SurfaceGrid>
                <FwTable v-bind="args">${cells}</FwTable>
                <FwTable v-bind="args" :rows="[]" />
                <FwTable v-bind="args" skeleton :skeleton-rows="2" />
            </SurfaceGrid>
        `,
    }),
}
