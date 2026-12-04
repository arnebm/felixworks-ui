import { defineComponent, ref } from 'vue'
import FwButton from '../FwButton/FwButton.vue'
import FwToast from './FwToast.vue'
import FwToastStack from './FwToastStack.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'
import { useToasts } from './useToasts'

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import type { FwToastInput, FwToastStackPosition } from './FwToast.types'

const meta = {
    title: 'Feedback/FwToast',
    component: FwToast,
    tags: ['autodocs'],
    argTypes: {
        variant: { control: 'inline-radio', options: ['success', 'danger', 'info', 'warning'] },
        duration: { control: 'number' },
    },
    args: {
        closeLabel: 'Sluiten',
        duration: 0,
        message: 'Medewerker aan event toegevoegd',
        variant: 'success',
    },
    render: args => ({
        components: { FwToast },
        setup: () => ({ args }),
        template: '<FwToast v-bind="args" />',
    }),
} satisfies Meta<typeof FwToast>

export default meta
type Story = StoryObj<typeof meta>

// The stories stay put (duration 0); `Countdown` and `Stack` show the time running out.
export const Default: Story = {}

export const Danger: Story = {
    args: { variant: 'danger', message: 'Opslaan is mislukt. Probeer het opnieuw.' },
}

export const Info: Story = {
    args: { variant: 'info', message: 'Er is een nieuwe aanvraag binnengekomen' },
}

export const Warning: Story = {
    args: { variant: 'warning', message: 'Nog 2 diensten niet ingevuld' },
}

export const WithTitle: Story = {
    args: { title: 'Factuur verstuurd', message: 'De klant ontvangt de factuur binnen een paar minuten per e-mail.' },
}

// An action: "Bekijken" goes to the invoice. A toast with an action never closes by itself.
export const WithAction: Story = {
    args: { duration: 5000, message: 'Factuur aangemaakt', actionLabel: 'Bekijken', actionTo: '#factuur' },
}

export const LongText: Story = {
    args: {
        variant: 'warning',
        title: 'Niet alle uren zijn goedgekeurd',
        message: 'Van de 14 medewerkers op dit event hebben er 3 nog geen goedgekeurde uren. Zij worden niet meegenomen in de export tot hun uren zijn goedgekeurd door de opdrachtgever.',
    },
}

// Closes after 5 seconds; the line shows the time left. Hover or focus on the toast pauses it.
export const Countdown: Story = {
    args: { duration: 5000, message: 'Dienst opgeslagen' },
    render: args => ({
        components: { FwButton, FwToast },
        setup: () => ({ args, open: ref(true), reason: ref('') }),
        template: `
            <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 1rem">
                <FwToast v-if="open" v-bind="args" @close="r => { open = false; reason = r }" />
                <FwButton v-else label="Opnieuw" variant="outline" @click="open = true" />
                <code v-if="reason">close: {{ reason }}</code>
            </div>
        `,
    }),
}

const examples: FwToastInput[] = [
    { variant: 'success', message: 'Dienst opgeslagen' },
    { variant: 'danger', message: 'Opslaan is mislukt' },
    { variant: 'info', title: 'Nieuwe aanvraag', message: 'Randstad heeft 3 medewerkers voorgesteld' },
    { variant: 'warning', message: 'Nog 2 diensten niet ingevuld' },
    { variant: 'success', message: 'Factuur aangemaakt', actionLabel: 'Bekijken' },
]

const StackDemo = defineComponent({
    components: { FwButton, FwToastStack },
    props: {
        inline: { type: Boolean, default: false },
        position: { type: String as () => FwToastStackPosition, default: 'bottom' },
    },
    setup: () => {
        const { dismiss, show, toasts } = useToasts({ max: 4 })
        let n = 0
        return { dismiss, toasts, add: () => show({ ...examples[n++ % examples.length], duration: 5000 }) }
    },
    template: `
        <div>
            <FwButton label="Toon melding" @click="add" />
            <FwToastStack aria-label="Meldingen" close-label="Sluiten" :inline="inline" :position="position"
                :toasts="toasts" @dismiss="dismiss" />
        </div>
    `,
})

// The real thing: fixed at the bottom centre of the screen, the newest lowest, at most 4 here (`useToasts({ max: 4 })`).
export const Stack: Story = {
    parameters: { docs: { story: { inline: false, height: '28rem' } } },
    render: () => ({
        components: { StackDemo },
        template: '<StackDemo />',
    }),
}

export const StackTop: Story = {
    parameters: { docs: { story: { inline: false, height: '28rem' } } },
    render: () => ({
        components: { StackDemo },
        template: '<StackDemo position="top" style="margin-top: 20rem" />',
    }),
}

// In place, for docs and previews: three toasts that stay.
export const StackInline: Story = {
    render: () => ({
        components: { FwToastStack },
        setup: () => ({
            toasts: [
                { id: 1, variant: 'success', message: 'Dienst opgeslagen', duration: 0 },
                { id: 2, variant: 'info', message: 'Er is een nieuwe aanvraag', duration: 0 },
                { id: 3, variant: 'warning', message: 'Nog 2 diensten niet ingevuld', duration: 0 },
            ],
        }),
        template: '<FwToastStack inline aria-label="Meldingen" close-label="Sluiten" :toasts="toasts" />',
    }),
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
// A toast never waits for data, so there is no skeleton.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwToast, SurfaceGrid },
        template: `
            <SurfaceGrid>
                <div style="display: flex; flex-direction: column; gap: 0.5rem; width: 100%; max-width: 32.5rem">
                    <FwToast close-label="Sluiten" :duration="0" message="Medewerker aan event toegevoegd" />
                    <FwToast close-label="Sluiten" :duration="0" variant="danger" message="Opslaan is mislukt" />
                    <FwToast close-label="Sluiten" :duration="0" variant="info" title="Nieuwe aanvraag" message="Randstad heeft 3 medewerkers voorgesteld" />
                    <FwToast close-label="Sluiten" :duration="0" variant="warning" message="Nog 2 diensten niet ingevuld" action-label="Bekijken" />
                </div>
            </SurfaceGrid>
        `,
    }),
}
