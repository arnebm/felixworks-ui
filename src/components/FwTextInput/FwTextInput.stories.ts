import { reactive } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwTextInput from './FwTextInput.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Forms/FwTextInput',
    component: FwTextInput,
    tags: ['autodocs'],
    args: {
        modelValue: '',
        label: 'Naam',
        placeholder: 'Bijv. Jan de Vries',
        type: 'text',
        required: false,
        disabled: false,
        error: false,
        confirmed: false,
        surface: 'page',
    },
    // useArgs is a Storybook hook: call it in the render function, not in Vue's setup(), or the docs page breaks.
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwTextInput },
            setup: () => ({
                args,
                updateValue: (modelValue: number | string) => updateArgs({ modelValue }),
            }),
            template: `
            <div style="width: 300px;">
                <FwTextInput v-bind="args" @update:model-value="updateValue" />
            </div>
        `,
        }
    },
} satisfies Meta<typeof FwTextInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Required: Story = {
    args: { required: true },
}

export const Error: Story = {
    args: { label: 'E-mailadres', type: 'email', modelValue: 'jan@', required: true, error: true },
}

export const Confirmed: Story = {
    args: { label: 'Uurtarief', type: 'number', modelValue: '42.50', confirmed: true },
}

export const Search: Story = {
    args: {
        label: '',
        ariaLabel: 'Zoeken',
        type: 'search',
        placeholder: 'Zoeken',
        modelValue: 'Utrecht',
        clearLabel: 'Zoekterm wissen',
    },
}

export const Password: Story = {
    args: {
        label: 'Wachtwoord',
        type: 'password',
        placeholder: '',
        modelValue: 'Geheim-2026!',
        showPasswordLabel: 'Wachtwoord tonen',
        hidePasswordLabel: 'Wachtwoord verbergen',
    },
}

export const Disabled: Story = {
    args: { label: 'Klantnummer', modelValue: 'K-10293', disabled: true },
}

export const Themes: Story = {
    render: () => ({
        components: { FwTextInput },
        setup: () => {
            const values = () => reactive({ name: '', rate: '42.50', email: 'jan@', search: 'Utrecht', pw: 'Geheim-2026!', off: 'K-10293' })
            const panels = [
                { key: 'page', theme: 'light', title: 'Beige wall', surface: 'page', bg: 'var(--color-bg-page)', v: values() },
                { key: 'card', theme: 'light', title: 'White card · surface="card"', surface: 'card', bg: 'var(--color-bg-card)', v: values() },
                { key: 'blue', theme: 'dark', title: 'Blue wall', surface: 'page', bg: 'var(--color-bg-page)', v: values() },
            ] as const
            return { panels }
        },
        template: `
            <div style="display: flex; flex-wrap: wrap; gap: var(--space-4); align-items: flex-start;">
                <div
                    v-for="p in panels"
                    :key="p.key"
                    :data-theme="p.theme"
                    :style="{ width: '300px', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', background: p.bg, color: 'var(--color-text-default)' }"
                >
                    <p style="margin: 0; font: var(--text-type-caption); font-weight: 500;">{{ p.title }}</p>
                    <FwTextInput :id="p.key + '-name'" v-model="p.v.name" label="Naam" placeholder="Bijv. Jan de Vries" :surface="p.surface" required />
                    <FwTextInput :id="p.key + '-rate'" v-model="p.v.rate" label="Uurtarief" type="number" inputmode="decimal" :surface="p.surface" confirmed />
                    <FwTextInput :id="p.key + '-email'" v-model="p.v.email" label="E-mailadres" type="email" :surface="p.surface" required error />
                    <FwTextInput :id="p.key + '-search'" v-model="p.v.search" type="search" aria-label="Zoeken" placeholder="Zoeken" clear-label="Zoekterm wissen" :surface="p.surface" />
                    <FwTextInput :id="p.key + '-pw'" v-model="p.v.pw" label="Wachtwoord" type="password" show-password-label="Wachtwoord tonen" hide-password-label="Wachtwoord verbergen" :surface="p.surface" />
                    <FwTextInput :id="p.key + '-off'" v-model="p.v.off" label="Klantnummer" :surface="p.surface" disabled />
                </div>
            </div>
        `,
    }),
}
