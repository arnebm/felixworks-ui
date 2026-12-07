import FwAddButton from './FwAddButton.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Actions/FwAddButton',
    component: FwAddButton,
    tags: ['autodocs'],
    args: {
        label: 'Nieuwe locatie',
        icon: 'plus',
        disabled: false,
        loading: false,
        loadingLabel: 'Bezig met toevoegen',
        skeleton: false,
    },
    argTypes: {
        onClick: { action: 'click' },
    },
} satisfies Meta<typeof FwAddButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Disabled: Story = {
    args: { disabled: true },
}

export const Loading: Story = {
    args: { loading: true },
}

// A long label wraps next to the icon, which stays on the first line.
export const LongLabel: Story = {
    args: { label: 'Werkadres manager toevoegen aan deze locatie' },
    render: args => ({
        components: { FwAddButton },
        setup: () => ({ args }),
        template: '<div style="max-width: 14rem;"><FwAddButton v-bind="args" /></div>',
    }),
}

// At the end of the list it adds to: one per list.
export const InAList: Story = {
    render: () => ({
        components: { FwAddButton },
        template: `
            <div style="display: flex; flex-direction: column; gap: var(--space-3); max-width: 28rem;">
                <div style="padding: var(--space-3) var(--space-4); border-radius: var(--radius-md); background: var(--color-bg-card);">Amsterdam, Herengracht 12</div>
                <div style="padding: var(--space-3) var(--space-4); border-radius: var(--radius-md); background: var(--color-bg-card);">Utrecht, Oudegracht 80</div>
                <FwAddButton label="Nieuwe locatie" />
            </div>
        `,
    }),
}

// The skeleton above the real thing: the same size, so nothing jumps when the data arrives.
export const Skeleton: Story = {
    render: () => ({
        components: { FwAddButton },
        template: `
            <div style="display: flex; flex-direction: column; gap: var(--space-3); max-width: 28rem;">
                <FwAddButton label="Nieuwe locatie" />
                <FwAddButton skeleton label="Nieuwe locatie" />
            </div>
        `,
    }),
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwAddButton, SurfaceGrid },
        template: `
            <SurfaceGrid>
                <div style="display: flex; flex-direction: column; gap: var(--space-3); width: 20rem;">
                    <FwAddButton label="Nieuwe locatie" />
                    <FwAddButton label="Nieuwe locatie" disabled />
                    <FwAddButton label="Nieuwe locatie" loading loading-label="Bezig met toevoegen" />
                    <FwAddButton skeleton label="Nieuwe locatie" />
                </div>
            </SurfaceGrid>
        `,
    }),
}
