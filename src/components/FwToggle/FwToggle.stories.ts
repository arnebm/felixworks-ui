import { defineComponent, ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwToggle from './FwToggle.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Choice controls/FwToggle',
    component: FwToggle,
    tags: ['autodocs'],
    argTypes: {
        layout: { control: 'inline-radio', options: ['inline', 'between', 'stacked'] },
    },
    args: {
        modelValue: false,
        label: 'Reistijd meetellen',
        description: '',
        disabled: false,
        error: false,
        errorText: '',
        layout: 'inline',
        loading: false,
        loadingLabel: 'Bezig met opslaan',
    },
    // v-model: the Controls panel follows the switch.
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwToggle },
            setup: () => ({ args, update: (modelValue: boolean) => updateArgs({ modelValue }) }),
            template: '<FwToggle v-bind="args" @update:model-value="update" />',
        }
    },
} satisfies Meta<typeof FwToggle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const On: Story = {
    args: { modelValue: true },
}

export const WithDescription: Story = {
    args: { modelValue: true, description: 'Telt de reistijd mee in de gewerkte uren.' },
}

export const Between: Story = {
    args: { layout: 'between', label: 'Meldingen', description: 'Per e-mail bij nieuwe shifts.', modelValue: true },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwToggle },
            setup: () => ({ args, update: (modelValue: boolean) => updateArgs({ modelValue }) }),
            template: '<div style="max-width: 28rem;"><FwToggle v-bind="args" @update:model-value="update" /></div>',
        }
    },
}

export const Stacked: Story = {
    args: { layout: 'stacked', label: 'Zichtbaar voor uitzendbureaus', modelValue: true },
}

export const Loading: Story = {
    args: { modelValue: true, loading: true, label: 'Opslaan' },
}

export const Invalid: Story = {
    args: { label: 'Ik ga akkoord', error: true, errorText: 'Je moet akkoord gaan om door te gaan.' },
}

export const InvalidOn: Story = {
    args: { modelValue: true, label: 'Automatisch goedkeuren', error: true, errorText: 'Kan niet aan zonder vaste tarieven.' },
}

export const Disabled: Story = {
    args: { modelValue: true, disabled: true, label: 'Uitgeschakeld' },
}

export const WithoutLabel: Story = {
    args: { label: '', ariaLabel: 'Gefactureerd' },
}

// One switch with its own state, so every switch in the Themes grid can be clicked on its own.
const LiveToggle = defineComponent({
    components: { FwToggle },
    inheritAttrs: false,
    props: { initial: { type: Boolean, default: false } },
    setup: props => ({ on: ref(props.initial) }),
    template: '<FwToggle v-bind="$attrs" v-model="on" />',
})

// The skeleton next to the real thing: the same height, so nothing jumps when the data arrives.
export const Skeleton: Story = {
    render: () => ({
        components: { FwToggle },
        template: `
            <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 20rem)); gap: 0 2rem; align-items: start">
                <FwToggle label="Reistijd meetellen" />
                <FwToggle skeleton label="Reistijd meetellen" />
                <FwToggle layout="between" label="Meldingen" description="Per e-mail bij nieuwe shifts." />
                <FwToggle skeleton layout="between" label="Meldingen" description="Per e-mail bij nieuwe shifts." />
                <FwToggle layout="stacked" label="Zichtbaar voor uitzendbureaus" />
                <FwToggle skeleton layout="stacked" label="Zichtbaar voor uitzendbureaus" />
            </div>
        `,
    }),
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { LiveToggle, SurfaceGrid },
        template: `
            <SurfaceGrid>
                <LiveToggle label="Reistijd meetellen" />
                <LiveToggle label="Meldingen" initial />
                <LiveToggle label="Bezig" initial loading loading-label="Bezig met opslaan" />
                <LiveToggle label="Ik ga akkoord" error error-text="Je moet akkoord gaan." />
                <LiveToggle label="Automatisch goedkeuren" initial error error-text="Kan niet aan zonder vaste tarieven." />
                <LiveToggle label="Uitgeschakeld" initial disabled />
                <LiveToggle label="Laden" skeleton />
            </SurfaceGrid>
        `,
    }),
}
