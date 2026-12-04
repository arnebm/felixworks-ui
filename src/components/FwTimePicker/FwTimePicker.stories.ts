import { defineComponent, ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwTimePicker from './FwTimePicker.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const labels = { openLabel: 'Kies een tijd', hoursLabel: 'Uur', minutesLabel: 'Min', placeholder: 'uu:mm' }

const meta = {
    title: 'Form fields/FwTimePicker',
    component: FwTimePicker,
    tags: ['autodocs'],
    argTypes: {
        size: { control: 'inline-radio', options: ['md', 'lg'] },
        surface: { control: 'inline-radio', options: ['page', 'card'] },
        step: { control: 'select', options: [1, 5, 10, 15, 20, 30] },
    },
    args: {
        ...labels,
        label: 'Begintijd',
        modelValue: null,
    },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwTimePicker },
            setup: () => ({ args, update: (value: string | null) => updateArgs({ modelValue: value }) }),
            template: '<div style="max-width: 12rem; min-height: 20rem"><FwTimePicker v-bind="args" @update:model-value="update" /></div>',
        }
    },
} satisfies Meta<typeof FwTimePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithValue: Story = {
    args: { modelValue: '09:30', helperText: 'Typ 930 of kies uit de lijst.' },
}

// Every 15 minutes in the panel; typing still takes any minute.
export const Steps: Story = {
    args: { modelValue: '12:34', step: 15 },
}

export const CardSurface: Story = {
    args: { modelValue: '17:00', surface: 'card' },
    globals: { surface: 'card' },
}

export const Large: Story = {
    args: { modelValue: '08:00', size: 'lg' },
}

export const WithError: Story = {
    name: 'Error',
    args: { label: 'Eindtijd', modelValue: '07:00', required: true, error: true, errorText: 'De eindtijd ligt voor de begintijd.' },
}

export const Disabled: Story = {
    args: { modelValue: '09:30', disabled: true },
}

// Narrow table cells: no clock button, a click in the field opens the panel and focus stays in the field.
export const WithoutButton: Story = {
    args: { label: '', ariaLabel: 'Begintijd', modelValue: '09:30', hideButton: true, surface: 'card' },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwTimePicker },
            setup: () => ({ args, update: (value: string | null) => updateArgs({ modelValue: value }) }),
            template: '<div style="width: 5.5rem; min-height: 20rem"><FwTimePicker v-bind="args" @update:model-value="update" /></div>',
        }
    },
}

// Loading: the label, the field and the helper line in their real sizes, next to the real field.
export const Skeleton: Story = {
    render: () => ({
        components: { FwTimePicker },
        setup: () => ({ labels }),
        template: `
            <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 12rem)); gap: 2rem; align-items: start">
                <FwTimePicker v-bind="labels" label="Begintijd" helper-text="Tijd van aankomst." model-value="09:30" />
                <FwTimePicker v-bind="labels" label="Begintijd" helper-text="Tijd van aankomst." skeleton />
                <FwTimePicker v-bind="labels" label="Eindtijd" size="lg" model-value="17:00" />
                <FwTimePicker v-bind="labels" label="Eindtijd" size="lg" skeleton />
            </div>
        `,
    }),
}

const LiveTimePicker = defineComponent({
    components: { FwTimePicker },
    inheritAttrs: false,
    props: { first: { type: String, default: null } },
    setup: props => ({ value: ref<string | null>(props.first), labels }),
    template: '<FwTimePicker v-bind="{ ...labels, ...$attrs }" v-model="value" />',
})

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwTimePicker, LiveTimePicker, SurfaceGrid },
        setup: () => ({ labels }),
        // Each field keeps its own value, so every one can be opened and changed.
        template: `
            <SurfaceGrid v-slot="{ surface }">
                <div style="display: flex; flex-direction: column; gap: 1rem; width: 100%; max-width: 12rem">
                    <LiveTimePicker label="Begintijd" :surface="surface" first="09:30" helper-text="Typ 930 of kies." />
                    <LiveTimePicker label="Pauze" :surface="surface" />
                    <LiveTimePicker label="Eindtijd" :surface="surface" first="07:00" required error error-text="Eind na begin." />
                    <LiveTimePicker label="Vertrek" :surface="surface" first="17:00" disabled />
                    <FwTimePicker v-bind="labels" label="Aankomst" :surface="surface" skeleton />
                </div>
            </SurfaceGrid>
        `,
    }),
}
