import { defineComponent, reactive, ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwButton from '../FwButton/FwButton.vue'
import FwTimePicker from '../FwTimePicker/FwTimePicker.vue'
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

// Free content: anything the app puts in, here a note. `close` from the slot closes the panel and returns the focus.
export const FreeContent: Story = {
    args: { ariaLabel: 'Notitie', items: [], open: true },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwButton, FwPopover },
            setup: () => ({ args, stage, update: (open: boolean) => updateArgs({ open }) }),
            template: `
                <div :style="stage">
                    <FwPopover v-bind="args" @update:open="update">
                        <template #trigger><FwButton variant="tertiary" icon-left="note-pencil" label="Notitie" /></template>
                        <template #default="{ close }">
                            <p style="margin: 0 0 var(--space-3); max-width: 14rem">Komt een kwartier later door de trein.</p>
                            <FwButton size="sm" label="Sluiten" @click="close" />
                        </template>
                    </FwPopover>
                </div>
            `,
        }
    },
}

// The form layout (FW-870 Acties forms): a title, a description, the fields, then Annuleren and Toepassen.
// Enter in the field submits. The app closes the panel once the change is saved.
export const FormLayout: Story = {
    args: { ariaLabel: undefined, items: [], open: true, placement: 'bottom-start', title: 'Starttijd instellen', description: '3 medewerkers geselecteerd' },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwButton, FwPopover, FwTimePicker },
            setup: () => ({ args, stage, time: ref('09:00'), update: (open: boolean) => updateArgs({ open }) }),
            template: `
                <div :style="stage">
                    <FwPopover v-bind="args" @update:open="update" @submit="update(false)">
                        <template #trigger><FwButton variant="tertiary" icon-left="clock" label="Starttijd instellen" /></template>
                        <FwTimePicker v-model="time" label="Starttijd" surface="card" hours-label="Uren" minutes-label="Minuten" open-label="Kies een tijd" />
                        <template #actions="{ close }">
                            <FwButton variant="accent" label="Annuleren" @click="close" />
                            <FwButton type="submit" label="Toepassen" />
                        </template>
                    </FwPopover>
                </div>
            `,
        }
    },
}

// Inline: the panel in place and open, without trigger or positioning, for docs, previews and design canvases.
export const Inline: Story = {
    args: { ariaLabel: undefined, inline: true, items: [], title: 'Starttijd instellen', description: '3 medewerkers geselecteerd' },
    render: args => ({
        components: { FwButton, FwPopover, FwTimePicker },
        setup: () => ({ args, time: ref('09:00') }),
        template: `
            <FwPopover v-bind="args">
                <FwTimePicker v-model="time" label="Starttijd" surface="card" hours-label="Uren" minutes-label="Minuten" open-label="Kies een tijd" />
                <template #actions>
                    <FwButton variant="accent" label="Annuleren" />
                    <FwButton type="submit" label="Toepassen" />
                </template>
            </FwPopover>
        `,
    }),
}

// The form layout as a confirmation: no fields. Opening focuses Annuleren, the safe choice.
export const Confirmation: Story = {
    args: { ariaLabel: undefined, items: [], open: true, title: 'Ziek melden', description: '3 medewerkers krijgen de status Ziek.' },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwButton, FwPopover },
            setup: () => ({ args, stage, update: (open: boolean) => updateArgs({ open }) }),
            template: `
                <div :style="stage">
                    <FwPopover v-bind="args" @update:open="update" @submit="update(false)">
                        <template #trigger><FwButton variant="tertiary" icon-left="thermometer" label="Ziek" /></template>
                        <template #actions="{ close }">
                            <FwButton variant="accent" label="Annuleren" @click="close" />
                            <FwButton type="submit" label="Ziek melden" />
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
        components: { FwButton, FwPopover, FwTimePicker, LivePopover, SurfaceGrid },
        // Menus on the page, the form layout on the card (hover panels: the Hover story). Each form keeps its own state.
        setup: () => {
            const forms = reactive<Record<string, { open: boolean, time: string }>>({})
            const form = (key: string) => (forms[key] ??= { open: true, time: '09:00' })
            return { items: items.slice(0, 3).concat(items.slice(-1)), form }
        },
        template: `
            <SurfaceGrid>
                <template #default="{ surface, theme }">
                    <div style="display: flex; gap: 1rem; height: 19rem; align-items: flex-start">
                        <LivePopover v-if="surface === 'page'" aria-label="Acties" :items="items" start-open />
                        <FwPopover v-else v-model:open="form(theme).open" title="Starttijd instellen" description="3 medewerkers geselecteerd" @submit="form(theme).open = false">
                            <template #trigger><FwButton variant="tertiary" icon-left="clock" label="Starttijd" /></template>
                            <FwTimePicker v-model="form(theme).time" label="Starttijd" surface="card" hours-label="Uren" minutes-label="Minuten" open-label="Kies een tijd" />
                            <template #actions="{ close }">
                                <FwButton variant="accent" label="Annuleren" @click="close" />
                                <FwButton type="submit" label="Toepassen" />
                            </template>
                        </FwPopover>
                    </div>
                </template>
            </SurfaceGrid>
        `,
    }),
}
