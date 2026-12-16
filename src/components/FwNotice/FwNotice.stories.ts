import FwButton from '../FwButton/FwButton.vue'
import FwNotice from './FwNotice.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Feedback/FwNotice',
    component: FwNotice,
    tags: ['autodocs'],
    args: {
        surface: 'page',
        title: 'Deze uren zijn goedgekeurd, maar nog niet gefactureerd',
        variant: 'info',
    },
    argTypes: {
        surface: { control: 'inline-radio', options: ['page', 'card'] },
        variant: { control: 'inline-radio', options: ['info', 'warning', 'success', 'danger'] },
    },
    render: args => ({
        components: { FwNotice },
        setup: () => ({ args }),
        template: `
            <div style="max-width: 32rem">
                <FwNotice v-bind="args">Je correctie gaat ter goedkeuring naar AenF Horeca Uitzendbureau. Tot die tijd blijven de huidige uren gelden.</FwNotice>
            </div>
        `,
    }),
} satisfies Meta<typeof FwNotice>

export default meta
type Story = StoryObj<typeof meta>

export const Info: Story = {}

export const Warning: Story = {
    args: { title: 'Deze uren zijn al gefactureerd', variant: 'warning' },
    render: args => ({
        components: { FwNotice },
        setup: () => ({ args }),
        template: `
            <div style="max-width: 32rem">
                <FwNotice v-bind="args">Na goedkeuring door AenF Horeca Uitzendbureau maakt Felixworks een aparte correctiefactuur aan. De oorspronkelijke factuur blijft ongewijzigd.</FwNotice>
            </div>
        `,
    }),
}

export const Success: Story = {
    args: { title: 'Correctie goedgekeurd', variant: 'success' },
}

export const Danger: Story = {
    args: { title: 'Deze uren kunnen niet meer worden gecorrigeerd', variant: 'danger' },
}

// The rejection message in the Urenlijst: a follow-up action under the text.
export const WithAction: Story = {
    args: { title: '', variant: 'danger' },
    render: args => ({
        components: { FwButton, FwNotice },
        setup: () => ({ args }),
        template: `
            <div style="max-width: 32rem">
                <FwNotice v-bind="args">
                    Afgekeurd door AenF Horeca Uitzendbureau: de eindtijd klopt niet.
                    <template #action>
                        <FwButton variant="text" label="Markeer als afgehandeld" />
                    </template>
                </FwNotice>
            </div>
        `,
    }),
}

export const SurchargeWarning: Story = {
    args: { title: '', variant: 'warning' },
    render: args => ({
        components: { FwNotice },
        setup: () => ({ args }),
        template: '<div style="max-width: 32rem"><FwNotice v-bind="args">Deze dienst valt (deels) in een toeslagperiode. De toeslag wordt automatisch berekend.</FwNotice></div>',
    }),
}

export const WithoutTitle: Story = {
    args: { title: '' },
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwNotice, SurfaceGrid },
        setup: () => ({
            notices: [
                { title: 'Deze uren zijn goedgekeurd, maar nog niet gefactureerd', text: 'Je correctie gaat ter goedkeuring naar AenF Horeca Uitzendbureau.', variant: 'info' },
                { title: 'Deze uren zijn al gefactureerd', text: 'Felixworks maakt een aparte correctiefactuur aan.', variant: 'warning' },
                { title: 'Correctie goedgekeurd', text: 'De nieuwe uren gelden vanaf nu.', variant: 'success' },
                { title: 'Deze uren kunnen niet meer worden gecorrigeerd', text: 'De correctietermijn is verlopen.', variant: 'danger' },
                { title: '', text: 'Uren die niet compleet zijn ingevuld worden niet opgestuurd.', variant: 'info' },
            ],
        }),
        template: `
            <SurfaceGrid v-slot="{ surface }">
                <div style="display: flex; flex-direction: column; gap: var(--space-3)">
                    <FwNotice v-for="notice in notices" :key="notice.text" :variant="notice.variant" :title="notice.title" :surface="surface">{{ notice.text }}</FwNotice>
                </div>
            </SurfaceGrid>
        `,
    }),
}
