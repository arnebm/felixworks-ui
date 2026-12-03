import FwIcon from './FwIcon.vue'
import { themes } from '../../tokens'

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

// One panel per theme in src/tokens; a single panel while the design system has no themes.
const themeIds = Object.keys(themes)

export const Themes: Story = {
    render: args => ({
        components: { FwIcon },
        setup: () => ({ args, themes: themeIds.length ? themeIds : [undefined] }),
        template: `
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 1rem;">
                <div
                    v-for="theme in themes"
                    :key="theme ?? 'default'"
                    :data-theme="theme"
                    style="display: flex; gap: 1rem; padding: 1.5rem;"
                >
                    <FwIcon v-bind="args" />
                    <FwIcon v-bind="args" name="magnifying-glass" />
                    <FwIcon v-bind="args" name="check" weight="bold" />
                </div>
            </div>
        `,
    }),
}
