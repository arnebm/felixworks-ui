import { defineComponent, ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwSelect from './FwSelect.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import type { FwSelectOption, FwSelectValue } from './FwSelect.types'

const ownership: FwSelectOption[] = [
    { value: 'client', label: 'Opdrachtgever' },
    { value: 'agency', label: 'Uitzendbureau', description: 'Het bureau keurt de uren goed.' },
    { value: 'first', label: 'Wie het eerst invult' },
    { value: 'employee', label: 'Medewerker', disabled: true },
]

const countries: FwSelectOption[] = [
    'België', 'Bulgarije', 'Curaçao', 'Denemarken', 'Duitsland', 'Estland', 'Finland', 'Frankrijk', 'Griekenland',
    'Hongarije', 'Ierland', 'Italië', 'Kroatië', 'Letland', 'Litouwen', 'Luxemburg', 'Malta', 'Nederland', 'Oostenrijk',
    'Polen', 'Portugal', 'Roemenië', 'Slovenië', 'Slowakije', 'Spanje', 'Tsjechië', 'Zweden',
].map(label => ({ value: label, label }))

const meta = {
    title: 'Form fields/FwSelect',
    component: FwSelect,
    tags: ['autodocs'],
    argTypes: {
        size: { control: 'inline-radio', options: ['md', 'lg'] },
        surface: { control: 'inline-radio', options: ['page', 'card'] },
    },
    args: {
        label: 'Eigenaarschap urenregistratie',
        modelValue: null,
        options: ownership,
        placeholder: 'Selecteer',
    },
    render: args => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwSelect },
            setup: () => ({ args, update: (value: FwSelectValue | null) => updateArgs({ modelValue: value }) }),
            template: '<div style="max-width: 20rem"><FwSelect v-bind="args" @update:model-value="update" /></div>',
        }
    },
} satisfies Meta<typeof FwSelect>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Chosen: Story = {
    args: { modelValue: 'agency' },
}

// Type to filter: case and accents don't count, so "cura" finds Curaçao.
export const Searchable: Story = {
    args: { label: 'Land', options: countries, searchable: true, noResultsLabel: 'Geen resultaten', placeholder: 'Zoek een land' },
}

export const HelperAndOptional: Story = {
    args: { label: 'Pool', optionalLabel: '(optioneel)', helperText: 'Alleen medewerkers uit deze pool zien de dienst.' },
}

export const WithError: Story = {
    args: { label: 'Functie', required: true, error: true, errorText: 'Kies een functie.' },
}

export const Clearable: Story = {
    args: { modelValue: 'client', clearable: true, clearLabel: 'Wissen' },
}

export const Disabled: Story = {
    args: { modelValue: 'client', disabled: true },
}

export const Large: Story = {
    args: { size: 'lg' },
}

/** As wide as the longest option, whichever is chosen: the field doesn't change width in a table row. */
export const FitOptions: Story = {
    args: { modelValue: 'client', fitOptions: true },
    decorators: [() => ({ template: '<div style="display: inline-block;"><story /></div>' })],
}

// Docs and mockups: v-model:open keeps the list open.
export const Open: Story = {
    args: { modelValue: 'client', open: true },
    render: args => ({
        components: { FwSelect },
        setup: () => ({ args }),
        template: '<div style="max-width: 20rem; min-height: 16rem"><FwSelect v-bind="args" /></div>',
    }),
}

// Options from the server: `search` asks for them, `loading` shows the spinner, `filter` off keeps the list as given.
export const ServerSearch: Story = {
    render: () => ({
        components: { FwSelect },
        setup() {
            const value = ref<FwSelectValue | null>(null)
            const options = ref<FwSelectOption[]>([])
            const loading = ref(false)
            let timer: ReturnType<typeof setTimeout> | undefined
            function search(query: string) {
                clearTimeout(timer)
                loading.value = true
                timer = setTimeout(() => {
                    options.value = countries.filter(option => option.label.toLowerCase().startsWith(query.toLowerCase()))
                    loading.value = false
                }, 600)
            }
            return { value, options, loading, search }
        },
        template: `
            <div style="max-width: 20rem">
                <FwSelect v-model="value" label="Land" searchable :filter="false" :options="options" :loading="loading"
                    loading-label="Laden…" no-results-label="Geen resultaten" placeholder="Typ om te zoeken" @search="search" />
            </div>
        `,
    }),
}

// Loading: the label, the field and the helper line in their real sizes, next to the real field.
export const Skeleton: Story = {
    render: () => ({
        components: { FwSelect },
        setup: () => ({ ownership }),
        template: `
            <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 16rem)); gap: 2rem; align-items: start">
                <FwSelect label="Pool" helper-text="Alleen deze pool ziet de dienst." :options="ownership" placeholder="Selecteer" />
                <FwSelect label="Pool" helper-text="Alleen deze pool ziet de dienst." :options="ownership" skeleton />
                <FwSelect label="Functie" size="lg" :options="ownership" placeholder="Selecteer" />
                <FwSelect label="Functie" size="lg" :options="ownership" skeleton />
            </div>
        `,
    }),
}

const LiveSelect = defineComponent({
    components: { FwSelect },
    inheritAttrs: false,
    props: { first: { type: String, default: null } },
    setup: props => ({ value: ref<FwSelectValue | null>(props.first) }),
    template: '<FwSelect v-bind="$attrs" v-model="value" />',
})

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwSelect, LiveSelect, SurfaceGrid },
        setup: () => ({ ownership, countries }),
        // Each field keeps its own value, so every one can be opened and changed.
        template: `
            <SurfaceGrid v-slot="{ surface }">
                <div style="display: flex; flex-direction: column; gap: 1rem; width: 100%; max-width: 18rem">
                    <LiveSelect label="Eigenaarschap" :surface="surface" :options="ownership" first="agency" />
                    <LiveSelect label="Land" :surface="surface" :options="countries" searchable placeholder="Zoek een land"
                        no-results-label="Geen resultaten" helper-text="Waar de medewerker woont." />
                    <LiveSelect label="Functie" :surface="surface" :options="ownership" required placeholder="Selecteer"
                        error error-text="Kies een functie." />
                    <LiveSelect label="Locatie" :surface="surface" :options="ownership" first="client" disabled />
                    <FwSelect label="Pool" :surface="surface" :options="ownership" skeleton />
                </div>
            </SurfaceGrid>
        `,
    }),
}
