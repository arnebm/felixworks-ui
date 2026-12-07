import { useArgs } from 'storybook/preview-api'
import FwCalendar from './FwCalendar.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

// A fixed today, so the stories look the same every day.
const today = new Date(2024, 8, 10)

const meta = {
    title: 'Forms/FwCalendar',
    component: FwCalendar,
    tags: ['autodocs'],
    args: {
        modelValue: new Date(2024, 8, 12),
        monthsLabel: 'Kies een maand',
        nextLabel: 'Volgende maand',
        prevLabel: 'Vorige maand',
        today,
    },
    argTypes: {
        mode: { control: 'inline-radio', options: ['day', 'week', 'month'] },
        selection: { control: 'inline-radio', options: ['single', 'multiple', 'range'] },
        onCommit: { action: 'commit' },
        onCancel: { action: 'cancel' },
    },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwCalendar },
            setup: () => ({ args, updateArgs }),
            template: '<FwCalendar v-bind="args" @update:model-value="modelValue => updateArgs({ modelValue })" />',
        }
    },
} satisfies Meta<typeof FwCalendar>

export default meta
type Story = StoryObj<typeof meta>

/** One day. The title opens the 12 months. */
export const Day: Story = {}

export const WeekNumbers: Story = {
    args: { showWeekNumbers: true },
}

/** Several days, on and off. */
export const Multiple: Story = {
    args: { selection: 'multiple', modelValue: [new Date(2024, 8, 3), new Date(2024, 8, 4), new Date(2024, 8, 18)] },
}

/** A start and an end; between the two clicks the band follows the pointer. */
export const Range: Story = {
    args: { selection: 'range', modelValue: { start: new Date(2024, 8, 9), end: new Date(2024, 8, 19) } },
}

/** A whole week: the v-model is its Monday. */
export const Week: Story = {
    args: { mode: 'week', modelValue: new Date(2024, 8, 9) },
}

/** A month: the v-model is the 1st. */
export const Month: Story = {
    args: { mode: 'month', modelValue: new Date(2024, 8, 1), nextLabel: 'Volgend jaar', prevLabel: 'Vorig jaar' },
}

/** Before `min`, after `max` and weekends (`isDateDisabled`) cannot be chosen. */
export const Disabled: Story = {
    args: {
        isDateDisabled: (date: Date) => date.getDay() === 0 || date.getDay() === 6,
        max: new Date(2024, 8, 27),
        min: new Date(2024, 8, 4),
    },
}

/** The title as text: without `monthsLabel` there is no month overview. */
export const PlainTitle: Story = {
    args: { monthsLabel: undefined },
}

export const Skeleton: Story = {
    args: { skeleton: true },
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    args: { selection: 'range', modelValue: { start: new Date(2024, 8, 9), end: new Date(2024, 8, 12) } },
    render: args => ({
        components: { FwCalendar, SurfaceGrid },
        setup: () => ({ args }),
        template: `
            <SurfaceGrid>
                <div style="display: flex; flex-wrap: wrap; gap: var(--space-4)">
                    <FwCalendar v-bind="args" />
                    <FwCalendar v-bind="args" mode="week" :model-value="new Date(2024, 8, 9)" />
                    <FwCalendar v-bind="args" skeleton />
                </div>
            </SurfaceGrid>
        `,
    }),
}
