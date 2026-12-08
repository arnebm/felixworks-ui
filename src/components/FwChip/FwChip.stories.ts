import FwChip from './FwChip.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Actions/FwChip',
    component: FwChip,
    tags: ['autodocs'],
    args: {
        label: 'Inschrijflijst',
        icon: 'clipboard-text',
        attention: false,
        skeleton: false,
    },
} satisfies Meta<typeof FwChip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

// The day of the event: the icon fills, an accent dot and the counter.
export const Attention: Story = {
    args: { attention: true, done: 5, total: 8, countLabel: '5 van 8 ingeschreven' },
}

export const WithoutIcon: Story = {
    args: { icon: undefined },
}

export const Link: Story = {
    args: { href: '#inschrijflijst', attention: true, done: 5, total: 8, countLabel: '5 van 8 ingeschreven' },
}

export const Skeleton: Story = {
    args: { skeleton: true },
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: args => ({
        components: { FwChip, SurfaceGrid },
        setup: () => ({ args }),
        template: `
            <SurfaceGrid>
                <div style="display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center;">
                    <FwChip v-bind="args" :attention="false" :skeleton="false" />
                    <FwChip v-bind="args" attention :done="5" :total="8" count-label="5 van 8 ingeschreven" :skeleton="false" />
                    <FwChip v-bind="args" skeleton />
                </div>
            </SurfaceGrid>
        `,
    }),
}
