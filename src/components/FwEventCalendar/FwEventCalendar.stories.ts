import { useArgs } from 'storybook/preview-api'
import FwEventCalendar from './FwEventCalendar.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

// A fixed month, so the stories look the same every day.
const today = new Date(2026, 9, 28)
const eventDates = [
    new Date(2026, 8, 28),
    new Date(2026, 8, 29),
    new Date(2026, 8, 30),
    new Date(2026, 9, 14, 9, 30),
    new Date(2026, 9, 22),
    new Date(2026, 9, 30, 18),
]

const meta = {
    title: 'Navigation/FwEventCalendar',
    component: FwEventCalendar,
    tags: ['autodocs'],
    args: {
        eventDates,
        eventLabel: 'evenementen',
        modelValue: new Date(2026, 9, 30),
        nextLabel: 'Volgende maand',
        prevLabel: 'Vorige maand',
        skeleton: false,
        today,
    },
    argTypes: {
        'onMonth-change': { action: 'month-change' },
    },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwEventCalendar },
            setup: () => ({ args, update: (value: Date) => updateArgs({ modelValue: value }) }),
            template: '<div style="width: 350px"><FwEventCalendar v-bind="args" @update:model-value="update" /></div>',
        }
    },
} satisfies Meta<typeof FwEventCalendar>

export default meta
type Story = StoryObj<typeof meta>

/** The Planbord: event days get a card-coloured cell and a dot; the selected day is the dark cell. */
export const Default: Story = {}

/** No events this month. */
export const Empty: Story = {
    args: { eventDates: [] },
}

/** Nothing selected yet: today is only marked for screen readers (`aria-current`). */
export const NoSelection: Story = {
    args: { modelValue: null },
}

export const Skeleton: Story = {
    args: { skeleton: true },
}

// Every theme side by side, each on the page (wall) and on a card. The calendar belongs on the wall:
// on a card the event cells don't show and only the dot remains.
export const Themes: Story = {
    parameters: { surface: false },
    render: args => ({
        components: { FwEventCalendar, SurfaceGrid },
        setup: () => ({ args }),
        template: `
            <SurfaceGrid>
                <div style="display: flex; gap: var(--space-6); flex-wrap: wrap">
                    <div style="width: 350px"><FwEventCalendar v-bind="args" /></div>
                    <div style="width: 350px"><FwEventCalendar v-bind="args" skeleton /></div>
                </div>
            </SurfaceGrid>
        `,
    }),
}
