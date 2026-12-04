import FwStatsBar from './FwStatsBar.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { FwStatsBarStat } from './FwStatsBar.types'
import type { Meta, StoryObj } from '@storybook/vue3-vite'

const stats: FwStatsBarStat[] = [
    { icon: 'clock', value: '128:30', label: 'Totaal uren' },
    { icon: 'users', value: 7, label: 'Aantal medewerkers' },
]

const many: FwStatsBarStat[] = [
    ...stats,
    { icon: 'calendar-check', value: 12, label: 'Diensten' },
    { icon: 'coffee', value: '4:15', label: 'Pauze' },
    { icon: 'moon', value: '18:00', label: 'Nachturen' },
    { icon: 'currency-eur', value: '€ 3.412,80', label: 'Kosten' },
]

const meta = {
    title: 'Status & data/FwStatsBar',
    component: FwStatsBar,
    tags: ['autodocs'],
    args: {
        stats,
        title: '',
        skeleton: false,
    },
} satisfies Meta<typeof FwStatsBar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithTitle: Story = {
    args: { title: 'Week totalen: € 76,50' },
}

export const ManyStats: Story = {
    args: { title: 'Week totalen: € 3.412,80', stats: many },
    render: args => ({
        components: { FwStatsBar },
        setup: () => ({ args }),
        template: '<div style="max-width: 22rem;"><FwStatsBar v-bind="args" /></div>',
    }),
}

export const Skeleton: Story = {
    args: { title: 'Week totalen: € 76,50', skeleton: true },
}

export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwStatsBar, SurfaceGrid },
        setup: () => ({ stats }),
        template: `
            <SurfaceGrid>
                <div style="display: grid; gap: var(--space-4);">
                    <FwStatsBar :stats="stats" />
                    <FwStatsBar title="Week totalen: € 76,50" :stats="stats" />
                    <FwStatsBar title="Week totalen: € 76,50" :stats="stats" skeleton />
                </div>
            </SurfaceGrid>
        `,
    }),
}
