import FwButton from '../FwButton/FwButton.vue'
import FwDivider from '../FwDivider/FwDivider.vue'
import FwSettingRow from './FwSettingRow.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const stack = '<component is="style">.story-stack{display:flex;flex-direction:column;gap:var(--space-4);max-width:520px}</component>'

// A settings block as on the client settings page: rows, an empty one, a text button, a divider and a title row with a note.
const block = `
    <div class="story-stack">
        <FwSettingRow variant="title" label="013 Tilburg" :heading-level="2" action-label="013 Tilburg bewerken" />
        <FwSettingRow label="Factuuradres" value="Ringbaan West 12, 5038 KD Tilburg, Nederland" />
        <FwSettingRow label="Factuur e-mail" value="facturen.administratie@013poppodium.nl" />
        <FwSettingRow label="Contactpersoon bureau" />
        <FwSettingRow label="Toeslagen"><FwButton variant="text" label="Toeslagen beheren" /></FwSettingRow>
        <FwDivider />
        <FwSettingRow variant="title" label="Reiskosten" action-label="Reiskosten bewerken" note="Reiskosten overnemen van klant instellingen" />
    </div>`

const meta = {
    title: 'Status & data/FwSettingRow',
    component: FwSettingRow,
    tags: ['autodocs'],
    globals: { surface: 'card' },
    args: {
        actionIcon: 'pencil-simple',
        actionLabel: 'Reiskosten bewerken',
        emptyValue: '-',
        headingLevel: 3,
        label: 'Factuuradres',
        note: undefined,
        skeleton: false,
        value: 'Ringbaan West 12, 5038 KD Tilburg',
        variant: 'row',
    },
    render: args => ({
        components: { FwSettingRow },
        setup: () => ({ args }),
        template: '<div style="max-width: 520px"><FwSettingRow v-bind="args" /></div>',
    }),
} satisfies Meta<typeof FwSettingRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = {
    args: { label: 'Contactpersoon bureau', value: undefined },
}

export const LongValue: Story = {
    args: { label: 'Factuur e-mail', value: 'facturen.administratie.en.boekhouding@013poppodium-tilburg.nl' },
}

export const ValueAsComponent: Story = {
    args: { label: 'Toeslagen' },
    render: args => ({
        components: { FwButton, FwSettingRow },
        setup: () => ({ args }),
        template: '<div style="max-width: 520px"><FwSettingRow v-bind="args"><FwButton variant="text" label="Toeslagen beheren" /></FwSettingRow></div>',
    }),
}

export const Title: Story = {
    args: { label: 'Reiskosten', variant: 'title' },
}

export const TitleWithNote: Story = {
    args: { label: 'Reiskosten', note: 'Reiskosten overnemen van klant instellingen', variant: 'title' },
}

export const SettingsBlock: Story = {
    render: () => ({
        components: { FwButton, FwDivider, FwSettingRow },
        template: `${stack}${block}`,
    }),
}

export const Skeleton: Story = {
    render: () => ({
        components: { FwSettingRow },
        template: `${stack}
            <div class="story-stack">
                <FwSettingRow variant="title" label="013 Tilburg" action-label="Bewerken" skeleton />
                <FwSettingRow label="Factuuradres" skeleton />
                <FwSettingRow label="Factuur e-mail" skeleton />
            </div>`,
    }),
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwButton, FwDivider, FwSettingRow, SurfaceGrid },
        template: `
            ${stack}
            <SurfaceGrid>
                ${block}
                <div class="story-stack">
                    <FwSettingRow variant="title" label="013 Tilburg" action-label="Bewerken" skeleton />
                    <FwSettingRow label="Factuuradres" skeleton />
                </div>
            </SurfaceGrid>
        `,
    }),
}
