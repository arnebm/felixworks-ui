import FwIcon from './FwIcon.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Foundations/FwIcon',
    component: FwIcon,
    tags: ['autodocs'],
    args: {
        name: 'calendar-blank',
        size: 'md',
        weight: 'regular',
    },
} satisfies Meta<typeof FwIcon>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Sizes: Story = {
    render: args => ({
        components: { FwIcon },
        setup: () => ({ args }),
        template: `
            <div style="display: flex; gap: 1rem; align-items: center;">
                <FwIcon v-bind="args" size="sm" />
                <FwIcon v-bind="args" size="md" />
                <FwIcon v-bind="args" :size="32" />
            </div>
        `,
    }),
}

export const Weights: Story = {
    render: args => ({
        components: { FwIcon },
        setup: () => ({ args }),
        template: `
            <div style="display: flex; gap: 1rem; align-items: center;">
                <FwIcon v-bind="args" name="caret-down" weight="regular" />
                <FwIcon v-bind="args" name="caret-down" weight="bold" />
                <FwIcon v-bind="args" name="caret-down" weight="fill" />
            </div>
        `,
    }),
}

export const WithLabel: Story = {
    args: { name: 'info', label: 'More information' },
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card.
export const Themes: Story = {
    parameters: { surface: false },
    render: args => ({
        components: { FwIcon, SurfaceGrid },
        setup: () => ({ args }),
        template: `
            <SurfaceGrid>
                <FwIcon v-bind="args" />
                <FwIcon v-bind="args" name="magnifying-glass" />
                <FwIcon v-bind="args" name="check" weight="bold" />
            </SurfaceGrid>
        `,
    }),
}
