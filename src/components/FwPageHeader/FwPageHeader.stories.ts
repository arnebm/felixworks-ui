import FwPageHeader from './FwPageHeader.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { FwStatsBarStat } from '../FwStatsBar/FwStatsBar.types'
import type { Meta, StoryObj } from '@storybook/vue3-vite'

const title = 'In/Uitschrijflijst'

const description = 'Vul de inschrijflijst in om de start- en eindtijden van medewerkers bij te houden. Geef ook beoordelingen om inzicht te krijgen in de kwaliteit van de geleverde medewerkers van uitzendbureaus.'

const details: FwStatsBarStat[] = [
    { icon: 'signpost', label: 'Locatie', value: 'TEST' },
    { icon: 'clock', label: 'Datum', value: 'Vrijdag 30 oktober 2026' },
    { icon: 'users', label: 'Aanwezig', value: '12 aanwezig' },
]

const meta = {
    title: 'Layout/FwPageHeader',
    component: FwPageHeader,
    tags: ['autodocs'],
    args: {
        title,
        description,
        details,
        headingLevel: 1,
        skeleton: false,
    },
    argTypes: {
        headingLevel: { control: 'inline-radio', options: [1, 2, 3] },
    },
} satisfies Meta<typeof FwPageHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const TitleOnly: Story = {
    args: { description: undefined, details: [] },
}

export const WithLinkInDescription: Story = {
    args: { description: undefined },
    render: args => ({
        components: { FwPageHeader },
        setup: () => ({ args }),
        template: `
            <FwPageHeader v-bind="args">
                <template #description>
                    Vul de inschrijflijst in om de start- en eindtijden van medewerkers bij te houden.
                    <a href="#">Lees hoe het werkt</a>.
                </template>
            </FwPageHeader>
        `,
    }),
}

export const HeadingLevel: Story = {
    args: { headingLevel: 2, title: 'Inschrijvingen' },
}

export const Skeleton: Story = {
    args: { skeleton: true },
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: args => ({
        components: { FwPageHeader, SurfaceGrid },
        setup: () => ({ args }),
        template: `
            <SurfaceGrid>
                <div style="display: grid; gap: var(--space-8);">
                    <FwPageHeader v-bind="args" :heading-level="2" :skeleton="false" />
                    <FwPageHeader v-bind="args" :heading-level="2" skeleton />
                </div>
            </SurfaceGrid>
        `,
    }),
}
