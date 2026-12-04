import { useArgs } from 'storybook/preview-api'
import FwToggle from './FwToggle.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Choice controls/FwToggle',
    component: FwToggle,
    tags: ['autodocs'],
    argTypes: {
        layout: { control: 'inline-radio', options: ['inline', 'between', 'stacked'] },
    },
    args: {
        modelValue: false,
        label: 'Reistijd meetellen',
        description: '',
        disabled: false,
        error: false,
        errorText: '',
        layout: 'inline',
        loading: false,
        loadingLabel: 'Bezig met opslaan',
    },
    // v-model: the Controls panel follows the switch.
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwToggle },
            setup: () => ({ args, update: (modelValue: boolean) => updateArgs({ modelValue }) }),
            template: '<FwToggle v-bind="args" @update:model-value="update" />',
        }
    },
} satisfies Meta<typeof FwToggle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const On: Story = {
    args: { modelValue: true },
}

export const WithDescription: Story = {
    args: { modelValue: true, description: 'Telt de reistijd mee in de gewerkte uren.' },
}

export const Between: Story = {
    args: { layout: 'between', label: 'Meldingen', description: 'Per e-mail bij nieuwe shifts.', modelValue: true },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwToggle },
            setup: () => ({ args, update: (modelValue: boolean) => updateArgs({ modelValue }) }),
            template: '<div style="max-width: 28rem;"><FwToggle v-bind="args" @update:model-value="update" /></div>',
        }
    },
}

export const Stacked: Story = {
    args: { layout: 'stacked', label: 'Zichtbaar voor uitzendbureaus', modelValue: true },
}

export const Loading: Story = {
    args: { modelValue: true, loading: true, label: 'Opslaan' },
}

export const Invalid: Story = {
    args: { label: 'Ik ga akkoord', error: true, errorText: 'Je moet akkoord gaan om door te gaan.' },
}

export const Disabled: Story = {
    args: { modelValue: true, disabled: true, label: 'Uitgeschakeld' },
}

export const WithoutLabel: Story = {
    args: { label: '', ariaLabel: 'Gefactureerd' },
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwToggle, SurfaceGrid },
        template: `
            <SurfaceGrid>
                <FwToggle label="Uit" />
                <FwToggle label="Aan" :model-value="true" />
                <FwToggle label="Bezig" :model-value="true" loading />
                <FwToggle label="Ik ga akkoord" error error-text="Je moet akkoord gaan." />
                <FwToggle label="Uitgeschakeld" :model-value="true" disabled />
            </SurfaceGrid>
        `,
    }),
}
