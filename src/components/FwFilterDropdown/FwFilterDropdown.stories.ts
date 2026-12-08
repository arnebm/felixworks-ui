import { computed, defineComponent, ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwButton from '../FwButton/FwButton.vue'
import FwCheckboxGroup from '../FwCheckboxGroup/FwCheckboxGroup.vue'
import FwFilterDropdown from './FwFilterDropdown.vue'
import DurationFilterRecipe from '../../storybook/recipes/DurationFilterRecipe.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const durations = [
    { value: 'upTo4', label: 'Tot 4 weken' },
    { value: '4to8', label: '4 tot 8 weken' },
    { value: 'over8', label: 'Meer dan 8 weken' },
]

// Room under the button, so an open panel fits inside the story and the docs page.
const stage = 'display: flex; gap: 1rem; padding: 1rem 1rem 16rem'

// A filter with its own content: a checkbox list and Wissen. The dot follows whether anything is chosen.
const WeeksFilter = defineComponent({
    components: { FwButton, FwCheckboxGroup, FwFilterDropdown },
    props: {
        align: { type: String, default: 'start' },
        disabled: Boolean,
        startOpen: Boolean,
        startValue: { type: Array, default: () => [] },
        surface: { type: String, default: 'page' },
        variant: { type: String, default: 'secondary' },
    },
    setup: props => {
        const chosen = ref<string[]>([...props.startValue as string[]])
        return { chosen, durations, open: ref(props.startOpen), active: computed(() => chosen.value.length > 0) }
    },
    template: `
        <FwFilterDropdown v-model:open="open" label="Duur" active-label="Filter actief" :active="active"
            :align="align" :disabled="disabled" :surface="surface" :variant="variant">
            <template #default="{ close }">
                <div style="display: flex; flex-direction: column; gap: 0.75rem; width: 14rem">
                    <FwCheckboxGroup v-model="chosen" legend="Duur" :options="durations" />
                    <div style="display: flex; gap: 0.5rem; justify-content: flex-end">
                        <FwButton variant="text" size="sm" label="Wissen" :disabled="!active" @click="chosen = []" />
                        <FwButton size="sm" label="Klaar" @click="close" />
                    </div>
                </div>
            </template>
        </FwFilterDropdown>
    `,
})

const meta = {
    title: 'Forms/FwFilterDropdown',
    component: FwFilterDropdown,
    tags: ['autodocs'],
    argTypes: {
        align: { control: 'inline-radio', options: ['start', 'end'] },
        surface: { control: 'inline-radio', options: ['page', 'card'] },
        variant: { control: 'inline-radio', options: ['secondary', 'tertiary'] },
    },
    args: {
        active: false,
        activeLabel: 'Filter actief',
        align: 'start',
        disabled: false,
        label: 'Duur',
        open: false,
        skeleton: false,
        surface: 'page',
        variant: 'secondary',
    },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwCheckboxGroup, FwFilterDropdown },
            setup: () => ({ args, durations, stage, update: (open: boolean) => updateArgs({ open }) }),
            template: `
                <div :style="stage">
                    <FwFilterDropdown v-bind="args" @update:open="update">
                        <div style="width: 14rem">
                            <FwCheckboxGroup :model-value="['upTo4']" legend="Duur" :options="durations" />
                        </div>
                    </FwFilterDropdown>
                </div>
            `,
        }
    },
} satisfies Meta<typeof FwFilterDropdown>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

// A filter is applied: the dot on the button, "Filter actief" read out after the label.
export const Active: Story = {
    args: { active: true },
}

export const Open: Story = {
    args: { active: true, open: true },
}

// Live: choosing an option sets the dot, Wissen clears it, Klaar closes the panel and returns the focus.
export const Live: Story = {
    render: () => ({
        components: { WeeksFilter },
        setup: () => ({ stage }),
        template: '<div :style="stage"><WeeksFilter /></div>',
    }),
}

// Recipe (src/storybook/recipes/DurationFilterRecipe.vue): a duration filter in hours and minutes. Four FwInputs with a unit suffix, a summary
// as a polite status, Wissen and Klaar. The values are applied on change (blur or Enter), as FwInput applies min and max.
export const DurationRecipe: Story = {
    name: 'Recipe: duration',
    render: () => ({
        components: { DurationFilterRecipe },
        setup: () => ({ stage }),
        template: '<div :style="stage"><DurationFilterRecipe start-open /></div>',
    }),
}

// At the end of a toolbar the panel lines up with the button's end edge.
export const AlignEnd: Story = {
    args: { active: true, align: 'end', open: true },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwCheckboxGroup, FwFilterDropdown },
            setup: () => ({ args, durations, update: (open: boolean) => updateArgs({ open }) }),
            template: `
                <div style="display: flex; justify-content: flex-end; padding: 1rem 1rem 16rem">
                    <FwFilterDropdown v-bind="args" @update:open="update">
                        <div style="width: 14rem">
                            <FwCheckboxGroup :model-value="['upTo4']" legend="Duur" :options="durations" />
                        </div>
                    </FwFilterDropdown>
                </div>
            `,
        }
    },
}

export const Tertiary: Story = {
    args: { active: true, variant: 'tertiary' },
}

export const Disabled: Story = {
    args: { active: true, disabled: true },
}

export const Skeleton: Story = {
    args: { skeleton: true },
}

export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { WeeksFilter, FwFilterDropdown, SurfaceGrid },
        template: `
            <SurfaceGrid>
                <template #default="{ surface }">
                    <div v-if="surface === 'page'" style="display: flex; gap: 1rem; align-items: flex-start; height: 15rem">
                        <WeeksFilter :start-value="['upTo4']" start-open />
                        <WeeksFilter variant="tertiary" :start-value="['upTo4']" />
                    </div>
                    <div v-else style="display: flex; flex-wrap: wrap; gap: 1rem; align-items: flex-start">
                        <WeeksFilter surface="card" :start-value="['upTo4']" />
                        <WeeksFilter surface="card" />
                        <FwFilterDropdown skeleton />
                    </div>
                </template>
            </SurfaceGrid>
        `,
    }),
}
