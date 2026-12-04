import { computed, ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwCheckbox from './FwCheckbox.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Choice controls/FwCheckbox',
    component: FwCheckbox,
    tags: ['autodocs'],
    argTypes: {
        variant: { control: 'inline-radio', options: ['default', 'card'] },
    },
    args: {
        modelValue: false,
        label: 'Reistijd meetellen',
        description: '',
        disabled: false,
        error: false,
        indeterminate: false,
        loading: false,
        loadingLabel: 'Bezig met opslaan',
        locked: false,
        variant: 'default',
    },
    // v-model: the Controls panel follows the box.
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwCheckbox },
            setup: () => ({ args, update: (modelValue: boolean) => updateArgs({ modelValue }) }),
            template: '<FwCheckbox v-bind="args" @update:model-value="update" />',
        }
    },
} satisfies Meta<typeof FwCheckbox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Checked: Story = {
    args: { modelValue: true },
}

export const Indeterminate: Story = {
    args: { label: 'Alle functies', indeterminate: true },
}

export const WithDescription: Story = {
    args: { modelValue: true, description: 'Telt de reistijd mee in de gewerkte uren.' },
}

export const Card: Story = {
    args: { variant: 'card', label: 'Avonddienst', description: '18:00 – 02:00', modelValue: true },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwCheckbox },
            setup: () => ({ args, update: (modelValue: boolean) => updateArgs({ modelValue }) }),
            template: `
                <div style="max-width: 24rem;">
                    <FwCheckbox v-bind="args" @update:model-value="update">
                        <template #aside>€ 24</template>
                    </FwCheckbox>
                </div>
            `,
        }
    },
}

export const Locked: Story = {
    args: { label: 'Barmedewerker', description: 'Altijd nodig bij dit evenement.', locked: true },
}

export const Loading: Story = {
    args: { label: 'Gefactureerd', loading: true },
}

export const Invalid: Story = {
    args: { label: 'Ik ga akkoord met de voorwaarden', error: true },
}

export const Disabled: Story = {
    args: { label: 'Uitgeschakeld', disabled: true, modelValue: true },
}

// Array v-model: checkboxes spread over a table share one list of ids. For a list of options, use FwCheckboxGroup.
export const TableRows: Story = {
    render: () => ({
        components: { FwCheckbox },
        setup: () => {
            const rows = [
                { id: 1, name: 'Sanne de Vries', role: 'Barmedewerker' },
                { id: 2, name: 'Daan Bakker', role: 'Gastheer' },
                { id: 3, name: 'Lotte Jansen', role: 'Keukenhulp' },
            ]
            const selected = ref<number[]>([2])
            const all = computed(() => selected.value.length === rows.length)
            const some = computed(() => selected.value.length > 0 && !all.value)
            const toggleAll = (checked: boolean) => {
                selected.value = checked ? rows.map(row => row.id) : []
            }
            return { rows, selected, all, some, toggleAll }
        },
        template: `
            <table style="border-collapse: collapse; font: var(--type-body-sm); color: var(--color-text-default);">
                <thead>
                    <tr style="border-bottom: var(--border-width-1) solid var(--color-border-default);">
                        <th style="width: var(--size-control-md); padding: 0 var(--space-2);">
                            <FwCheckbox :model-value="all" :indeterminate="some" aria-label="Alle rijen selecteren" @update:model-value="toggleAll" />
                        </th>
                        <th style="padding: 0 var(--space-4); text-align: start;">Naam</th>
                        <th style="padding: 0 var(--space-4); text-align: start;">Functie</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="row in rows" :key="row.id" style="border-bottom: var(--border-width-1) solid var(--color-border-default);">
                        <td style="padding: 0 var(--space-2);">
                            <FwCheckbox v-model="selected" :value="row.id" :aria-label="'Selecteer ' + row.name" />
                        </td>
                        <td style="padding: 0 var(--space-4);">{{ row.name }}</td>
                        <td style="padding: 0 var(--space-4);">{{ row.role }}</td>
                    </tr>
                </tbody>
            </table>
        `,
    }),
}

// The skeleton next to the real thing: the same height, so nothing jumps when the data arrives.
export const Skeleton: Story = {
    render: () => ({
        components: { FwCheckbox },
        template: `
            <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 18rem)); gap: 0 2rem; align-items: start">
                <FwCheckbox label="Reistijd meetellen" />
                <FwCheckbox skeleton label="Reistijd meetellen" />
                <FwCheckbox label="Met uitleg" description="Telt de reistijd mee." />
                <FwCheckbox skeleton label="Met uitleg" description="Telt de reistijd mee." />
                <FwCheckbox variant="card" label="Avonddienst" description="18:00 – 02:00" />
                <FwCheckbox skeleton variant="card" label="Avonddienst" description="18:00 – 02:00" />
            </div>
        `,
    }),
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwCheckbox, SurfaceGrid },
        setup: () => ({ checked: ref(true), empty: ref(false), card: ref(true) }),
        template: `
            <SurfaceGrid>
                <div style="display: flex; flex-direction: column; align-items: flex-start;">
                    <FwCheckbox v-model="empty" label="Leeg" />
                    <FwCheckbox v-model="checked" label="Aangevinkt" />
                    <FwCheckbox indeterminate label="Gemengd" />
                    <FwCheckbox v-model="checked" label="Met uitleg" description="Telt de reistijd mee." />
                    <FwCheckbox locked label="Vergrendeld" />
                    <FwCheckbox loading label="Opslaan" />
                    <FwCheckbox error label="Fout" />
                    <FwCheckbox error :model-value="true" label="Fout, aangevinkt" />
                    <FwCheckbox disabled :model-value="true" label="Uitgeschakeld" />
                    <FwCheckbox preview label="Voorbeeld" />
                    <FwCheckbox skeleton label="Laden" description="Met uitleg" />
                </div>
                <div style="width: 100%; max-width: 20rem;">
                    <FwCheckbox v-model="card" variant="card" label="Avonddienst" description="18:00 – 02:00">
                        <template #aside>€ 24</template>
                    </FwCheckbox>
                </div>
            </SurfaceGrid>
        `,
    }),
}
