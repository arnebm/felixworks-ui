import { defineComponent, ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwMultiSelect from './FwMultiSelect.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import type { FwMultiSelectOption, FwMultiSelectValue } from './FwMultiSelect.types'

const functions: FwMultiSelectOption[] = [
    { value: 'bar', label: 'Barmedewerker' },
    { value: 'host', label: 'Gastheer / gastvrouw' },
    { value: 'kitchen', label: 'Keukenhulp', description: 'Met HACCP-certificaat.' },
    { value: 'dish', label: 'Afwasser' },
    { value: 'security', label: 'Beveiliging', disabled: true },
]

const locations: FwMultiSelectOption[] = [
    { value: 1, label: 'Ahoy', group: 'Rotterdam' },
    { value: 2, label: 'Feyenoord', group: 'Rotterdam' },
    { value: 3, label: 'Maassilo', group: 'Rotterdam', disabled: true },
    { value: 4, label: 'Markthal', group: 'Rotterdam' },
    { value: 5, label: 'RAI', group: 'Amsterdam' },
    { value: 6, label: 'Ziggo Dome', group: 'Amsterdam' },
    { value: 7, label: 'Johan Cruijff ArenA', group: 'Amsterdam' },
    { value: 8, label: 'Jaarbeurs', group: 'Utrecht' },
    { value: 9, label: 'TivoliVredenburg', group: 'Utrecht' },
]

const countLabel = (count: number) => `${count} geselecteerd`
const removeLabel = (label: string) => `Verwijder ${label}`

const meta = {
    title: 'Form fields/FwMultiSelect',
    component: FwMultiSelect,
    tags: ['autodocs'],
    argTypes: {
        size: { control: 'inline-radio', options: ['md', 'lg'] },
        surface: { control: 'inline-radio', options: ['page', 'card'] },
    },
    args: {
        countLabel,
        label: 'Functies',
        modelValue: [],
        options: functions,
        placeholder: 'Selecteer',
    },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwMultiSelect },
            setup: () => ({ args, update: (value: FwMultiSelectValue[]) => updateArgs({ modelValue: value }) }),
            template: '<div style="max-width: 20rem; min-height: 22rem"><FwMultiSelect v-bind="args" @update:model-value="update" /></div>',
        }
    },
} satisfies Meta<typeof FwMultiSelect>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: { modelValue: ['kitchen', 'bar'], allLabel: 'Alle functies' },
}

export const SearchableWithGroups: Story = {
    args: {
        label: 'Locaties',
        modelValue: [1, 5],
        noResultsLabel: 'Geen resultaten',
        options: locations,
        searchable: true,
        searchLabel: 'Zoeken',
    },
}

export const SelectAll: Story = {
    args: { label: 'Locaties', modelValue: [1], options: locations, searchable: true, searchLabel: 'Zoeken', selectAllLabel: 'Alles selecteren', noResultsLabel: 'Geen resultaten' },
}

export const Chips: Story = {
    args: { label: 'Tags', chips: true, removeLabel, modelValue: ['bar', 'host', 'kitchen', 'dish'] },
}

export const Clearable: Story = {
    args: { modelValue: ['bar', 'host'], clearable: true, clearLabel: 'Wissen' },
}

export const Loading: Story = {
    args: { loading: true, loadingLabel: 'Laden…', open: true, searchable: true, searchLabel: 'Zoeken' },
}

export const WithError: Story = {
    args: { label: 'Vaardigheden', required: true, error: true, errorText: 'Kies minstens één vaardigheid.' },
}

export const Disabled: Story = {
    args: { modelValue: ['bar', 'host'], disabled: true },
}

export const CardSurface: Story = {
    args: { surface: 'card', chips: true, removeLabel, modelValue: ['bar', 'host'] },
    globals: { surface: 'card' },
}

export const Large: Story = {
    args: { size: 'lg', helperText: 'Alleen deze functies zien de dienst.' },
}

export const Skeleton: Story = {
    render: () => ({
        components: { FwMultiSelect },
        setup: () => ({ functions }),
        template: `
            <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 16rem)); gap: 2rem; align-items: start">
                <FwMultiSelect label="Functies" helper-text="Kies een of meer." :options="functions" placeholder="Selecteer" />
                <FwMultiSelect label="Functies" helper-text="Kies een of meer." :options="functions" skeleton />
                <FwMultiSelect label="Tags" size="lg" :options="functions" placeholder="Selecteer" />
                <FwMultiSelect label="Tags" size="lg" :options="functions" skeleton />
            </div>
        `,
    }),
}

const LiveMultiSelect = defineComponent({
    components: { FwMultiSelect },
    inheritAttrs: false,
    props: { first: { type: Array, default: () => [] } },
    setup: props => ({ value: ref([...props.first] as FwMultiSelectValue[]) }),
    template: '<FwMultiSelect v-bind="$attrs" v-model="value" />',
})

export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwMultiSelect, LiveMultiSelect, SurfaceGrid },
        setup: () => ({ countLabel, functions, locations, removeLabel }),
        template: `
            <SurfaceGrid v-slot="{ surface }">
                <div style="display: flex; flex-direction: column; gap: 1rem; width: 100%; max-width: 18rem">
                    <LiveMultiSelect label="Locaties" :surface="surface" :options="locations" :first="[1, 5]" searchable
                        search-label="Zoeken" select-all-label="Alles selecteren" no-results-label="Geen resultaten" :count-label="countLabel" />
                    <LiveMultiSelect label="Functies" :surface="surface" :options="functions" :first="['bar', 'host', 'kitchen']"
                        :count-label="countLabel" placeholder="Selecteer" />
                    <LiveMultiSelect label="Tags" :surface="surface" :options="functions" :first="['bar', 'host', 'kitchen', 'dish']" chips
                        :remove-label="removeLabel" :count-label="countLabel" />
                    <LiveMultiSelect label="Vaardigheden" :surface="surface" :options="functions" required placeholder="Selecteer"
                        error error-text="Kies minstens één vaardigheid." />
                    <LiveMultiSelect label="Pool" :surface="surface" :options="functions" :first="['bar']" disabled />
                    <FwMultiSelect label="Functies" :surface="surface" :options="functions" skeleton />
                </div>
            </SurfaceGrid>
        `,
    }),
}
