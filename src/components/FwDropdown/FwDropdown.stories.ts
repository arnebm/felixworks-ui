import { reactive } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwDropdown from './FwDropdown.vue'

import type { FwDropdownOption } from './FwDropdown.types'
import type { Meta, StoryObj } from '@storybook/vue3-vite'

const ownership: FwDropdownOption[] = [
    { value: 'client', label: 'Klant voert uren in' },
    { value: 'agency', label: 'Uitzendbureau voert uren in', description: 'De klant keurt de uren goed of af.' },
    { value: 'first', label: 'Wie het eerst komt, het eerst maalt' },
    { value: 'none', label: 'Niemand', disabled: true },
]

const meta = {
    title: 'Forms/FwDropdown',
    component: FwDropdown,
    tags: ['autodocs'],
    args: {
        options: ownership,
        modelValue: null,
        open: false,
        placeholder: 'Selecteer',
        ariaLabel: 'Eigenaarschap urenregistratie',
    },
    // useArgs is a Storybook hook: call it in the render function, not in Vue's setup(), or the docs page breaks.
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwDropdown },
            setup: () => ({
                args,
                updateValue: (modelValue: number | string | null) => updateArgs({ modelValue }),
                updateOpen: (open: boolean) => updateArgs({ open }),
            }),
            template: `
            <div style="width: 300px; padding-bottom: 240px;">
                <FwDropdown v-bind="args" @update:model-value="updateValue" @update:open="updateOpen" />
            </div>
        `,
        }
    },
} satisfies Meta<typeof FwDropdown>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Selected: Story = {
    args: { modelValue: 'client' },
}

export const Open: Story = {
    args: { modelValue: 'agency', open: true },
}

export const OnCard: Story = {
    args: { surface: 'card' },
    render: args => ({
        components: { FwDropdown },
        setup: () => ({ args, state: reactive({ value: null as number | string | null, open: false }) }),
        template: `
            <div style="width: 300px; padding: var(--space-4); padding-bottom: 240px; border-radius: var(--radius-md); background: var(--color-bg-card);">
                <FwDropdown v-bind="args" v-model="state.value" v-model:open="state.open" />
            </div>
        `,
    }),
}

export const Disabled: Story = {
    args: { disabled: true, modelValue: 'client' },
}

export const LongList: Story = {
    args: {
        options: Array.from({ length: 24 }, (_, index) => ({ value: index + 1, label: `Werkplek ${index + 1}` })),
        modelValue: 18,
        open: true,
        placeholder: 'Kies een werkplek',
        ariaLabel: 'Werkplek',
    },
    render: args => ({
        components: { FwDropdown },
        setup: () => ({ args }),
        template: `
            <div style="width: 300px; padding-bottom: 440px;">
                <FwDropdown v-bind="args" />
            </div>
        `,
    }),
}

export const Themes: Story = {
    render: args => ({
        components: { FwDropdown },
        setup: () => {
            const state = reactive({
                page: 'client' as number | string | null,
                card: null as number | string | null,
                blue: 'agency' as number | string | null,
                open: 'page' as string | null,
            })
            const panels = [
                { key: 'page', theme: 'light', title: 'Beige wall', surface: 'page', bg: 'var(--color-bg-page)' },
                { key: 'card', theme: 'light', title: 'White card · surface="card"', surface: 'card', bg: 'var(--color-bg-card)' },
                { key: 'blue', theme: 'dark', title: 'Blue wall', surface: 'page', bg: 'var(--color-bg-page)' },
            ] as const
            const setOpen = (key: string, open: boolean) => {
                if (open) state.open = key
                else if (state.open === key) state.open = null
            }
            return { args, state, panels, setOpen }
        },
        template: `
            <div style="display: flex; flex-wrap: wrap; gap: var(--space-4); align-items: flex-start; padding-bottom: 240px;">
                <div
                    v-for="panel in panels"
                    :key="panel.key"
                    :data-theme="panel.theme"
                    :style="{ width: '300px', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', background: panel.bg, color: 'var(--color-text-default)' }"
                >
                    <p style="margin: 0 0 var(--space-2); font: var(--text-type-caption); font-weight: 500;">{{ panel.title }}</p>
                    <FwDropdown
                        v-bind="args"
                        :id="'dd-' + panel.key"
                        v-model="state[panel.key]"
                        :open="state.open === panel.key"
                        :surface="panel.surface"
                        @update:open="setOpen(panel.key, $event)"
                    />
                </div>
            </div>
        `,
    }),
}
