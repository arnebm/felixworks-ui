import { defineComponent, ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwRating from './FwRating.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { FwRatingLabels, FwRatingValue } from './FwRating.types'
import type { Meta, StoryObj } from '@storybook/vue3-vite'

const labels: FwRatingLabels = { sad: 'Onvoldoende', neutral: 'Voldoende', happy: 'Goed' }

const meta = {
    title: 'Choice controls/FwRating',
    component: FwRating,
    tags: ['autodocs'],
    argTypes: {
        count: { control: 'inline-radio', options: [2, 3] },
        modelValue: { control: 'inline-radio', options: [null, 'sad', 'neutral', 'happy'] },
        size: { control: 'inline-radio', options: ['sm', 'md'] },
    },
    args: {
        modelValue: null,
        legend: 'Verzorging',
        labels,
        count: 3,
        size: 'md',
        disabled: false,
        readonly: false,
        required: false,
        emptyLabel: 'Niet beoordeeld',
    },
    // v-model: the Controls panel follows the faces.
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwRating },
            setup: () => ({ args, update: (modelValue: FwRatingValue | null) => updateArgs({ modelValue }) }),
            template: '<FwRating v-bind="args" @update:model-value="update" />',
        }
    },
} satisfies Meta<typeof FwRating>

export default meta
type Story = StoryObj<typeof meta>

// Nothing chosen yet. Hover a face to see it chosen; hover the chosen face to see it cleared.
export const Default: Story = {}

export const Chosen: Story = {
    args: { modelValue: 'happy' },
}

// Yes-or-no questions such as "Op tijd": sad and happy only.
export const TwoFaces: Story = {
    args: { legend: 'Op tijd', count: 2, modelValue: 'sad' },
}

// A face must stay chosen: clicking it again doesn't clear it.
export const Required: Story = {
    args: { modelValue: 'neutral', required: true },
}

// In a table row the column head names it: no legend, an aria-label instead.
export const WithoutLegend: Story = {
    args: { legend: '', ariaLabel: 'Houding', modelValue: 'happy' },
}

// Locked, e.g. after the list is delivered: the value stays visible.
export const Disabled: Story = {
    args: { modelValue: 'neutral', disabled: true },
}

// sm (16px faces in a 24px target) for tables, md (24px) for forms and modals.
export const Sizes: Story = {
    render: () => ({
        components: { FwRating },
        setup: () => ({ labels, a: ref<FwRatingValue | null>('happy'), b: ref<FwRatingValue | null>('happy') }),
        template: `
            <div style="display: flex; gap: 2rem; align-items: flex-start">
                <FwRating v-model="a" size="sm" legend="Klein (sm)" :labels="labels" />
                <FwRating v-model="b" legend="Normaal (md)" :labels="labels" />
            </div>
        `,
    }),
}

// Display only: the chosen face alone, an image read out as "Verzorging, Voldoende". Without a value, a dash.
export const ReadOnly: Story = {
    render: () => ({
        components: { FwRating },
        setup: () => ({ labels }),
        template: `
            <div style="display: flex; gap: 2rem; align-items: flex-start">
                <FwRating readonly legend="Op tijd" model-value="happy" :labels="labels" />
                <FwRating readonly legend="Verzorging" model-value="neutral" :labels="labels" />
                <FwRating readonly legend="Houding" model-value="sad" :labels="labels" />
                <FwRating readonly legend="Vaardigheid" :model-value="null" :labels="labels" empty-label="Niet beoordeeld" />
                <FwRating readonly size="sm" aria-label="Gemiddelde" model-value="happy" :labels="labels" />
            </div>
        `,
    }),
}

// The skeleton next to the real thing: the same size, so nothing jumps when the data arrives.
export const Skeleton: Story = {
    render: () => ({
        components: { FwRating },
        setup: () => ({ labels }),
        template: `
            <div style="display: grid; grid-template-columns: repeat(2, max-content); gap: 1.5rem 3rem; align-items: start">
                <FwRating legend="Verzorging" model-value="happy" :labels="labels" />
                <FwRating skeleton legend="Verzorging" :labels="labels" />
                <FwRating legend="Op tijd" :count="2" :labels="labels" />
                <FwRating skeleton legend="Op tijd" :count="2" :labels="labels" />
                <FwRating readonly legend="Houding" model-value="neutral" :labels="labels" />
                <FwRating skeleton readonly legend="Houding" :labels="labels" />
            </div>
        `,
    }),
}

// One rating with its own value, so every rating in the Themes grid can be clicked on its own.
const LiveRating = defineComponent({
    components: { FwRating },
    inheritAttrs: false,
    props: { initial: { type: String, default: null } },
    setup: props => ({ value: ref(props.initial as FwRatingValue | null) }),
    template: '<FwRating v-bind="$attrs" v-model="value" />',
})

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwRating, LiveRating, SurfaceGrid },
        setup: () => ({ labels }),
        template: `
            <SurfaceGrid>
                <div style="display: flex; flex-wrap: wrap; gap: 1.5rem">
                    <LiveRating legend="Op tijd" :count="2" initial="happy" :labels="labels" />
                    <LiveRating legend="Verzorging" initial="neutral" :labels="labels" />
                    <LiveRating legend="Houding" initial="sad" :labels="labels" />
                    <LiveRating legend="Vaardigheid" :labels="labels" />
                    <FwRating legend="Vergrendeld" model-value="happy" disabled :labels="labels" />
                    <FwRating readonly legend="Gemiddeld" model-value="neutral" :labels="labels" />
                    <FwRating skeleton legend="Laden" :labels="labels" />
                </div>
            </SurfaceGrid>
        `,
    }),
}
