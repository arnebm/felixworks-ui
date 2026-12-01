import FwIcon from './FwIcon.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Foundations/FwIcon',
    component: FwIcon,
    tags: ['autodocs'],
    args: {
        name: 'calendar-blank',
        size: 'md',
        weight: 'regular',
    },
} satisfies Meta<typeof FwIcon>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Sizes: Story = {
    render: args => ({
        components: { FwIcon },
        setup: () => ({ args }),
        template: `
            <div style="display: flex; gap: 1rem; align-items: center;">
                <FwIcon v-bind="args" size="sm" />
                <FwIcon v-bind="args" size="md" />
                <FwIcon v-bind="args" :size="32" />
            </div>
        `,
    }),
}

export const Weights: Story = {
    render: args => ({
        components: { FwIcon },
        setup: () => ({ args }),
        template: `
            <div style="display: flex; gap: 1rem; align-items: center;">
                <FwIcon v-bind="args" name="caret-down" weight="regular" />
                <FwIcon v-bind="args" name="caret-down" weight="bold" />
                <FwIcon v-bind="args" name="caret-down" weight="fill" />
            </div>
        `,
    }),
}

export const WithLabel: Story = {
    args: { name: 'info', label: 'More information' },
}

export const Themes: Story = {
    render: args => ({
        components: { FwIcon },
        setup: () => ({ args, themes: ['light', 'dark'] }),
        template: `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div
                    v-for="theme in themes"
                    :key="theme"
                    :data-theme="theme"
                    style="display: flex; gap: 1rem; padding: 1.5rem; background: var(--color-bg-page); color: var(--color-text-default);"
                >
                    <FwIcon v-bind="args" />
                    <FwIcon v-bind="args" name="magnifying-glass" />
                    <FwIcon v-bind="args" name="check" weight="bold" />
                </div>
            </div>
        `,
    }),
}
