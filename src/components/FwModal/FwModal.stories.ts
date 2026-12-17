import { ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwButton from '../FwButton/FwButton.vue'
import FwCheckbox from '../FwCheckbox/FwCheckbox.vue'
import FwModal from './FwModal.vue'
import FwSelect from '../FwSelect/FwSelect.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const confirmBody = '<p class="mb-0">Weet je zeker dat je deze dienst wilt verwijderen? Dit kan niet ongedaan worden gemaakt.</p>'

const cancelAndConfirm = (variant = 'primary', label = 'Bevestigen') => `
    <template #footer-start><FwButton variant="accent" label="Annuleren" data-initial-focus @click="setOpen(false)" /></template>
    <template #footer-end><FwButton variant="${variant}" label="${label}" @click="setOpen(false)" /></template>
`

const functions = [
    { value: 'bar', label: 'Barmedewerker' },
    { value: 'host', label: 'Gastheer / gastvrouw' },
    { value: 'kitchen', label: 'Keukenhulp' },
]

/**
 * Every story opens its modal from a button, so the docs page doesn't open them all at once. `open` is in the Controls
 * panel too: the modal and the panel stay in step through useArgs (called in render, not in setup).
 */
function opened(content: string, trigger = 'Modal openen') {
    return (args: object) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwButton, FwCheckbox, FwModal, FwSelect },
            setup: () => ({
                args,
                functions,
                choice: ref<string | null>('bar'),
                agree: ref(false),
                setOpen: (open: boolean) => updateArgs({ open }),
            }),
            template: `
                <div>
                    <FwButton label="${trigger}" @click="setOpen(true)" />
                    <FwModal v-bind="args" @update:open="setOpen">${content}</FwModal>
                </div>
            `,
        }
    }
}

const meta = {
    title: 'Overlays/FwModal',
    component: FwModal,
    tags: ['autodocs'],
    argTypes: {
        as: { control: 'inline-radio', options: ['div', 'form'] },
        size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
    },
    args: {
        open: false,
        title: 'Dienst verwijderen',
        description: '',
        closeLabel: 'Sluiten',
        dismissible: true,
        inline: false,
        loading: false,
        size: 'sm',
        skeleton: false,
    },
    render: opened(`${confirmBody}${cancelAndConfirm()}`),
} satisfies Meta<typeof FwModal>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

// A destructive confirm: the danger button on the right, focus starts on Annuleren (initialFocus).
export const Danger: Story = {
    args: { initialFocus: '[data-initial-focus]', description: 'Dit kan niet ongedaan worden gemaakt.' },
    render: opened(`<p class="mb-0">De dienst en alle aanmeldingen worden verwijderd.</p>${cancelAndConfirm('danger', 'Verwijderen')}`),
}

// A choice the user has to make: no close button, Escape and the backdrop give a small bounce.
export const NotDismissible: Story = {
    args: { dismissible: false, title: 'Wijzigingen opslaan?', closeLabel: undefined },
    render: opened(`<p class="mb-0">Je hebt wijzigingen die nog niet zijn opgeslagen.</p>${cancelAndConfirm('primary', 'Opslaan')}`),
}

// md (540px): a form with several fields. `as="form"`: the submit button in the footer submits it.
export const Form: Story = {
    args: { as: 'form', size: 'md', title: 'Functie toevoegen', description: 'De functie komt in alle diensten van dit evenement.' },
    render: opened(`
        <div class="d-flex flex-column gap-4">
            <FwSelect v-model="choice" label="Functie" :options="functions" required />
            <FwCheckbox v-model="agree" label="Ook toevoegen aan toekomstige diensten" />
        </div>
        <template #footer-start><FwButton variant="accent" label="Annuleren" @click="setOpen(false)" /></template>
        <template #footer-end><FwButton type="submit" label="Toevoegen" /></template>
    `),
}

