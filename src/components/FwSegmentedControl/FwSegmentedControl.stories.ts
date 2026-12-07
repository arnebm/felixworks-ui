import { ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwSegmentedControl from './FwSegmentedControl.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import type { FwSegmentedControlOption, FwSegmentedControlValue } from './FwSegmentedControl.types'

const filters: FwSegmentedControlOption[] = [
    { value: 'all', label: 'Alle' },
    { value: 'open', label: 'Open' },
    { value: 'filled', label: 'Gevuld' },
]

const units: FwSegmentedControlOption[] = [
    { value: 'day', label: 'Dag' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Maand' },
]

const meta = {
    title: 'Choice controls/FwSegmentedControl',
    component: FwSegmentedControl,
    tags: ['autodocs'],
    args: {
        modelValue: 'all',
        options: filters,
        ariaLabel: 'Filter diensten',
        loadingLabel: 'Laden',
        size: 'md',
        surface: 'page',
        fullWidth: false,
        disabled: false,
        error: false,
        loading: false,
        required: false,
        skeleton: false,
    },
    argTypes: {
        size: { control: 'inline-radio', options: ['md', 'sm'] },
        surface: { control: 'inline-radio', options: ['page', 'card'] },
        modelValue: { control: false },
        options: { control: false },
    },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwSegmentedControl },
            setup: () => ({ args, update: (modelValue: FwSegmentedControlValue) => updateArgs({ modelValue }) }),
            template: '<div style="max-width: 24rem"><FwSegmentedControl v-bind="args" @update:model-value="update" /></div>',
        }
    },
} satisfies Meta<typeof FwSegmentedControl>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Units: Story = {
    args: { modelValue: 'week', options: units, ariaLabel: 'Periode' },
}

export const WithIcons: Story = {
    args: {
        modelValue: 'list',
        ariaLabel: 'Weergave',
        options: [
            { value: 'list', label: 'Lijst', icon: 'list' },
            { value: 'calendar', label: 'Kalender', icon: 'calendar-blank' },
        ],
    },
}

// Icon only: the label is the name and the tooltip.
export const IconOnly: Story = {
    args: {
        modelValue: 'list',
        ariaLabel: 'Weergave',
        options: [
            { value: 'list', label: 'Lijst', icon: 'list', iconOnly: true },
            { value: 'grid', label: 'Tegels', icon: 'squares-four', iconOnly: true },
            { value: 'calendar', label: 'Kalender', icon: 'calendar-blank', iconOnly: true },
        ],
    },
}

export const Small: Story = {
    args: { size: 'sm' },
}

// In a form: a label above, the segments over the full width, helper and error.
export const InAForm: Story = {
    args: {
        modelValue: null,
        options: units,
        ariaLabel: undefined,
        label: 'Periode',
        required: true,
        fullWidth: true,
        helperText: 'Hoe vaak het rooster terugkomt.',
    },
}

export const Error: Story = {
    args: { ...InAForm.args, error: true, errorText: 'Kies een periode.' },
}

export const OptionDisabled: Story = {
    args: { options: [filters[0], filters[1], { ...filters[2], disabled: true }] },
}

export const Disabled: Story = {
    args: { disabled: true },
}

export const Loading: Story = {
    args: { loading: true, modelValue: 'open' },
}

export const Skeleton: Story = {
    args: { skeleton: true },
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: args => ({
        components: { FwSegmentedControl, SurfaceGrid },
        setup: () => ({ args, filter: ref<FwSegmentedControlValue>('all'), unit: ref<FwSegmentedControlValue>('week'), units }),
        template: `
            <SurfaceGrid>
                <template #default="{ surface }">
                    <div style="display: flex; flex-direction: column; gap: var(--space-3); width: 100%">
                        <FwSegmentedControl v-bind="args" v-model="filter" :surface="surface" />
                        <FwSegmentedControl v-bind="args" v-model="unit" :options="units" :surface="surface" size="sm" />
                        <FwSegmentedControl v-bind="args" :model-value="null" :options="units" :surface="surface" label="Periode" full-width error error-text="Kies een periode." />
                        <FwSegmentedControl v-bind="args" :surface="surface" disabled />
                        <FwSegmentedControl v-bind="args" :surface="surface" skeleton />
                    </div>
                </template>
            </SurfaceGrid>
        `,
    }),
}
