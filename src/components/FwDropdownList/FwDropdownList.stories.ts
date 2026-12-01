import { reactive } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwDropdownList from './FwDropdownList.vue'

import type { FwDropdownOption, FwDropdownValue } from './FwDropdownList.types'
import type { Meta, StoryObj } from '@storybook/vue3-vite'

const functions: FwDropdownOption[] = [
    { value: 1, label: 'Allround horeca medewerker' },
    { value: 2, label: 'Barmedewerker' },
    { value: 3, label: 'Afwasser' },
    { value: 4, label: 'Gastheer / gastvrouw' },
    { value: 5, label: 'Kok' },
]

const meta = {
    title: 'Selects & filters/FwDropdownList',
    component: FwDropdownList,
    tags: ['autodocs'],
    args: {
        options: functions,
        modelValue: [2],
        ariaLabel: 'Functies',
    },
    render: args => ({
        components: { FwDropdownList },
        setup: () => {
            const [, updateArgs] = useArgs()
            return { args, update: (value: FwDropdownValue[]) => updateArgs({ modelValue: value }) }
        },
        template: `
            <div style="width: 300px; box-shadow: var(--shadow-card); border-radius: 0 0 var(--radius-md) var(--radius-md);">
                <FwDropdownList v-bind="args" @update:model-value="update" />
            </div>
        `,
    }),
} satisfies Meta<typeof FwDropdownList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SelectAll: Story = {
    args: { selectAllLabel: 'Alles selecteren' },
}

export const WithSearch: Story = {
    args: { modelValue: [1, 3], searchPlaceholder: 'Zoeken...', noResultsLabel: 'Geen resultaten' },
}

export const NoResults: Story = {
    args: { query: 'xyz', noResultsLabel: 'Geen resultaten' },
}

export const DisabledOption: Story = {
    args: {
        selectAllLabel: 'Alles selecteren',
        options: functions.map(option => (option.value === 3 ? { ...option, disabled: true } : option)),
    },
}

export const Single: Story = {
    args: {
        single: true,
        modelValue: [2],
        activeIndex: 3,
        idPrefix: 'function',
        options: [
            { value: 1, label: 'Allround horeca medewerker', description: 'Bediening en bar' },
            { value: 2, label: 'Barmedewerker' },
            { value: 3, label: 'Afwasser', disabled: true },
            { value: 4, label: 'Gastheer / gastvrouw' },
            { value: 5, label: 'Kok', description: 'Zelfstandig werkend' },
        ],
    },
}

export const LongList: Story = {
    args: {
        searchPlaceholder: 'Zoeken...',
        selectAllLabel: 'Alles selecteren',
        options: Array.from({ length: 14 }, (_, index) => ({ value: index, label: `Werkplek ${index + 1}` })),
        modelValue: [],
    },
}

export const Themes: Story = {
    render: args => ({
        components: { FwDropdownList },
        setup: () => ({ args, themes: ['beige', 'blue'], selected: reactive({ beige: [2], blue: [1, 3] }) }),
        template: `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div
                    v-for="theme in themes"
                    :key="theme"
                    :data-theme="theme"
                    style="display: grid; gap: 1.5rem; align-content: start; padding: 1.5rem; background: var(--surface-page);"
                >
                    <FwDropdownList
                        v-model="selected[theme]"
                        :options="args.options"
                        select-all-label="Alles selecteren"
                        search-placeholder="Zoeken..."
                        aria-label="Functies"
                    />
                    <FwDropdownList :options="args.options" :model-value="[4]" single :active-index="1" aria-label="Functie" />
                </div>
            </div>
        `,
    }),
}
