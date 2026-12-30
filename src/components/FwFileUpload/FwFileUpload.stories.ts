import { useArgs } from 'storybook/preview-api'
import FwFileUpload from './FwFileUpload.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const file = (name: string, size: number, type: string) => new File([new Uint8Array(size)], name, { type })

const meta = {
    title: 'Form fields/FwFileUpload',
    component: FwFileUpload,
    tags: ['autodocs'],
    args: {
        accept: 'image/*,.pdf',
        helperText: 'Afbeelding of pdf, maximaal 10 MB.',
        label: 'Bewijslast',
        locale: 'nl-NL',
        maxSize: 10 * 1024 * 1024,
        modelValue: [],
        optionalLabel: '(optioneel)',
        placeholder: 'Bestand kiezen',
        removeLabel: 'Verwijder {name}',
    },
    argTypes: {
        onReject: { action: 'reject' },
    },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwFileUpload },
            setup: () => ({ args, update: (value: File[]) => updateArgs({ modelValue: value }) }),
            template: '<div style="max-width: 360px"><FwFileUpload v-bind="args" @update:model-value="update" /></div>',
        }
    },
} satisfies Meta<typeof FwFileUpload>

export default meta
type Story = StoryObj<typeof meta>

/** Bewijslast: one optional image or pdf up to 10 MB. Click to choose a file. */
export const Default: Story = {}

export const WithFile: Story = {
    args: { modelValue: [file('bonnetje-anne.jpg', 1_258_291, 'image/jpeg')] },
}

/** Several files: the field stays the add action, the files are listed under it. */
export const Multiple: Story = {
    args: {
        label: 'Bijlagen',
        modelValue: [file('contract-2026.pdf', 253_952, 'application/pdf'), file('loonstrook-oktober-met-een-lange-naam.pdf', 1_887_437, 'application/pdf')],
        multiple: true,
        optionalLabel: '',
        placeholder: 'Bestanden toevoegen',
    },
}

export const Invalid: Story = {
    args: { error: true, errorText: 'Dit bestand is groter dan 10 MB. Kies een kleiner bestand.', label: 'Paspoort', optionalLabel: '', required: true },
}

export const Disabled: Story = {
    args: { disabled: true, modelValue: [file('bonnetje-anne.jpg', 1_258_291, 'image/jpeg')] },
}

export const Large: Story = {
    args: { size: 'lg' },
}

export const Skeleton: Story = {
    args: { skeleton: true },
}

// Every theme side by side, on the page and on a card (with surface="card" there).
export const Themes: Story = {
    parameters: { surface: false },
    render: args => ({
        components: { FwFileUpload, SurfaceGrid },
        setup: () => ({ args, one: [file('bonnetje-anne.jpg', 1_258_291, 'image/jpeg')], two: [file('contract-2026.pdf', 253_952, 'application/pdf'), file('loonstrook.pdf', 1_887_437, 'application/pdf')] }),
        template: `
            <SurfaceGrid v-slot="{ surface }">
                <div style="display: flex; flex-direction: column; gap: var(--space-5); max-width: 360px">
                    <FwFileUpload v-bind="args" :surface="surface" />
                    <FwFileUpload v-bind="args" :surface="surface" :model-value="one" />
                    <FwFileUpload v-bind="args" :surface="surface" :model-value="two" multiple label="Bijlagen" placeholder="Bestanden toevoegen" />
                    <FwFileUpload v-bind="args" :surface="surface" error error-text="Dit bestand is groter dan 10 MB." />
                    <FwFileUpload v-bind="args" :surface="surface" disabled />
                    <FwFileUpload v-bind="args" :surface="surface" skeleton />
                </div>
            </SurfaceGrid>
        `,
    }),
}
