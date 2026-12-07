import { useArgs } from 'storybook/preview-api'
import FwPeriodNavigator from './FwPeriodNavigator.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import type { FwPeriodUnit } from './FwPeriodNavigator.types'

// A fixed today, so the stories look the same every day.
const today = new Date(2024, 8, 10)
const prev: Record<FwPeriodUnit, string> = { day: 'Vorige dag', week: 'Vorige week', month: 'Vorige maand' }
const next: Record<FwPeriodUnit, string> = { day: 'Volgende dag', week: 'Volgende week', month: 'Volgende maand' }

const meta = {
    title: 'Navigation/FwPeriodNavigator',
    component: FwPeriodNavigator,
    tags: ['autodocs'],
    args: {
        calendarNextLabel: 'Volgende maand',
        calendarPrevLabel: 'Vorige maand',
        modelValue: new Date(2024, 8, 9),
        monthsLabel: 'Kies een maand',
        nextLabel: 'Volgende week',
        openLabel: 'Kies een periode',
        prevLabel: 'Vorige week',
        today,
        todayLabels: { day: 'Vandaag', week: 'Deze week', month: 'Deze maand' },
        unit: 'week',
        units: [{ value: 'day', label: 'Dag' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Maand' }],
        unitsLabel: 'Periode',
    },
    argTypes: {
        onChange: { action: 'change' },
    },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwPeriodNavigator },
            setup: () => ({ args, next, prev, updateArgs }),
            template: `
                <div style="min-height: 26rem">
                    <FwPeriodNavigator
                        v-bind="args"
                        :prev-label="prev[args.unit ?? 'week']"
                        :next-label="next[args.unit ?? 'week']"
                        @update:model-value="modelValue => updateArgs({ modelValue })"
                        @update:unit="unit => updateArgs({ unit })"
                    />
                </div>
            `,
        }
    },
} satisfies Meta<typeof FwPeriodNavigator>

export default meta
type Story = StoryObj<typeof meta>

/** The switch, the arrows, the period that opens the calendar, and the today button that follows the unit. */
export const Default: Story = {}

export const Day: Story = {
    args: { unit: 'day', modelValue: new Date(2024, 8, 10) },
}

export const Month: Story = {
    args: { unit: 'month', modelValue: new Date(2024, 8, 1), calendarNextLabel: 'Volgend jaar', calendarPrevLabel: 'Vorig jaar' },
}

/** Only the arrows and the period, as on the Urenlijsten page. */
export const Plain: Story = {
    args: { openLabel: undefined, todayLabels: undefined, units: undefined },
}

/** Your own text for the period. */
export const OwnLabel: Story = {
    args: { label: 'Seizoen 2024 · ronde 3', openLabel: undefined, units: undefined, todayLabels: undefined },
}

/** The arrows keep working while the period loads. */
export const Loading: Story = {
    args: { loading: true, loadingLabel: 'Laden' },
}

/** `min` and `max`: the arrows stop at the edge of the data. */
export const Limits: Story = {
    args: { min: new Date(2024, 8, 2), max: new Date(2024, 8, 22) },
}

export const Disabled: Story = {
    args: { disabled: true },
}

export const Skeleton: Story = {
    args: { skeleton: true },
}

// Every theme in src/tokens, each on the page (wall) and on a card, one under the other: the navigator is wider than a theme column. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: args => ({
        components: { FwPeriodNavigator, SurfaceGrid },
        setup: () => ({ args }),
        template: `
            <SurfaceGrid v-slot="{ surface }" style="grid-template-columns: 1fr">
                <div style="display: flex; flex-direction: column; gap: var(--space-3)">
                    <FwPeriodNavigator v-bind="args" :surface="surface" />
                    <FwPeriodNavigator v-bind="args" :surface="surface" loading loading-label="Laden" :units="undefined" />
                    <FwPeriodNavigator v-bind="args" :surface="surface" skeleton />
                </div>
            </SurfaceGrid>
        `,
    }),
}
