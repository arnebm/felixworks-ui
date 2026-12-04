import FwDivider from './FwDivider.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Layout/FwDivider',
    component: FwDivider,
    tags: ['autodocs'],
    argTypes: {
        orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
        tone: { control: 'inline-radio', options: ['default', 'strong', 'subtle'] },
        spacing: { control: 'inline-radio', options: ['none', 'sm', 'md', 'lg'] },
        length: { control: 'number' },
    },
    args: {
        orientation: 'horizontal',
        tone: 'default',
        spacing: 'md',
        decorative: false,
    },
    render: args => ({
        components: { FwDivider },
        setup: () => ({ args }),
        template: `
            <div style="display: flex; flex-direction: column; max-width: 24rem">
                <span>Inschrijflijst: Bediening</span>
                <FwDivider v-bind="args" />
                <span>Inschrijflijst: Keuken</span>
            </div>
        `,
    }),
} satisfies Meta<typeof FwDivider>

export default meta
type Story = StoryObj<typeof meta>

export const Horizontal: Story = {}

export const Vertical: Story = {
    render: () => ({
        components: { FwDivider },
        template: `
            <div style="display: flex; align-items: center">
                <span>Planning</span>
                <FwDivider orientation="vertical" spacing="sm" />
                <span>Events</span>
                <FwDivider orientation="vertical" spacing="sm" :length="20" />
                <span>Urenlijsten</span>
            </div>
        `,
    }),
}

export const Tones: Story = {
    render: () => ({
        components: { FwDivider },
        template: `
            <div style="display: flex; flex-direction: column; gap: 0.5rem; max-width: 24rem">
                <span>default</span>
                <FwDivider />
                <span>strong</span>
                <FwDivider tone="strong" />
                <span>subtle</span>
                <FwDivider tone="subtle" />
            </div>
        `,
    }),
}

export const Spacing: Story = {
    render: () => ({
        components: { FwDivider },
        template: `
            <div style="max-width: 24rem">
                <span>none</span>
                <FwDivider />
                <span>sm</span>
                <FwDivider spacing="sm" />
                <span>md</span>
                <FwDivider spacing="md" />
                <span>lg</span>
                <FwDivider spacing="lg" />
                <span>decorative</span>
                <FwDivider spacing="md" decorative />
                <span>end</span>
            </div>
        `,
    }),
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwDivider, SurfaceGrid },
        template: `
            <SurfaceGrid>
                <div style="width: 16rem">
                    <span>default</span>
                    <FwDivider spacing="sm" />
                    <span>strong</span>
                    <FwDivider tone="strong" spacing="sm" />
                    <span>subtle</span>
                    <FwDivider tone="subtle" spacing="sm" />
                    <div style="display: flex; align-items: center">
                        <span>Planning</span>
                        <FwDivider orientation="vertical" spacing="sm" />
                        <span>Events</span>
                    </div>
                </div>
            </SurfaceGrid>
        `,
    }),
}
