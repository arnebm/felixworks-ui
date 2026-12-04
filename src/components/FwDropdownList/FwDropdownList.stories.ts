import FwDropdownList from './FwDropdownList.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const options = [
    { value: 'bar', label: 'Barmedewerker' },
    { value: 'host', label: 'Gastheer / gastvrouw' },
    { value: 'kitchen', label: 'Keukenhulp', description: 'Met HACCP-certificaat.' },
    { value: 'security', label: 'Beveiliging', disabled: true },
]

// The list on its own; in the app FwSelect renders it under its field and drives the keys.
const meta = {
    title: 'Form fields/FwDropdownList',
    component: FwDropdownList,
    tags: ['autodocs'],
    argTypes: {
        placement: { control: 'inline-radio', options: ['below', 'above'] },
        preview: { control: 'inline-radio', options: [undefined, 'select', 'deselect'] },
    },
    args: {
        activeIndex: 1,
        ariaLabel: 'Functie',
        idPrefix: 'functie',
        listId: 'functie-list',
        modelValue: ['bar'],
        options,
        single: true,
    },
    render: args => ({
        components: { FwDropdownList },
        setup: () => ({ args }),
        template: '<div style="max-width: 20rem"><FwDropdownList v-bind="args" /></div>',
    }),
} satisfies Meta<typeof FwDropdownList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NoResults: Story = {
    args: { options: [], noResultsLabel: 'Geen resultaten' },
}

export const Loading: Story = {
    args: { loading: true, loadingLabel: 'Laden…' },
}

// Long lists stop at eight rows and scroll.
export const Scrolls: Story = {
    args: {
        activeIndex: -1,
        modelValue: ['nl'],
        options: ['België', 'Denemarken', 'Duitsland', 'Frankrijk', 'Italië', 'Luxemburg', 'Nederland', 'Oostenrijk', 'Polen', 'Spanje', 'Zweden']
            .map(label => ({ value: label === 'Nederland' ? 'nl' : label, label })),
    },
}

export const Multiple: Story = {
    args: {
        activeIndex: 0,
        modelValue: [1, 5],
        options: [
            { value: 1, label: 'Ahoy', group: 'Rotterdam' },
            { value: 2, label: 'Feyenoord', group: 'Rotterdam' },
            { value: 3, label: 'Maassilo', group: 'Rotterdam', disabled: true },
            { value: 5, label: 'RAI', group: 'Amsterdam' },
            { value: 6, label: 'Ziggo Dome', group: 'Amsterdam' },
        ],
        single: false,
    },
}

export const MultiplePreview: Story = {
    args: { ...Multiple.args, activeIndex: -1, preview: 'select' },
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwDropdownList, SurfaceGrid },
        setup: () => ({ options }),
        template: `
            <SurfaceGrid v-slot="{ surface }">
                <FwDropdownList style="width: 100%; max-width: 18rem" list-id="l" :id-prefix="'o-' + surface" aria-label="Functie"
                    :options="options" :model-value="['bar']" :active-index="1"
                    :style="surface === 'card' ? '--fw-dropdown-list-bg: var(--color-bg-field-on-card)' : ''" />
            </SurfaceGrid>
        `,
    }),
}
