import { ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwAccordion from './FwAccordion.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

// Stand-in content: rows the size of the time tables and events in the app.
const content = `
    <div style="display: flex; flex-direction: column; gap: var(--space-3)">
        <div style="height: 4rem; background: var(--color-bg-card); border-radius: var(--radius-md); box-shadow: var(--shadow-card)"></div>
        <div style="height: 4rem; background: var(--color-bg-card); border-radius: var(--radius-md); box-shadow: var(--shadow-card)"></div>
    </div>
`

const meta = {
    title: 'Layout/FwAccordion',
    component: FwAccordion,
    tags: ['autodocs'],
    args: {
        expanded: true,
        headingLevel: 2,
        label: 'Dinsdag 10 september',
        skeleton: false,
    },
    argTypes: {
        headingLevel: { control: 'select', options: [2, 3, 4, 5, 6] },
    },
    render: args => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwAccordion },
            setup: () => ({ args, update: (expanded: boolean) => updateArgs({ expanded }) }),
            template: `<FwAccordion v-bind="args" @update:expanded="update">${content}</FwAccordion>`,
        }
    },
} satisfies Meta<typeof FwAccordion>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Collapsed: Story = {
    args: { expanded: false },
}

// A list of days, each opening on its own, as in Urenlijsten and Planning.
export const Days: Story = {
    render: () => ({
        components: { FwAccordion },
        setup: () => ({
            days: ['Maandag 9 september', 'Dinsdag 10 september', 'Woensdag 11 september'],
            open: ref([true, true, false]),
        }),
        template: `
            <div style="display: flex; flex-direction: column; gap: var(--space-4)">
                <FwAccordion v-for="(day, index) in days" :key="day" v-model:expanded="open[index]" :label="day">${content}</FwAccordion>
            </div>
        `,
    }),
}

export const OwnLabel: Story = {
    render: args => ({
        components: { FwAccordion },
        setup: () => ({ args }),
        template: `
            <FwAccordion v-bind="args">
                <template #label>Dinsdag 10 september <span style="color: var(--color-text-muted)">· 12 diensten</span></template>
                ${content}
            </FwAccordion>
        `,
    }),
}

export const Skeleton: Story = {
    args: { skeleton: true },
    render: args => ({
        components: { FwAccordion, FwSkeleton },
        setup: () => ({ args }),
        template: `
            <FwAccordion v-bind="args">
                <div style="display: flex; flex-direction: column; gap: var(--space-3)">
                    <FwSkeleton shape="rect" height="4rem" radius="md" />
                    <FwSkeleton shape="rect" height="4rem" radius="md" />
                </div>
            </FwAccordion>
        `,
    }),
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: args => ({
        components: { FwAccordion, SurfaceGrid },
        setup: () => ({ args }),
        template: `
            <SurfaceGrid>
                <div style="display: flex; flex-direction: column; gap: var(--space-2); width: 100%">
                    <FwAccordion v-bind="args" :expanded="false" />
                    <FwAccordion v-bind="args" :expanded="false" label="Woensdag 11 september" />
                    <FwAccordion v-bind="args" skeleton :expanded="false" />
                </div>
            </SurfaceGrid>
        `,
    }),
}
