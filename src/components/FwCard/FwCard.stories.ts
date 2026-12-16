import FwButton from '../FwButton/FwButton.vue'
import FwCard from './FwCard.vue'
import FwDivider from '../FwDivider/FwDivider.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const actions = `
    <template #actions>
        <FwButton variant="clear" icon-left="pencil-simple" aria-label="Bewerken" />
        <FwButton variant="clear" icon-left="trash" aria-label="Verwijderen" />
    </template>`

const rows = `
    <p class="story-row"><span>Factuuradres</span><span>Ringbaan 12, 5011 AB Tilburg</span></p>
    <p class="story-row"><span>Factuur e-mail</span><span>facturen@013.nl</span></p>
    <FwDivider />
    <p class="story-row"><span>Betaaltermijn</span><span>30 dagen</span></p>`

const rowStyle = '<component is="style">.story-row{display:flex;justify-content:space-between;gap:var(--space-4);margin:0;font:var(--type-body-md)}</component>'

const meta = {
    title: 'Layout/FwCard',
    component: FwCard,
    tags: ['autodocs'],
    args: {
        disabled: false,
        divided: false,
        headingLevel: 2,
        skeleton: false,
        title: '013 Tilburg',
    },
    render: args => ({
        components: { FwButton, FwCard, FwDivider },
        setup: () => ({ args }),
        template: `${rowStyle}<FwCard v-bind="args">${actions}${rows}</FwCard>`,
    }),
} satisfies Meta<typeof FwCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Divided: Story = {
    args: { divided: true, title: 'Werkplek Bar' },
}

export const Disabled: Story = {
    args: { disabled: true, title: 'Koningsdag 2026' },
    render: args => ({
        components: { FwCard },
        setup: () => ({ args }),
        template: `${rowStyle}<FwCard v-bind="args"><p class="story-row"><span>Afgesloten</span><span>12 medewerkers</span></p></FwCard>`,
    }),
}

export const NoHeader: Story = {
    args: { title: undefined },
    render: args => ({
        components: { FwCard },
        setup: () => ({ args }),
        template: `${rowStyle}<FwCard v-bind="args"><p class="story-row"><span>Totaal uren</span><span>42,5</span></p></FwCard>`,
    }),
}

export const LongTitle: Story = {
    args: { title: 'Facturatie-instellingen voor alle locaties van 013 Poppodium Tilburg en de bijbehorende declaratieregels' },
}

export const Skeleton: Story = {
    args: { skeleton: true },
    render: args => ({
        components: { FwButton, FwCard, FwSkeleton },
        setup: () => ({ args }),
        template: `<FwCard v-bind="args">${actions}<FwSkeleton type="body-md" :lines="3" /></FwCard>`,
    }),
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: args => ({
        components: { FwButton, FwCard, FwDivider, FwSkeleton, SurfaceGrid },
        setup: () => ({ args }),
        template: `
            ${rowStyle}
            <SurfaceGrid>
                <FwCard v-bind="args">${actions}${rows}</FwCard>
                <FwCard v-bind="args" divided title="Werkplek Bar"><p class="story-row"><span>Anne de Vries</span><span>18:00 – 23:30</span></p></FwCard>
                <FwCard v-bind="args" disabled title="Koningsdag 2026"><p class="story-row"><span>Afgesloten</span><span>12 medewerkers</span></p></FwCard>
                <FwCard v-bind="args" skeleton><FwSkeleton type="body-md" :lines="2" /></FwCard>
            </SurfaceGrid>
        `,
    }),
}
