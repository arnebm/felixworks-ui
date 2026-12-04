import { ref } from 'vue'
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

// Several boxes sharing one array.
export const ArrayModel: Story = {
    render: () => ({
        components: { FwCheckbox },
        setup: () => ({ days: ref(['sat']) }),
        template: `
            <div>
                <FwCheckbox v-model="days" value="fri" label="Vrijdag" />
                <FwCheckbox v-model="days" value="sat" label="Zaterdag" />
                <FwCheckbox v-model="days" value="sun" label="Zondag" />
                <p style="font: var(--type-caption); color: var(--color-text-muted);">{{ days }}</p>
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
