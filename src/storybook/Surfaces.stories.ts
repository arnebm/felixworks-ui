import SurfaceGrid from './SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

/**
 * The surfaces every component has to work on: the wall of each theme (the page) and a card on it.
 * Each component's `Themes` story renders its states inside this same grid.
 */
const meta = {
    title: 'Foundations/Surfaces',
    component: SurfaceGrid,
    parameters: { surface: false },
} satisfies Meta<typeof SurfaceGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Surfaces: Story = {
    render: () => ({
        components: { SurfaceGrid },
        template: `
            <SurfaceGrid v-slot="{ surface }">
                <div style="display: grid; gap: var(--space-3); width: 100%;">
                    <span style="font: var(--type-heading-sm);">Heading</span>
                    <span style="font: var(--type-body-md);">Body text in color-text-default.</span>
                    <span style="font: var(--type-body-sm); color: var(--color-text-muted);">Muted text in color-text-muted.</span>
                    <span
                        :style="{
                            font: 'var(--type-body-md)',
                            padding: 'var(--space-2-5) var(--space-3)',
                            borderRadius: 'var(--radius-md)',
                            borderBottom: 'var(--border-width-1) solid var(--color-border-field)',
                            background: surface === 'card' ? 'var(--color-bg-field-on-card)' : 'var(--color-bg-field)',
                        }"
                    >{{ surface === 'card' ? 'color-bg-field-on-card' : 'color-bg-field' }}</span>
                    <hr style="margin: 0; border: 0; border-top: var(--border-width-1) solid var(--color-border-default); opacity: 1;">
                </div>
            </SurfaceGrid>
        `,
    }),
}
