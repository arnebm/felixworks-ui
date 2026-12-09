import FwBadge from './FwBadge.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Status & data/FwBadge',
    component: FwBadge,
    tags: ['autodocs'],
    args: {
        label: 'Voorgesteld',
        tone: 'neutral',
        size: 'md',
        skeleton: false,
    },
    argTypes: {
        tone: { control: 'select', options: ['neutral', 'info', 'progress', 'success', 'warning', 'danger', 'accent', 'plain'] },
        size: { control: 'inline-radio', options: ['md', 'sm'] },
    },
} satisfies Meta<typeof FwBadge>

export default meta
type Story = StoryObj<typeof meta>

// The Felix Connect applicant statuses, one tone each.
const statuses = [
    { tone: 'neutral', label: 'Voorgesteld' },
    { tone: 'info', label: 'Shortlist' },
    { tone: 'progress', label: 'Interview' },
    { tone: 'success', label: 'Aangenomen' },
    { tone: 'warning', label: 'Teruggetrokken' },
    { tone: 'danger', label: 'Afgewezen' },
    { tone: 'accent', label: 'Nieuw' },
] as const

const row = 'display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center;'

export const Default: Story = {}

export const Tones: Story = {
    render: args => ({
        components: { FwBadge },
        setup: () => ({ args, statuses, row }),
        template: `
            <div :style="row">
                <FwBadge v-for="s in statuses" :key="s.tone" v-bind="args" :tone="s.tone" :label="s.label" />
            </div>
        `,
    }),
}

export const Small: Story = {
    args: { size: 'sm', label: 'Ketenreeks' },
}

export const WithIcon: Story = {
    args: { tone: 'danger', icon: 'x-circle', label: 'Afgewezen' },
}

// "Nieuw" on the orange Felix Connect promo: `plain` takes the card fill.
export const OnColour: Story = {
    args: { tone: 'plain', label: 'Nieuw' },
    render: args => ({
        components: { FwBadge },
        setup: () => ({ args }),
        template: `
            <div style="display: flex; gap: var(--space-2); align-items: center; padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg); background: var(--color-bg-accent); color: var(--color-text-action-accent); font: var(--type-label-md);">
                Felix Connect
                <FwBadge v-bind="args" />
            </div>
        `,
    }),
}

export const Skeleton: Story = {
    args: { skeleton: true },
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: args => ({
        components: { FwBadge, SurfaceGrid },
        setup: () => ({ args, statuses, row }),
        template: `
            <SurfaceGrid>
                <div style="display: grid; gap: var(--space-3);">
                    <div :style="row">
                        <FwBadge v-for="s in statuses" :key="s.tone" v-bind="args" :tone="s.tone" :label="s.label" :skeleton="false" />
                    </div>
                    <div :style="row">
                        <FwBadge v-bind="args" size="sm" label="Ketenreeks" :skeleton="false" />
                        <FwBadge v-bind="args" size="sm" tone="progress" label="Uitgenodigd voor interview" :skeleton="false" />
                        <FwBadge v-bind="args" tone="danger" icon="x-circle" label="Afgewezen" :skeleton="false" />
                        <FwBadge v-bind="args" skeleton />
                    </div>
                </div>
            </SurfaceGrid>
        `,
    }),
}