// Busy saving: the close button, Escape and the backdrop do nothing until it is done.
export const Loading: Story = {
    args: { loading: true, title: 'Medewerker opslaan' },
    render: opened(`
        <p class="mb-0">Naam en rol worden bijgewerkt voor alle evenementen.</p>
        <template #footer-start><FwButton variant="accent" label="Annuleren" disabled /></template>
        <template #footer-end><FwButton label="Opslaan" loading loading-label="Bezig met opslaan" /></template>
    `),
}

// lg (800px): wide content. Below 576px every size is the full width minus 16px each side.
export const Large: Story = {
    args: { size: 'lg', title: 'Ketendiensten' },
    render: opened(`
        <div class="row">
            <ul class="col-sm-6 mb-0"><li v-for="n in 4" :key="n">Vrijdag {{ n }} mei, 18:00</li></ul>
            <ul class="col-sm-6 mb-0"><li v-for="n in 4" :key="n">Zaterdag {{ n + 4 }} mei, 18:00</li></ul>
        </div>
        ${cancelAndConfirm('primary', 'Volgende')}
    `),
}

export const ExtraLarge: Story = {
    args: { size: 'xl', title: 'Tarievenoverzicht' },
    render: opened('<p class="mb-0">Een overzicht dat de breedte van het scherm nodig heeft.</p>'),
}

// Taller than the screen: the body scrolls, the header and footer stay, a line shows where there is more.
export const LongBody: Story = {
    args: { size: 'md', title: 'Algemene voorwaarden' },
    render: opened(`
        <p v-for="n in 20" :key="n">Artikel {{ n }}. Een alinea om te laten zien hoe de inhoud scrolt terwijl de titel en de knoppen blijven staan.</p>
        <template #footer-end><FwButton label="Akkoord" @click="setOpen(false)" /></template>
    `),
}

// Information only: no footer, the close button is the way out.
export const WithoutFooter: Story = {
    args: { title: 'Wat is een pool?' },
    render: opened('<p class="mb-0">Een pool is een groep medewerkers die je samen uitnodigt voor diensten.</p>'),
}

// The content loads after it opens: skeleton lines in the body (and the title, without one), no footer.
export const Skeleton: Story = {
    args: { skeleton: true, title: '' },
    render: opened(confirmBody),
}

// In place, open, without backdrop: how docs, previews and designs show a modal.
export const Inline: Story = {
    args: { inline: true, description: 'Dit kan niet ongedaan worden gemaakt.' },
    render: args => ({
        components: { FwButton, FwModal },
        setup: () => ({ args }),
        // The dark frame stands in for the backdrop (Storybook only): the dialog has the wall's own fill.
        template: `
            <div style="padding: 1.5rem; background: rgb(0 0 0 / 50%); border-radius: 1rem">
                <FwModal v-bind="args">
                    ${confirmBody}
                    <template #footer-start><FwButton variant="accent" label="Annuleren" /></template>
                    <template #footer-end><FwButton variant="danger" label="Verwijderen" /></template>
                </FwModal>
            </div>
        `,
    }),
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card, inline. The slot gets `surface` and `theme`.
// The dark frame stands in for the backdrop (Storybook only): the dialog has the wall's own fill.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwButton, FwModal, SurfaceGrid },
        template: `
            <SurfaceGrid>
                <div style="display: flex; flex-direction: column; gap: 1rem; width: 100%; padding: 1rem; background: rgb(0 0 0 / 50%); border-radius: 1rem">
                    <FwModal inline title="Dienst verwijderen" description="Dit kan niet ongedaan worden gemaakt." close-label="Sluiten">
                        <p class="mb-0">Weet je zeker dat je deze dienst wilt verwijderen?</p>
                        <template #footer-start><FwButton variant="accent" label="Annuleren" /></template>
                        <template #footer-end><FwButton variant="danger" label="Verwijderen" /></template>
                    </FwModal>
                    <FwModal inline skeleton close-label="Sluiten" />
                </div>
            </SurfaceGrid>
        `,
    }),
}
