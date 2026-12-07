import { ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwDatePicker from './FwDatePicker.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import type { FwDatePickerValue } from './FwDatePicker.types'

const today = new Date(2026, 10, 24)

const meta = {
    title: 'Forms/FwDatePicker',
    component: FwDatePicker,
    tags: ['autodocs'],
    args: {
        modelValue: new Date(2026, 10, 24),
        label: 'Datum',
        placeholder: 'Kies een datum',
        prevLabel: 'Vorige maand',
        nextLabel: 'Volgende maand',
        monthsLabel: 'Kies een maand',
        doneLabel: 'Klaar',
        countLabel: '{count} dagen gekozen',
        clearLabel: 'Datum wissen',
        loadingLabel: 'Laden',
        locale: 'nl-NL',
        today,
        mode: 'day',
        selection: 'single',
        size: 'md',
        surface: 'page',
        align: 'start',
        clearable: false,
        disabled: false,
        error: false,
        loading: false,
        required: false,
        skeleton: false,
    },
    argTypes: {
        mode: { control: 'inline-radio', options: ['day', 'week', 'month'] },
        selection: { control: 'inline-radio', options: ['single', 'multiple'] },
        size: { control: 'inline-radio', options: ['md', 'lg'] },
        surface: { control: 'inline-radio', options: ['page', 'card'] },
        align: { control: 'inline-radio', options: ['start', 'end'] },
        modelValue: { control: false },
    },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwDatePicker },
            setup: () => ({ args, update: (modelValue: FwDatePickerValue) => updateArgs({ modelValue }) }),
            template: '<div style="max-width: 22rem; min-height: 26rem"><FwDatePicker v-bind="args" @update:model-value="update" /></div>',
        }
    },
} satisfies Meta<typeof FwDatePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = {
    args: { modelValue: null },
}

export const Open: Story = {
    args: { open: true },
}

export const Week: Story = {
    args: { mode: 'week', label: 'Week', modelValue: new Date(2026, 10, 23) },
}

export const Month: Story = {
    args: { mode: 'month', label: 'Maand', prevLabel: 'Vorig jaar', nextLabel: 'Volgend jaar', modelValue: new Date(2026, 10, 1) },
}

// Several days: the panel stays open until Klaar; past six days the field shows the count.
export const Multiple: Story = {
    args: {
        selection: 'multiple',
        label: 'Dagen',
        placeholder: 'Kies dagen',
        modelValue: [new Date(2026, 10, 2), new Date(2026, 10, 6), new Date(2026, 10, 17), new Date(2026, 10, 30), new Date(2026, 11, 2)],
    },
}

export const MultipleCounted: Story = {
    args: {
        selection: 'multiple',
        label: 'Dagen',
        modelValue: [2, 3, 4, 5, 6, 9, 10, 11].map(day => new Date(2026, 10, day)),
    },
}

export const Clearable: Story = {
    args: { clearable: true, helperText: 'De dag van de dienst.' },
}

export const Blocked: Story = {
    args: {
        label: 'Werkdag',
        helperText: 'Vanaf vandaag, alleen werkdagen.',
        min: today,
        isDateDisabled: (date: Date) => date.getDay() === 0 || date.getDay() === 6,
        open: true,
    },
}

export const Error: Story = {
    args: { modelValue: null, required: true, error: true, errorText: 'Kies een datum.' },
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
        components: { FwDatePicker },
        setup: () => ({ args }),
        template: '<div style="display: flex; justify-content: flex-end; min-height: 26rem"><div style="width: 16rem"><FwDatePicker v-bind="args" /></div></div>',
    }),
}

export const Skeleton: Story = {
    args: { skeleton: true, helperText: 'De dag van de dienst.' },
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: args => ({
        components: { FwDatePicker, SurfaceGrid },
        setup: () => ({ args, date: ref<FwDatePickerValue>(new Date(2026, 10, 24)), days: ref<FwDatePickerValue>([new Date(2026, 10, 2), new Date(2026, 10, 6)]) }),
        template: `
            <SurfaceGrid>
                <template #default="{ surface }">
                    <div style="display: flex; flex-direction: column; gap: var(--space-3); width: 100%">
                        <FwDatePicker v-bind="args" v-model="date" :surface="surface" clearable />
                        <FwDatePicker v-bind="args" v-model="days" :surface="surface" selection="multiple" label="Dagen" />
                        <FwDatePicker v-bind="args" :model-value="null" :surface="surface" error error-text="Kies een datum." />
                        <FwDatePicker v-bind="args" :surface="surface" disabled />
                        <FwDatePicker v-bind="args" :surface="surface" skeleton />
                    </div>
                </template>
            </SurfaceGrid>
        `,
    }),
}
