import FwTooltip from './FwTooltip.vue'
import FwButton from '../FwButton/FwButton.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Status & data/FwTooltip',
    component: FwTooltip,
    tags: ['autodocs'],
    argTypes: {
        icon: { control: 'inline-radio', options: [undefined, 'info', 'question'] },
        placement: { control: 'inline-radio', options: ['top', 'bottom'] },
        size: { control: 'inline-radio', options: ['md', 'sm'] },
    },
    args: {
        text: 'Deze uren moet jij nog invullen en opsturen.',
        icon: 'question',
        label: 'Uitleg over Te verwerken',
        placement: 'top',
        size: 'md',
        delay: 120,
        open: false,
        truncate: false,
    },
    render: args => ({
        components: { FwTooltip },
        setup: () => ({ args }),
        template: '<div style="padding: 6rem 2rem 2rem;"><FwTooltip v-bind="args" /></div>',
    }),
} satisfies Meta<typeof FwTooltip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Open: Story = {
    args: { open: true },
}

export const Bottom: Story = {
    args: { open: true, placement: 'bottom' },
    render: args => ({
        components: { FwTooltip },
        setup: () => ({ args }),
        template: '<div style="padding: 2rem 2rem 8rem;"><FwTooltip v-bind="args" /></div>',
    }),
}

export const InfoNextToText: Story = {
    args: { icon: 'info', size: 'sm', label: 'Meer informatie', text: 'Het uurtarief zonder toeslagen en btw.', placement: 'bottom' },
    render: args => ({
        components: { FwTooltip },
        setup: () => ({ args }),
        template: `
            <div style="padding: 2rem 2rem 8rem; display: flex; gap: var(--space-1); align-items: center; font: var(--type-label-sm);">
                Uurtarief <FwTooltip v-bind="args" />
            </div>
        `,
    }),
}

export const ButtonTrigger: Story = {
    args: { icon: undefined, text: 'Uren opsturen', placement: 'bottom' },
    render: args => ({
        components: { FwButton, FwTooltip },
        setup: () => ({ args }),
        template: `
            <div style="padding: 2rem 2rem 8rem;">
                <FwTooltip v-bind="args">
                    <FwButton variant="text" icon-left="paper-plane-tilt" aria-label="Uren opsturen" />
                </FwTooltip>
            </div>
        `,
    }),
}

export const StatusIconTrigger: Story = {
    args: { icon: undefined, text: 'Goedgekeurd door de klant op 3 december.' },
    render: args => ({
        components: { FwIcon, FwTooltip },
        setup: () => ({ args }),
        template: `
            <div style="padding: 6rem 2rem 2rem;">
                <FwTooltip v-bind="args">
                    <FwIcon name="check-circle" weight="fill" label="Goedgekeurd" />
                </FwTooltip>
            </div>
        `,
    }),
}

export const RichContent: Story = {
    args: { icon: 'info', label: 'Meer informatie', open: true },
    render: args => ({
        components: { FwTooltip },
        setup: () => ({ args }),
        template: `
            <div style="padding: 9rem 2rem 2rem;">
                <FwTooltip v-bind="args">
                    <template #content>
                        <strong>Te verwerken</strong><br>
                        Uren die zijn ingevuld maar nog niet zijn opgestuurd naar het uitzendbureau.
                    </template>
                </FwTooltip>
            </div>
        `,
    }),
}

export const Truncated: Story = {
    args: { icon: undefined, text: '', truncate: true },
    render: args => ({
        components: { FwTooltip },
        setup: () => ({ args }),
        template: `
            <div style="padding: 6rem 2rem 2rem; display: grid; gap: var(--space-3); width: 12rem;">
                <FwTooltip v-bind="args">AenF Horeca Uitzendbureau Amsterdam</FwTooltip>
                <FwTooltip v-bind="args">Kort</FwTooltip>
            </div>
        `,
    }),
}

export const AtTheScreenEdge: Story = {
    args: { open: true, text: 'Schuift mee naar binnen en houdt de pijl onder het icoon.' },
    render: args => ({
        components: { FwTooltip },
        setup: () => ({ args }),
        template: '<div style="padding-top: 0.5rem;"><FwTooltip v-bind="args" /></div>',
    }),
}

export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwButton, FwTooltip, SurfaceGrid },
        template: `
            <SurfaceGrid>
                <div style="display: flex; gap: var(--space-6); align-items: center; padding-top: 5rem;">
                    <FwTooltip icon="question" label="Uitleg" text="Nog opsturen" open />
                    <FwTooltip icon="info" size="sm" label="Meer informatie" text="Hover of focus" />
                    <FwTooltip text="Uren opsturen">
                        <FwButton variant="text" icon-left="paper-plane-tilt" aria-label="Uren opsturen" />
                    </FwTooltip>
                </div>
            </SurfaceGrid>
        `,
    }),
}
