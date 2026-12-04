import { defineComponent, ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwTabToggle from './FwTabToggle.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Navigation/FwTabToggle',
    component: FwTabToggle,
    tags: ['autodocs'],
    argTypes: {
        layout: { control: 'inline-radio', options: ['fill', 'start'] },
    },
    args: {
        ariaLabel: 'Lijsten',
        layout: 'fill',
        modelValue: 'registered',
        options: [
            { value: 'registered', label: 'Aangemeld' },
            { value: 'unregistered', label: 'Afgemeld' },
        ],
    },
    render: args => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwTabToggle },
            setup: () => ({ args, update: (value: string) => updateArgs({ modelValue: value }) }),
            template: '<div style="max-width: 32rem"><FwTabToggle v-bind="args" @update:model-value="update" /></div>',
        }
    },
} satisfies Meta<typeof FwTabToggle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Start: Story = {
    args: {
        layout: 'start',
        modelValue: 'profile',
        options: [
            { value: 'profile', label: 'Profiel' },
            { value: 'documents', label: 'Documenten' },
            { value: 'rates', label: 'Tarieven' },
            { value: 'availability', label: 'Beschikbaarheid' },
        ],
    },
}

export const WithDisabled: Story = {
    args: {
        modelValue: 'registered',
        options: [
            { value: 'registered', label: 'Aangemeld' },
            { value: 'unregistered', label: 'Afgemeld' },
            { value: 'archive', label: 'Archief', disabled: true },
        ],
    },
}

// Loading: the track and a bar per tab, in the real height, so nothing jumps when the labels arrive.
export const Skeleton: Story = {
    args: { skeleton: true },
}

export const SkeletonStart: Story = {
    args: { ...Start.args, skeleton: true },
}

// Too narrow for its tabs: the start layout scrolls sideways and the selected tab scrolls into view.
export const Narrow: Story = {
    args: { ...Start.args },
    render: args => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwTabToggle },
            setup: () => ({ args, update: (value: string) => updateArgs({ modelValue: value }) }),
            template: '<div style="max-width: 14rem"><FwTabToggle v-bind="args" @update:model-value="update" /></div>',
        }
    },
}

// Tabs with their panels: each tab controls a role="tabpanel" that names itself after the tab.
export const WithPanels: Story = {
    args: {
        id: 'checkin',
        options: [
            { value: 'registered', label: 'Aangemeld', panelId: 'checkin-panel-registered' },
            { value: 'unregistered', label: 'Afgemeld', panelId: 'checkin-panel-unregistered' },
        ],
    },
    render: args => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwTabToggle },
            setup: () => ({ args, update: (value: string) => updateArgs({ modelValue: value }) }),
            template: `
                <div style="max-width: 32rem">
                    <FwTabToggle v-bind="args" @update:model-value="update" />
                    <section v-for="o in args.options" :id="o.panelId" :key="o.value" role="tabpanel"
                        :aria-labelledby="args.id + '-' + o.value" :hidden="o.value !== args.modelValue" style="padding: 1rem 0">
                        Panel: {{ o.label }}
                    </section>
                </div>
            `,
        }
    },
}

const LiveTabs = defineComponent({
    components: { FwTabToggle },
    inheritAttrs: false,
    props: { first: { type: String, default: '' } },
    setup: props => ({ selected: ref(props.first) }),
    template: '<FwTabToggle v-bind="$attrs" v-model="selected" />',
})

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwTabToggle, LiveTabs, SurfaceGrid },
        setup: () => ({
            fill: [{ value: 'a', label: 'Aangemeld' }, { value: 'b', label: 'Afgemeld' }],
            start: [{ value: 'p', label: 'Profiel' }, { value: 'd', label: 'Documenten' }, { value: 't', label: 'Tarieven' }],
        }),
        // Each bar keeps its own selection, so every one can be clicked.
        template: `
            <SurfaceGrid>
                <div style="display: flex; flex-direction: column; gap: 1rem; width: 100%; max-width: 18rem">
                    <LiveTabs aria-label="Lijsten" :options="fill" first="a" />
                    <LiveTabs aria-label="Secties" layout="start" :options="start" first="d" />
                    <FwTabToggle aria-label="Laden" :options="fill" skeleton />
                </div>
            </SurfaceGrid>
        `,
    }),
}
