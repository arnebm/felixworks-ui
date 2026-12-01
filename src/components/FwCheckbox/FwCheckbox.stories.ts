import { useArgs } from 'storybook/preview-api'
import FwCheckbox from './FwCheckbox.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Forms/FwCheckbox',
    component: FwCheckbox,
    tags: ['autodocs'],
    args: {
        label: 'Reistijd meetellen',
        modelValue: false,
    },
    render: args => ({
        components: { FwCheckbox },
        setup: () => {
            const [, updateArgs] = useArgs()
            return { args, update: (value: boolean) => updateArgs({ modelValue: value }) }
        },
        template: '<FwCheckbox v-bind="args" @update:model-value="update" />',
    }),
} satisfies Meta<typeof FwCheckbox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Checked: Story = {
    args: { modelValue: true },
}

export const Indeterminate: Story = {
    args: { indeterminate: true, label: 'Alles selecteren' },
}

export const WithDescription: Story = {
    args: { description: 'Telt de reistijd mee in de gewerkte uren.' },
}

export const Disabled: Story = {
    args: { disabled: true },
}

export const DisabledChecked: Story = {
    args: { disabled: true, modelValue: true },
}

export const Locked: Story = {
    args: { locked: true, label: 'Bar', description: 'Verplichte functie voor deze werkplek.' },
}

export const Error: Story = {
    args: { error: true, label: 'Ik ga akkoord met de voorwaarden' },
}

export const ErrorChecked: Story = {
    args: { error: true, modelValue: true, label: 'Ik ga akkoord met de voorwaarden' },
}

export const Loading: Story = {
    args: { loading: true, loadingLabel: 'Bezig met opslaan' },
}

export const Preview: Story = {
    args: { preview: true },
}

export const Card: Story = {
    args: { variant: 'card', label: 'Nachtdienst', description: '18:00 – 02:00' },
    render: args => ({
        components: { FwCheckbox },
        setup: () => {
            const [, updateArgs] = useArgs()
            return { args, update: (value: boolean) => updateArgs({ modelValue: value }) }
        },
        template: `
            <div style="max-width: 360px;">
                <FwCheckbox v-bind="args" @update:model-value="update">
                    <template #aside>€ 24</template>
                </FwCheckbox>
            </div>
        `,
    }),
}

export const ArrayModel: Story = {
    render: () => ({
        components: { FwCheckbox },
        data: () => ({ days: ['sat'] }),
        template: `
            <div style="display: grid; gap: 0;">
                <FwCheckbox v-model="days" value="sat" label="Zaterdag" />
                <FwCheckbox v-model="days" value="sun" label="Zondag" />
                <p style="margin: 0; font-size: 14px;">v-model: {{ days }}</p>
            </div>
        `,
    }),
}

export const NoVisibleLabel: Story = {
    args: { label: undefined, ariaLabel: 'Selecteer rij' },
}

export const Themes: Story = {
    render: args => ({
        components: { FwCheckbox },
        setup: () => ({ args, themes: ['beige', 'blue'] }),
        template: `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div
                    v-for="theme in themes"
                    :key="theme"
                    :data-theme="theme"
                    style="display: grid; padding: 1.5rem; background: var(--surface-page);"
                >
                    <FwCheckbox v-bind="args" :model-value="false" />
                    <FwCheckbox v-bind="args" :model-value="true" />
                    <FwCheckbox v-bind="args" indeterminate />
                    <FwCheckbox v-bind="args" locked />
                    <FwCheckbox v-bind="args" error />
                    <FwCheckbox v-bind="args" error :model-value="true" />
                    <FwCheckbox v-bind="args" disabled />
                    <FwCheckbox v-bind="args" variant="card" description="18:00 – 02:00" :model-value="true" />
                </div>
            </div>
        `,
    }),
}
