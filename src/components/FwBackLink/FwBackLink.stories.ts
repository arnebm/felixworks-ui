import FwBackLink from './FwBackLink.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Navigation/FwBackLink',
    component: FwBackLink,
    tags: ['autodocs'],
    args: {
        label: 'Terug naar planning',
        href: '#',
    },
} satisfies Meta<typeof FwBackLink>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Button: Story = {
    args: { label: 'Terug naar inloggen', href: undefined },
}

// The arrow starts on the content edge (the dashed line), lined up with the heading and the card below it.
export const Alignment: Story = {
    render: args => ({
        components: { FwBackLink },
        setup: () => ({ args }),
        template: `
            <div style="border-left: 1px dashed var(--color-border-default-strong); max-width: 32rem">
                <FwBackLink v-bind="args" />
                <h1 style="margin: var(--space-2) 0 var(--space-4); font: var(--type-heading-lg)">Zomerfestival</h1>
                <div style="padding: var(--space-6); background: var(--color-bg-card); border-radius: var(--radius-lg)">Kaart</div>
            </div>
        `,
    }),
}

// The skeleton next to the real thing: the same height, so nothing jumps when the data arrives.
export const Skeleton: Story = {
    render: () => ({
        components: { FwBackLink },
        template: `
            <div style="display: flex; flex-direction: column; align-items: flex-start; border-left: 1px dashed var(--color-border-default-strong)">
                <FwBackLink label="Terug naar planning" href="#" />
                <FwBackLink skeleton label="Terug naar planning" />
            </div>
        `,
    }),
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: args => ({
        components: { FwBackLink, SurfaceGrid },
        setup: () => ({ args }),
        template: `
            <SurfaceGrid>
                <div style="display: flex; flex-direction: column; align-items: flex-start">
                    <FwBackLink v-bind="args" />
                    <FwBackLink label="Terug naar inloggen" />
                    <FwBackLink skeleton label="Terug naar planning" />
                </div>
            </SurfaceGrid>
        `,
    }),
}
