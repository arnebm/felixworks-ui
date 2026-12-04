import { useArgs } from 'storybook/preview-api'
import FwInput from './FwInput.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import type { FwInputValue } from './FwInput.types'

const meta = {
    title: 'Form fields/FwInput',
    component: FwInput,
    tags: ['autodocs'],
    argTypes: {
        size: { control: 'inline-radio', options: ['md', 'lg'] },
        surface: { control: 'inline-radio', options: ['page', 'card'] },
        type: { control: 'select', options: ['text', 'email', 'tel', 'search', 'password', 'number', 'decimal'] },
        variant: { control: 'inline-radio', options: ['underline', 'round'] },
    },
    args: {
        label: 'Achternaam',
        modelValue: '',
        placeholder: 'Bijv. Jansen',
    },
    render: args => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwInput },
            setup: () => ({ args, update: (value: FwInputValue) => updateArgs({ modelValue: value }) }),
            template: '<div style="max-width: 20rem"><FwInput v-bind="args" @update:model-value="update" /></div>',
        }
    },
} satisfies Meta<typeof FwInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Filled: Story = {
    args: { modelValue: 'Jansen', helperText: 'Zoals in het paspoort.', optionalLabel: '(optioneel)' },
}

// A toolbar or a filter row: the pill, usually a search without a label.
export const Round: Story = {
    args: { variant: 'round', type: 'search', label: '', ariaLabel: 'Zoek medewerkers', placeholder: 'Zoek medewerkers', clearLabel: 'Wissen' },
}

export const Sizes: Story = {
    render: args => ({
        components: { FwInput },
        setup: () => ({ args }),
        template: `
            <div style="display: grid; gap: 1rem; max-width: 20rem">
                <FwInput v-bind="args" label="md (40px)" />
                <FwInput v-bind="args" label="lg (48px)" size="lg" />
            </div>
        `,
    }),
}

export const CardSurface: Story = {
    args: { surface: 'card', modelValue: 'Jansen' },
    globals: { surface: 'card' },
}

export const IconsPrefixSuffix: Story = {
    render: args => ({
        components: { FwInput },
        setup: () => ({ args }),
        template: `
            <div style="display: grid; gap: 1rem; max-width: 20rem">
                <FwInput v-bind="args" label="Locatie" placeholder="Zoek een locatie" icon-left="map-pin" icon-right="caret-down" />
                <FwInput v-bind="args" label="Uurtarief in euro" placeholder="0,00" type="decimal" prefix="€" />
                <FwInput v-bind="args" label="Opslag in procenten" placeholder="0" type="decimal" suffix="%" />
            </div>
        `,
    }),
}

export const Search: Story = {
    args: { type: 'search', label: 'Zoeken', placeholder: 'Naam of e-mail', modelValue: 'koks', clearLabel: 'Wissen' },
}

export const Password: Story = {
    args: { type: 'password', label: 'Wachtwoord', placeholder: '', modelValue: 'geheim123', showPasswordLabel: 'Toon wachtwoord', hidePasswordLabel: 'Verberg wachtwoord' },
}

export const NumberType: Story = {
    name: 'Number',
    args: { type: 'number', label: 'Jaren ervaring', placeholder: '0', modelValue: 4, min: 0, max: 60, helperText: 'Tussen 0 en 60.' },
}

export const Decimal: Story = {
    args: { type: 'decimal', label: 'Bedrag in euro', placeholder: '0,00', prefix: '€', modelValue: '12,50' },
}

export const WithError: Story = {
    name: 'Error',
    args: { label: 'IBAN', required: true, modelValue: 'NL00 BANK', error: true, errorText: 'Dit is geen geldig IBAN.' },
}

export const Confirmed: Story = {
    args: { label: 'IBAN', modelValue: 'NL91 ABNA 0417 1643 00', confirmed: true, confirmedLabel: 'IBAN is geldig' },
}

export const Disabled: Story = {
    args: { modelValue: 'Jansen', disabled: true },
}

export const Readonly: Story = {
    args: { modelValue: 'Jansen', readonly: true },
}

export const Multiline: Story = {
    args: { multiline: true, rows: 4, label: 'Afwijkende voorwaarden', placeholder: 'Bijv. reiskosten per kilometer' },
}

export const Skeleton: Story = {
    args: { skeleton: true, helperText: 'Zoals in het paspoort.' },
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: args => ({
        components: { FwInput, SurfaceGrid },
        setup: () => ({ args }),
        template: `
            <SurfaceGrid>
                <template #default="{ surface }">
                    <div style="display: grid; gap: 1rem; max-width: 20rem">
                        <FwInput v-bind="args" :surface="surface" model-value="Jansen" />
                        <FwInput v-bind="args" :surface="surface" label="" aria-label="Zoeken" variant="round" type="search" placeholder="Zoeken" clear-label="Wissen" />
                        <FwInput v-bind="args" :surface="surface" label="IBAN" model-value="NL00" error error-text="Dit is geen geldig IBAN." />
                        <FwInput v-bind="args" :surface="surface" label="IBAN" model-value="NL91 ABNA 0417 1643 00" confirmed confirmed-label="IBAN is geldig" />
                        <FwInput v-bind="args" :surface="surface" disabled model-value="Jansen" />
                        <FwInput v-bind="args" :surface="surface" skeleton />
                    </div>
                </template>
            </SurfaceGrid>
        `,
    }),
}
