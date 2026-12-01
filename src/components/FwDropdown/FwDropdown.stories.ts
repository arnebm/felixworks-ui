import { onMounted, reactive, useTemplateRef } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwDropdown from './FwDropdown.vue'

import type { RadioOption } from './FwDropdown.types'
import type { Meta, StoryObj } from '@storybook/vue3-vite'

const locations: RadioOption[] = [
    { id: 1, label: 'Amsterdam Centrum', value: 'ams-centrum' },
    { id: 2, label: 'Amsterdam Zuid', value: 'ams-zuid', description: '(2 diensten open)' },
    { id: 3, label: 'Rotterdam', value: 'rotterdam' },
    { id: 4, label: 'Utrecht', value: 'utrecht', disabled: true },
    { id: 5, label: 'Den Haag', value: 'den-haag' },
]

const meta = {
    title: 'Forms/FwDropdown',
    component: FwDropdown,
    tags: ['autodocs'],
    args: {
        options: locations,
        modelValue: null,
        placeholder: 'Kies een locatie',
        loadingLabel: 'Laden',
    },
    render: args => ({
        components: { FwDropdown },
        setup: () => {
            const [, updateArgs] = useArgs()
            return { args, update: (value: RadioOption | null) => updateArgs({ modelValue: value }) }
        },
        template: `
            <div style="width: 320px; padding-bottom: 260px;">
                <FwDropdown v-bind="args" @update:model-value="update" />
            </div>
        `,
    }),
} satisfies Meta<typeof FwDropdown>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Selected: Story = {
    args: { modelValue: locations[1] },
}

export const Open: Story = {
    args: { modelValue: locations[1] },
    render: args => ({
        components: { FwDropdown },
        setup: () => {
            const dropdown = useTemplateRef<InstanceType<typeof FwDropdown>>('dropdown')
            onMounted(() => dropdown.value?.open())
            return { args }
        },
        template: `
            <div style="width: 320px; padding-bottom: 260px;">
                <FwDropdown ref="dropdown" v-bind="args" />
            </div>
        `,
    }),
}

export const Loading: Story = {
    args: { options: [], loading: true, placeholder: 'Locaties laden' },
}

export const LoadingMore: Story = {
    args: { loading: true },
}

export const Disabled: Story = {
    args: { disabled: true, modelValue: locations[0] },
}

export const BeigeOnCard: Story = {
    args: { beige: true },
    render: args => ({
        components: { FwDropdown },
        setup: () => ({ args, selected: reactive({ value: null as RadioOption | null }) }),
        template: `
            <div style="width: 352px; padding: var(--space-4); padding-bottom: 260px; border-radius: var(--radius-md); background: var(--color-bg-menu);">
                <FwDropdown v-bind="args" v-model="selected.value" />
            </div>
        `,
    }),
}

export const LongList: Story = {
    args: {
        options: Array.from({ length: 24 }, (_, index) => ({ id: index + 1, label: `Werkplek ${index + 1}`, value: index + 1 })),
        placeholder: 'Kies een werkplek',
    },
    render: args => ({
        components: { FwDropdown },
        setup: () => {
            const dropdown = useTemplateRef<InstanceType<typeof FwDropdown>>('dropdown')
            onMounted(() => dropdown.value?.open())
            return { args }
        },
        template: `
            <div style="width: 320px; padding-bottom: 440px;">
                <FwDropdown ref="dropdown" v-bind="args" />
            </div>
        `,
    }),
}

export const CustomTrigger: Story = {
    render: args => ({
        components: { FwDropdown },
        setup: () => ({ args, selected: reactive({ value: locations[2] as RadioOption | null }) }),
        template: `
            <div style="width: 320px; padding-bottom: 260px;">
                <FwDropdown v-bind="args" v-model="selected.value">
                    <template #default="{ selected }">
                        <span>Locatie: <strong>{{ selected ? selected.label : '—' }}</strong></span>
                    </template>
                </FwDropdown>
            </div>
        `,
    }),
}

export const Themes: Story = {
    render: args => ({
        components: { FwDropdown },
        setup: () => {
            const selected = reactive<Record<string, RadioOption | null>>({ light: locations[1], dark: locations[1], lightEmpty: null, darkEmpty: null })
            return { args, themes: ['light', 'dark'], selected }
        },
        template: `
            <div style="display: grid; grid-template-columns: 1fr 1fr;">
                <div
                    v-for="theme in themes"
                    :key="theme"
                    :data-theme="theme"
                    style="display: grid; gap: var(--space-4); align-content: start; min-height: 520px; padding: var(--space-8); background: var(--color-bg-page); color: var(--color-text-default);"
                >
                    <FwDropdown v-bind="args" :id="theme + '-selected'" v-model="selected[theme]" />
                    <FwDropdown v-bind="args" :id="theme + '-empty'" v-model="selected[theme + 'Empty']" />
                    <FwDropdown v-bind="args" :id="theme + '-loading'" :options="[]" loading placeholder="Locaties laden" :model-value="null" />
                    <FwDropdown v-bind="args" :id="theme + '-disabled'" disabled :model-value="args.options[0]" />
                </div>
            </div>
        `,
    }),
}
