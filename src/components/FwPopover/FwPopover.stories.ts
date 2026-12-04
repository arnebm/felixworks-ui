import { defineComponent, ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwButton from '../FwButton/FwButton.vue'
import FwPopover from './FwPopover.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import type { FwPopoverItem } from './FwPopover.types'

const items: FwPopoverItem[] = [
    { key: 'here', label: 'Aanwezig', icon: 'check-circle', heading: 'Aanwezigheid' },
    { key: 'ill', label: 'Ziek', icon: 'thermometer' },
    { key: 'away', label: 'Niet aanwezig', icon: 'prohibit', description: 'De medewerker krijgt een bericht' },
    { key: 'plan', label: 'Planning overnemen', icon: 'calendar-check', heading: 'Tijden' },
    { key: 'start', label: 'Starttijd instellen', icon: 'clock' },
    { key: 'locked', label: 'Uren goedkeuren', icon: 'lock', disabled: true },
    { key: 'delete', label: 'Verwijderen', icon: 'trash', danger: true, separator: true },
]

const placements = ['top', 'top-start', 'top-end', 'bottom', 'bottom-start', 'bottom-end', 'left', 'left-start', 'left-end', 'right', 'right-start', 'right-end']

// Room around the trigger, so an open panel fits inside the story and the docs page.
const stage = 'display: flex; justify-content: center; padding: 1rem 1rem 22rem'

const meta = {
    title: 'Overlays/FwPopover',
    component: FwPopover,
    tags: ['autodocs'],
    argTypes: {
        placement: { control: 'select', options: placements },
        trigger: { control: 'inline-radio', options: ['click', 'hover'] },
    },
    args: {
        ariaLabel: 'Acties',
        arrow: false,
        closeOnSelect: true,
        disabled: false,
        items,
        open: false,
        placement: 'bottom-start',
        trigger: 'click',
    },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwButton, FwPopover },
            setup: () => ({ args, stage, update: (open: boolean) => updateArgs({ open }) }),
            template: `
                <div :style="stage">
                    <FwPopover v-bind="args" @update:open="update">
                        <template #trigger><FwButton variant="secondary" icon-right="caret-down" label="Acties" /></template>
                    </FwPopover>
                </div>
            `,
        }
    },
} satisfies Meta<typeof FwPopover>

export default meta
type Story = StoryObj<typeof meta>

// A menu: headings start groups, a separator splits off the destructive row, a disabled row stays readable.
export const Menu: Story = {}

export const Open: Story = {
    args: { open: true },
}

export const WithArrow: Story = {
    args: { open: true, arrow: true, placement: 'bottom' },
}

// Free content: a small form. `close` from the slot closes the panel and returns the focus to the trigger.
export const FreeContent: Story = {
    args: { ariaLabel: 'Starttijd instellen', items: [], open: true },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwButton, FwPopover },
            setup: () => ({ args, stage, time: ref('09:00'), update: (open: boolean) => updateArgs({ open }) }),
            template: `
                <div :style="stage">
                    <FwPopover v-bind="args" @update:open="update">
                        <template #trigger><FwButton variant="tertiary" icon-left="clock" label="Starttijd instellen" /></template>
                        <template #default="{ close }">
                            <form style="display: flex; flex-direction: column; gap: 1rem; width: 15rem" @submit.prevent="close">
                                <label style="display: flex; flex-direction: column; gap: 0.25rem; font: var(--type-body-sm)">
                                    Starttijd
                                    <input v-model="time" type="time" class="form-control">
                                </label>
                                <FwButton type="submit" label="Toepassen" />
                            </form>
                        </template>
                    </FwPopover>
                </div>
            `,
        }
    },
}

// Hover (and keyboard focus) shows read-only information, the app's vue3-popper use: who is placed on a shift.
export const Hover: Story = {
    args: { trigger: 'hover', arrow: true, placement: 'top', items: [], ariaLabel: undefined },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwButton, FwPopover },
            setup: () => ({ args, update: (open: boolean) => updateArgs({ open }) }),
            template: `
                <div style="display: flex; justify-content: center; padding: 12rem 1rem 2rem">
                    <FwPopover v-bind="args" @update:open="update">
                        <template #trigger><FwButton variant="text" label="3 medewerkers ingepland" /></template>
                        <ul style="margin: 0; padding-left: 1.25rem">
                            <li>Jan de Vries</li>
                            <li>Sanne Bakker</li>
                            <li>Mohamed El Amrani</li>
                        </ul>
                    </FwPopover>
                </div>
            `,
        }
    },
}

export const Disabled: Story = {
    args: { disabled: true },
}

// Inside a container with overflow: hidden, near the bottom of the screen: the panel is fixed, so it isn't clipped,
// and it flips above the trigger when there is no room below.
export const Clipped: Story = {
    args: { open: true },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwButton, FwPopover },
            setup: () => ({ args, update: (open: boolean) => updateArgs({ open }) }),
            template: `
                <div style="display: flex; align-items: flex-end; height: 90vh">
                    <div style="height: 3.5rem; overflow: hidden; padding: 0.5rem; border: 1px dashed var(--color-border-default-strong); border-radius: var(--radius-md)">
                        <FwPopover v-bind="args" @update:open="update">
                            <template #trigger><FwButton variant="tertiary" label="Acties" /></template>
                        </FwPopover>
                    </div>
                </div>
            `,
        }
    },
}

// Each popover keeps its own open state, so every one can be clicked.
const LivePopover = defineComponent({
    components: { FwButton, FwPopover },
    inheritAttrs: false,
    props: { label: { type: String, default: 'Acties' }, startOpen: { type: Boolean, default: false } },
    setup: props => ({ open: ref(props.startOpen) }),
    template: `
        <FwPopover v-bind="$attrs" v-model:open="open">
            <template #trigger><FwButton variant="secondary" icon-right="caret-down" :label="label" /></template>
            <slot />
        </FwPopover>
    `,
})

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
// FwPopover never waits for data, so it has no skeleton.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { LivePopover, SurfaceGrid },
        setup: () => ({ items: items.slice(0, 3).concat(items.slice(-1)) }),
        template: `
            <SurfaceGrid>
                <template #default="{ surface }">
                    <div style="display: flex; gap: 1rem; height: 18rem; align-items: flex-start">
                        <LivePopover v-if="surface === 'page'" aria-label="Acties" :items="items" start-open />
                        <LivePopover v-else label="Info" trigger="hover" arrow placement="bottom-start" start-open>
                            Jan de Vries, Sanne Bakker
                        </LivePopover>
                    </div>
                </template>
            </SurfaceGrid>
        `,
    }),
}
