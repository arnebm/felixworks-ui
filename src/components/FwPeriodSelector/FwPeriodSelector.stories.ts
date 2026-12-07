import { ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwPeriodSelector from './FwPeriodSelector.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import type { FwPeriodPreset, FwPeriodSelectorValue } from './FwPeriodSelector.types'

const today = new Date(2026, 10, 24)

const past: FwPeriodPreset[] = [
    { label: 'Deze week', value: 'this-week' },
    { label: 'Vorige week', value: 'last-week' },
    { label: 'Deze maand', value: 'this-month' },
    { label: 'Vorige maand', value: 'last-month' },
    { label: 'Laatste 3 maanden', value: 'last-3-months' },
    { label: 'Dit jaar', value: 'this-year' },
    { label: 'Vorig jaar', value: 'last-year' },
]

const future: FwPeriodPreset[] = [
    { label: '1 maand', value: 'next-1-month' },
    { label: '3 maanden', value: 'next-3-months' },
    { label: '6 maanden', value: 'next-6-months' },
    { label: '9 maanden', value: 'next-9-months' },
    { label: '1 jaar', value: 'next-1-year' },
]

const meta = {
    title: 'Forms/FwPeriodSelector',
    component: FwPeriodSelector,
    tags: ['autodocs'],
    args: {
        modelValue: { start: new Date(2026, 10, 23), end: new Date(2026, 10, 29) },
        label: 'Periode',
        placeholder: 'Kies een periode',
        presets: past,
        presetsLabel: 'Snelkeuze',
        prevLabel: 'Vorige maand',
        nextLabel: 'Volgende maand',
        monthsLabel: 'Kies een maand',
        clearLabel: 'Selectie wissen',
        loadingLabel: 'Laden',
        locale: 'nl-NL',
        today,
        size: 'md',
        surface: 'page',
        align: 'start',
        clearable: false,
        disabled: false,
        error: false,
        loading: false,
        required: false,
        showPresetName: true,
        skeleton: false,
    },
    argTypes: {
        size: { control: 'inline-radio', options: ['md', 'lg'] },
        surface: { control: 'inline-radio', options: ['page', 'card'] },
        align: { control: 'inline-radio', options: ['start', 'end'] },
        modelValue: { control: false },
        presets: { control: false },
    },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwPeriodSelector },
            setup: () => ({ args, update: (modelValue: FwPeriodSelectorValue) => updateArgs({ modelValue }) }),
            template: '<div style="max-width: 22rem; min-height: 26rem"><FwPeriodSelector v-bind="args" @update:model-value="update" /></div>',
        }
    },
} satisfies Meta<typeof FwPeriodSelector>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = {
    args: { modelValue: null },
}

export const Open: Story = {
    args: { open: true },
}

// A period of your own: the field shows the dates only.
export const Custom: Story = {
    args: { modelValue: { start: new Date(2026, 9, 28), end: new Date(2026, 10, 3) } },
}

export const DatesOnly: Story = {
    args: { showPresetName: false },
}

// A vacancy: how long from the start.
export const Future: Story = {
    args: {
        label: 'Looptijd',
        presets: future,
        presetsLabel: 'Duur',
        modelValue: { start: new Date(2026, 11, 1), end: new Date(2027, 1, 28) },
        open: true,
    },
}

// Without presets the panel is the calendar alone.
export const CalendarOnly: Story = {
    args: { presets: [], open: true },
}

// From 1 November to today: Deze week and Deze maand are cut to today, the months before are disabled.
export const Limited: Story = {
    args: { modelValue: { start: new Date(2026, 10, 23), end: today }, min: new Date(2026, 10, 1), max: today, helperText: 'Vanaf 1 november tot vandaag.', open: true },
}

export const Clearable: Story = {
    args: { clearable: true, helperText: 'De periode van het overzicht.' },
}

export const Error: Story = {
    args: { modelValue: null, required: true, error: true, errorText: 'Kies een periode.' },
}

export const Disabled: Story = {
    args: { disabled: true },
}

export const Loading: Story = {
    args: { loading: true },
}

export const Large: Story = {
    args: { size: 'lg' },
}

export const AlignEnd: Story = {
    args: { align: 'end', open: true },
    render: args => ({
        components: { FwPeriodSelector },
        setup: () => ({ args }),
        template: '<div style="display: flex; justify-content: flex-end; min-height: 26rem"><div style="width: 18rem"><FwPeriodSelector v-bind="args" /></div></div>',
    }),
}

export const Skeleton: Story = {
    args: { skeleton: true, helperText: 'De periode van het overzicht.' },
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: args => ({
        components: { FwPeriodSelector, SurfaceGrid },
        setup: () => ({ args, period: ref<FwPeriodSelectorValue>({ start: new Date(2026, 10, 23), end: new Date(2026, 10, 29) }) }),
        template: `
            <SurfaceGrid>
                <template #default="{ surface }">
                    <div style="display: flex; flex-direction: column; gap: var(--space-3); width: 100%">
                        <FwPeriodSelector v-bind="args" v-model="period" :surface="surface" clearable />
                        <FwPeriodSelector v-bind="args" :model-value="{ start: new Date(2026, 9, 28), end: new Date(2026, 10, 3) }" :surface="surface" />
                        <FwPeriodSelector v-bind="args" :model-value="null" :surface="surface" error error-text="Kies een periode." />
                        <FwPeriodSelector v-bind="args" :surface="surface" disabled />
                        <FwPeriodSelector v-bind="args" :surface="surface" skeleton />
                    </div>
                </template>
            </SurfaceGrid>
        `,
    }),
}
