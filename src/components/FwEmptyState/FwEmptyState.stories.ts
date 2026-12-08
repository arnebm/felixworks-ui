import FwEmptyState from './FwEmptyState.vue'
import FwButton from '../FwButton/FwButton.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Feedback/FwEmptyState',
    component: FwEmptyState,
    tags: ['autodocs'],
    argTypes: {
        surface: { control: 'inline-radio', options: ['card', 'none'] },
        headingLevel: { control: 'select', options: [undefined, 2, 3, 4, 5, 6] },
        icon: { control: 'text' },
    },
    args: {
        title: 'Nog geen aanwezige medewerkers',
        description: 'Alleen medewerkers die op de inschrijflijst als aanwezig zijn gemarkeerd komen op de uitschrijflijst.',
        surface: 'card',
    },
    render: args => ({
        components: { FwEmptyState },
        setup: () => ({ args }),
        template: '<FwEmptyState v-bind="args" />',
    }),
} satisfies Meta<typeof FwEmptyState>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithIconAndAction: Story = {
    args: {
        icon: 'magnifying-glass',
        title: 'Geen uren gevonden',
        description: 'Probeer andere filters of kies een andere datum.',
    },
    render: args => ({
        components: { FwButton, FwEmptyState },
        setup: () => ({ args }),
        template: `
            <FwEmptyState v-bind="args">
                <template #actions>
                    <FwButton variant="secondary" label="Filters wissen" />
                </template>
            </FwEmptyState>
        `,
    }),
}

// Inside a card that already has its own surface: no box of its own.
export const SurfaceNone: Story = {
    args: {
        surface: 'none',
        title: 'Geen uren gevonden',
        description: 'Probeer andere filters of kies een andere datum.',
    },
    render: args => ({
        components: { FwEmptyState },
        setup: () => ({ args }),
        template: `
            <div style="padding: var(--space-6); background: var(--color-bg-card); border-radius: var(--radius-md)">
                <p style="margin: 0; font: var(--type-heading-sm); color: var(--color-text-default)">Urenlijsten</p>
                <FwEmptyState v-bind="args" />
            </div>
        `,
    }),
}

// The title as a heading, when the empty state stands in for a section.
export const HeadingLevel: Story = {
    args: {
        headingLevel: 3,
        title: 'Nog geen evenementen',
        description: 'Evenementen die je aanmaakt verschijnen hier.',
    },
}

// The description slot, for text with a link in it.
export const DescriptionSlot: Story = {
    args: {
        title: 'Nog geen aanwezige medewerkers',
        description: undefined,
    },
    render: args => ({
        components: { FwEmptyState },
        setup: () => ({ args }),
        template: `
            <FwEmptyState v-bind="args">
                <template #description>
                    Markeer medewerkers als aanwezig op de <a href="#">inschrijflijst</a>, dan komen ze hier.
                </template>
            </FwEmptyState>
        `,
    }),
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: args => ({
        components: { FwButton, FwEmptyState, SurfaceGrid },
        setup: () => ({ args }),
        template: `
            <SurfaceGrid v-slot="{ surface }">
                <div style="display: flex; flex-direction: column; gap: var(--space-4); width: 28rem">
                    <FwEmptyState
                        :surface="surface === 'card' ? 'none' : 'card'"
                        :title="args.title"
                        :description="args.description"
                    />
                    <FwEmptyState
                        :surface="surface === 'card' ? 'none' : 'card'"
                        icon="magnifying-glass"
                        title="Geen uren gevonden"
                        description="Probeer andere filters of kies een andere datum."
                    >
                        <template #actions>
                            <FwButton variant="secondary" label="Filters wissen" />
                        </template>
                    </FwEmptyState>
                </div>
            </SurfaceGrid>
        `,
    }),
}
