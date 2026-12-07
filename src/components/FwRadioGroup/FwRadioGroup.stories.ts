import { ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwRadio from '../FwRadio/FwRadio.vue'
import FwRadioGroup from './FwRadioGroup.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { FwRadioGroupOption } from './FwRadioGroup.types'
import type { FwRadioValue } from '../FwRadio/FwRadio.types'
import type { Meta, StoryObj } from '@storybook/vue3-vite'

const dateTypes: FwRadioGroupOption[] = [
    { value: 'date', label: 'Een vaste datum' },
    { value: 'weekday', label: 'Een dag van de week', description: 'Bijvoorbeeld elke vrijdag.' },
    { value: 'irregular', label: 'Onregelmatige datums' },
    { value: 'later', label: 'Later bepalen', disabled: true },
]

const motivation: FwRadioGroupOption[] = [
    { value: 'notRequired', label: 'Niet verplicht' },
    { value: 'required', label: 'Verplicht' },
]

const meta = {
    title: 'Choice controls/FwRadioGroup',
    component: FwRadioGroup,
    tags: ['autodocs'],
    argTypes: {
        orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
        variant: { control: 'inline-radio', options: ['default', 'card'] },
    },
    args: {
        modelValue: 'date',
        legend: 'Evenement op',
        options: dateTypes,
        helperText: 'Je kunt dit later nog wijzigen.',
        required: true,
        disabled: false,
        error: false,
        errorText: 'Kies wanneer het evenement plaatsvindt.',
        loading: false,
        loadingLabel: 'Opslaan',
        orientation: 'vertical',
        variant: 'default',
    },
    // v-model: the Controls panel follows the group.
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwRadioGroup },
            setup: () => ({ args, update: (modelValue: FwRadioValue | null) => updateArgs({ modelValue }) }),
            template: '<FwRadioGroup v-bind="args" @update:model-value="update" />',
        }
    },
} satisfies Meta<typeof FwRadioGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

// Nothing chosen yet: Tab lands on the first option.
export const Empty: Story = {
    args: { modelValue: null },
}

export const Horizontal: Story = {
    args: { legend: 'Motivatie', options: motivation, modelValue: 'notRequired', orientation: 'horizontal', helperText: '', required: false },
}

export const Optional: Story = {
    args: { legend: 'Motivatie', options: motivation, modelValue: null, orientation: 'horizontal', helperText: '', required: false, optionalLabel: '(optioneel)' },
}

export const Cards: Story = {
    args: { legend: 'Dienst', variant: 'card', orientation: 'horizontal', helperText: '', required: false },
    render: args => ({
        components: { FwRadio, FwRadioGroup },
        setup: () => ({ args, shift: ref('evening') }),
        template: `
            <div style="max-width: 36rem;">
                <FwRadioGroup v-bind="args" v-model="shift">
                    <FwRadio value="day" label="Dagdienst" description="08:00 – 16:00">
                        <template #aside>€ 18</template>
                    </FwRadio>
                    <FwRadio value="evening" label="Avonddienst" description="18:00 – 02:00">
                        <template #aside>€ 24</template>
                    </FwRadio>
                </FwRadioGroup>
            </div>
        `,
    }),
}

export const Invalid: Story = {
    args: { modelValue: null, helperText: '', error: true },
}

// Saving the choice: the options fade and a pick changes nothing until loading is off.
export const Loading: Story = {
    args: { loading: true },
}

export const Disabled: Story = {
    args: { disabled: true },
}

// The skeleton next to the real thing: the same height, so nothing jumps when the data arrives.
export const Skeleton: Story = {
    render: () => ({
        components: { FwRadioGroup },
        setup: () => ({ dateTypes, motivation }),
        template: `
            <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 18rem)); gap: 2rem; align-items: start">
                <FwRadioGroup legend="Evenement op" :options="dateTypes" model-value="date" />
                <FwRadioGroup skeleton legend="Evenement op" :options="dateTypes" />
                <FwRadioGroup legend="Motivatie" orientation="horizontal" :options="motivation" model-value="required" />
                <FwRadioGroup skeleton legend="Motivatie" orientation="horizontal" :options="motivation" />
            </div>
        `,
    }),
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwRadioGroup, SurfaceGrid },
        setup: () => ({ dateTypes, motivation }),
        template: `
            <SurfaceGrid>
                <div style="display: flex; flex-direction: column; gap: var(--space-6);">
                    <FwRadioGroup model-value="weekday" legend="Evenement op" required :options="dateTypes" />
                    <FwRadioGroup
                        :model-value="null"
                        legend="Motivatie"
                        required
                        error
                        error-text="Kies of een motivatie verplicht is."
                        orientation="horizontal"
                        :options="motivation"
                    />
                    <FwRadioGroup skeleton legend="Evenement op" :options="dateTypes" />
                </div>
            </SurfaceGrid>
        `,
    }),
}
