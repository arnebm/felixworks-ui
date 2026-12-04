import { defineComponent, ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwActionBar from './FwActionBar.vue'
import FwButton from '../FwButton/FwButton.vue'
import FwCheckboxGroup from '../FwCheckboxGroup/FwCheckboxGroup.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Actions/FwActionBar',
    component: FwActionBar,
    tags: ['autodocs'],
    args: {
        clearLabel: 'Selectie wissen',
        count: 3,
        inline: true,
        label: '3 medewerkers geselecteerd',
        primaryLabel: 'Opsturen',
    },
    render: args => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwActionBar },
            setup: () => ({ args, clear: () => updateArgs({ count: 0 }) }),
            template: '<div style="max-width: 60rem"><FwActionBar v-bind="args" @clear="clear" /></div>',
        }
    },
} satisfies Meta<typeof FwActionBar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

// A second line under the count, e.g. the total of the selected hours.
export const WithDescription: Story = {
    args: { description: 'Totaal 24:30 uur' },
}

// The out-registration list: own buttons before the primary action, through the `actions` slot.
export const WithActions: Story = {
    args: { count: 4, label: '4 medewerkers geselecteerd', primaryIcon: 'paper-plane-tilt' },
    render: args => ({
        components: { FwActionBar, FwButton },
        setup: () => ({ args }),
        template: `
            <div style="max-width: 60rem">
                <FwActionBar v-bind="args">
                    <template #actions>
                        <FwButton variant="tertiary" label="Eindtijd en pauze" />
                        <FwButton variant="tertiary" label="Maaltijd" />
                    </template>
                </FwActionBar>
            </div>
        `,
    }),
}

// The in-registration list has no primary action: only its own buttons.
export const WithoutPrimary: Story = {
    args: { count: 2, label: '2 medewerkers geselecteerd', primaryLabel: '' },
    render: WithActions.render,
}

export const PrimaryDisabled: Story = {
    args: { primaryDisabled: true },
}

export const PrimaryLoading: Story = {
    args: { primaryLoading: true, primaryLoadingLabel: 'Bezig met opsturen' },
}

// The same bar at 210, 400 and 960px: parts wrap between groups first (the actions under the selection, the clear
// button under the text), and the label only wraps inside itself when it is wider than the bar.
export const Widths: Story = {
    args: { description: 'Totaal 24:30 uur', count: 4, label: '4 medewerkers geselecteerd' },
    render: args => ({
        components: { FwActionBar, FwButton },
        setup: () => ({ args, widths: ['210px', '400px', '960px'] }),
        template: `
            <div style="display: flex; flex-direction: column; gap: 1.5rem">
                <div v-for="width in widths" :key="width" :style="{ width, maxWidth: '100%' }">
                    <p style="margin: 0 0 0.5rem; font-size: 0.75rem">{{ width }}</p>
                    <FwActionBar v-bind="args">
                        <template #actions>
                            <FwButton variant="tertiary" label="Maaltijd" />
                        </template>
                    </FwActionBar>
                </div>
            </div>
        `,
    }),
}

// The real thing: tick rows and the bar floats up at the bottom of the screen; "Selectie wissen" empties the selection.
export const Floating: Story = {
    args: { inline: false },
    parameters: { layout: 'fullscreen' },
    render: args => ({
        components: { FwActionBar, FwCheckboxGroup },
        setup: () => {
            const selected = ref<Array<number | string>>(['anna', 'bram'])
            const people = ['Anna de Vries', 'Bram Jansen', 'Chris Bakker', 'Daan Visser', 'Eva Smit'].map(name => ({ value: name.split(' ')[0].toLowerCase(), label: name }))
            const label = () => `${selected.value.length} ${selected.value.length === 1 ? 'medewerker' : 'medewerkers'} geselecteerd`
            return { args, label, people, selected }
        },
        template: `
            <div style="min-height: 28rem; padding: 1.5rem">
                <FwCheckboxGroup v-model="selected" legend="Medewerkers" select-all-label="Alles selecteren" :options="people" />
                <FwActionBar v-bind="args" :count="selected.length" :label="label()" @clear="selected = []" />
            </div>
        `,
    }),
}

const LiveBar = defineComponent({
    components: { FwActionBar, FwButton },
    inheritAttrs: false,
    setup: () => ({ count: ref(3) }),
    template: `
        <div style="display: flex; flex-direction: column; gap: 0.5rem; width: 100%">
            <FwActionBar v-bind="$attrs" inline :count="count" :label="count + ' medewerkers geselecteerd'" clear-label="Selectie wissen" @clear="count = 0">
                <template #actions><FwButton variant="tertiary" label="Maaltijd" /></template>
            </FwActionBar>
            <FwButton v-if="!count" variant="text" label="Selecteer 3" @click="count = 3" />
        </div>
    `,
})

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
// No skeleton: the bar only shows once the user has selected rows, so it never waits for data.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { LiveBar, SurfaceGrid },
        template: `
            <SurfaceGrid>
                <div style="width: 100%; max-width: 40rem">
                    <LiveBar description="Totaal 24:30 uur" primary-label="Opsturen" primary-icon="paper-plane-tilt" />
                </div>
            </SurfaceGrid>
        `,
    }),
}
