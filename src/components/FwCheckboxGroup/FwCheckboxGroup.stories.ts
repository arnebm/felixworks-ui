import { ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwCheckbox from '../FwCheckbox/FwCheckbox.vue'
import FwCheckboxGroup from './FwCheckboxGroup.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { FwCheckboxGroupOption } from './FwCheckboxGroup.types'
import type { Meta, StoryObj } from '@storybook/vue3-vite'

const functions: FwCheckboxGroupOption[] = [
    { value: 'bar', label: 'Barmedewerker', locked: true, description: 'Altijd nodig bij dit evenement.' },
    { value: 'host', label: 'Gastheer / gastvrouw' },
    { value: 'kitchen', label: 'Keukenhulp' },
    { value: 'security', label: 'Beveiliging', disabled: true },
    { value: 'cloak', label: 'Garderobe' },
]

const weekdays: FwCheckboxGroupOption[] = [
    { value: 'fri', label: 'Vr' },
    { value: 'sat', label: 'Za' },
    { value: 'sun', label: 'Zo' },
]

const meta = {
    title: 'Choice controls/FwCheckboxGroup',
    component: FwCheckboxGroup,
    tags: ['autodocs'],
    argTypes: {
        orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
        variant: { control: 'inline-radio', options: ['default', 'card'] },
    },
    args: {
        modelValue: ['bar', 'host'],
        legend: 'Functies',
        options: functions,
        selectAllLabel: 'Alles selecteren',
        helperText: 'Beweeg over "Alles selecteren" om te zien wat er verandert.',
        required: true,
        disabled: false,
        error: false,
        errorText: 'Kies minstens één functie.',
        loading: false,
        loadingLabel: 'Opties laden',
        orientation: 'vertical',
        variant: 'default',
    },
    // v-model: the Controls panel follows the group.
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwCheckboxGroup },
            setup: () => ({ args, update: (modelValue: Array<number | string>) => updateArgs({ modelValue }) }),
            template: '<FwCheckboxGroup v-bind="args" @update:model-value="update" />',
        }
    },
} satisfies Meta<typeof FwCheckboxGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Horizontal: Story = {
    args: { legend: 'Dagen', options: weekdays, modelValue: ['sat'], orientation: 'horizontal', selectAllLabel: '', helperText: '', required: false },
}

export const Cards: Story = {
    args: { legend: 'Extra\'s', variant: 'card', optionalLabel: '(optioneel)', required: false, selectAllLabel: '', helperText: '' },
    render: args => ({
        components: { FwCheckbox, FwCheckboxGroup },
        setup: () => ({ args, extras: ref(['meal']) }),
        template: `
            <div style="max-width: 28rem;">
                <FwCheckboxGroup v-bind="args" v-model="extras">
                    <FwCheckbox value="meal" label="Maaltijd" description="Warme maaltijd tijdens de dienst.">
                        <template #aside>€ 8</template>
                    </FwCheckbox>
                    <FwCheckbox value="parking" label="Parkeerkaart" description="Parkeren op P3.">
                        <template #aside>€ 5</template>
                    </FwCheckbox>
                </FwCheckboxGroup>
            </div>
        `,
    }),
}

export const Invalid: Story = {
    args: { modelValue: [], options: functions.slice(1, 4), selectAllLabel: '', helperText: '', error: true },
}

export const Loading: Story = {
    args: { loading: true },
}

export const Disabled: Story = {
    args: { disabled: true },
}

// The skeleton next to the real thing: the same height, so nothing jumps when the data arrives.
export const Skeleton: Story = {
    render: () => ({
        components: { FwCheckboxGroup },
        setup: () => ({ functions }),
        template: `
            <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 18rem)); gap: 2rem; align-items: start">
                <FwCheckboxGroup legend="Functies" :options="functions" :model-value="[]" />
                <FwCheckboxGroup skeleton legend="Functies" :options="functions" />
            </div>
        `,
    }),
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwCheckbox, FwCheckboxGroup, SurfaceGrid },
        setup: () => ({ functions, chosen: ref(['bar', 'host']), none: ref([]) }),
        template: `
            <SurfaceGrid>
                <div style="display: flex; flex-direction: column; gap: var(--space-6);">
                <FwCheckboxGroup v-model="chosen" legend="Functies" required select-all-label="Alles selecteren" :options="functions" />
                <FwCheckboxGroup
                    v-model="none"
                    legend="Functies"
                    required
                    error
                    error-text="Kies minstens één functie."
                    :options="functions.slice(1, 3)"
                />
                <FwCheckboxGroup skeleton legend="Functies" />
                </div>
            </SurfaceGrid>
        `,
    }),
}
