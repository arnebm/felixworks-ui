import { ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwRadio from './FwRadio.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Choice controls/FwRadio',
    component: FwRadio,
    tags: ['autodocs'],
    argTypes: {
        variant: { control: 'inline-radio', options: ['default', 'card'] },
    },
    args: {
        modelValue: 'event',
        name: 'distribution',
        description: '',
        disabled: false,
        error: false,
        variant: 'default',
        value: 'event',
        label: 'Per evenement',
    },
    // v-model: two radios share one value; the Controls panel follows them.
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwRadio },
            setup: () => ({ args, update: (modelValue: string) => updateArgs({ modelValue }) }),
            template: `
                <div style="display: flex; flex-direction: column; align-items: flex-start;">
                    <FwRadio v-bind="args" @update:model-value="update" />
                    <FwRadio v-bind="args" value="function" label="Per functie" description="" @update:model-value="update" />
                </div>
            `,
        }
    },
} satisfies Meta<typeof FwRadio>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = {
    args: { modelValue: null },
}

export const WithDescription: Story = {
    args: { description: 'Verdeel de kosten over de evenementen.' },
}

export const Card: Story = {
    render: () => ({
        components: { FwRadio },
        setup: () => ({ shift: ref('evening') }),
        template: `
            <div style="display: flex; flex-direction: column; gap: var(--space-2); max-width: 24rem;">
                <FwRadio v-model="shift" variant="card" name="shift" value="day" label="Dagdienst" description="08:00 – 16:00">
                    <template #aside>€ 18</template>
                </FwRadio>
                <FwRadio v-model="shift" variant="card" name="shift" value="evening" label="Avonddienst" description="18:00 – 02:00">
                    <template #aside>€ 24</template>
                </FwRadio>
            </div>
        `,
    }),
}

export const Invalid: Story = {
    args: { modelValue: null, error: true },
}

export const Disabled: Story = {
    args: { disabled: true },
}

// Languages side by side, as in the menu.
export const Inline: Story = {
    render: () => ({
        components: { FwRadio },
        setup: () => ({ lang: ref('nl') }),
        template: `
            <div role="radiogroup" aria-label="Taal" style="display: flex; flex-wrap: wrap; gap: 0 var(--space-6);">
                <FwRadio v-model="lang" name="lang" value="nl" label="Nederlands" />
                <FwRadio v-model="lang" name="lang" value="en" label="English" />
            </div>
        `,
    }),
}

// The skeleton next to the real thing: the same height, so nothing jumps when the data arrives.
export const Skeleton: Story = {
    render: () => ({
        components: { FwRadio },
        template: `
            <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 18rem)); gap: 0 2rem; align-items: start">
                <FwRadio name="a" value="a" label="Per evenement" />
                <FwRadio skeleton value="a" label="Per evenement" />
                <FwRadio name="b" value="b" label="Met uitleg" description="Verdeel de kosten." />
                <FwRadio skeleton value="b" label="Met uitleg" description="Verdeel de kosten." />
                <FwRadio variant="card" name="c" value="c" label="Avonddienst" description="18:00 – 02:00" />
                <FwRadio skeleton variant="card" value="c" label="Avonddienst" description="18:00 – 02:00" />
            </div>
        `,
    }),
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwRadio, SurfaceGrid },
        setup: () => ({ choice: ref('b'), card: ref('evening') }),
        template: `
            <SurfaceGrid v-slot="{ surface, theme }">
                <div style="display: flex; flex-direction: column; align-items: flex-start;">
                    <FwRadio v-model="choice" :name="theme + surface + 'r'" value="a" label="Leeg" />
                    <FwRadio v-model="choice" :name="theme + surface + 'r'" value="b" label="Gekozen" />
                    <FwRadio v-model="choice" :name="theme + surface + 'r'" value="c" label="Met uitleg" description="Verdeel de kosten." />
                    <FwRadio error :name="theme + surface + 'e'" value="e" label="Fout" />
                    <FwRadio error model-value="f" :name="theme + surface + 'f'" value="f" label="Fout, gekozen" />
                    <FwRadio disabled model-value="g" :name="theme + surface + 'g'" value="g" label="Uitgeschakeld" />
                    <FwRadio skeleton value="s" label="Laden" description="Met uitleg" />
                </div>
                <div style="width: 100%; max-width: 20rem;">
                    <FwRadio v-model="card" variant="card" :name="theme + surface + 'c'" value="evening" label="Avonddienst" description="18:00 – 02:00">
                        <template #aside>€ 24</template>
                    </FwRadio>
                </div>
            </SurfaceGrid>
        `,
    }),
}
