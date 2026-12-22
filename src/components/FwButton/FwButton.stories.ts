import FwButton from './FwButton.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { FwButtonVariant } from './FwButton.types'
import type { Meta, StoryObj } from '@storybook/vue3-vite'

const variants: FwButtonVariant[] = ['primary', 'secondary', 'tertiary', 'dark', 'accent', 'danger', 'success', 'clear', 'text', 'outline']
// For a dark surface only (color-bg-inverse): shown on its own dark strip, not with the variants above.
const inverseVariants: FwButtonVariant[] = ['outline-inverse']
const inverseStrip = 'display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; padding: var(--space-3) var(--space-4); border-radius: var(--radius-md); background: var(--color-bg-inverse);'
const title = (variant: string) => variant[0].toUpperCase() + variant.slice(1)

const meta = {
    title: 'Actions/FwButton',
    component: FwButton,
    tags: ['autodocs'],
    argTypes: {
        variant: { control: 'select', options: [...variants, ...inverseVariants] },
        size: { control: 'inline-radio', options: ['sm', 'md'] },
        type: { control: 'inline-radio', options: ['button', 'submit', 'reset'] },
        pressed: { control: 'select', options: [undefined, false, true] },
    },
    args: {
        label: 'Opslaan',
        variant: 'primary',
        size: 'md',
        disabled: false,
        loading: false,
        loadingLabel: 'Bezig met opslaan',
        block: false,
    },
} satisfies Meta<typeof FwButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Variants: Story = {
    render: args => ({
        components: { FwButton },
        setup: () => ({ args, variants, title }),
        template: `
            <div style="display: flex; flex-wrap: wrap; gap: var(--space-4); align-items: center;">
                <FwButton v-for="variant in variants" :key="variant" v-bind="args" :variant="variant" :label="title(variant)" />
            </div>
        `,
    }),
}

// On a dark surface (the navbar, color-bg-inverse) only: white text, cyan text and a 1px cyan frame on hover.
export const OutlineInverse: Story = {
    args: { variant: 'outline-inverse', label: 'Nieuw evenement', iconLeft: 'plus' },
    render: args => ({
        components: { FwButton },
        setup: () => ({ args, inverseStrip }),
        template: `
            <div :style="inverseStrip">
                <FwButton v-bind="args" />
                <FwButton variant="outline-inverse" label="Exporteren" icon-right="caret-down" />
                <FwButton variant="outline-inverse" label="Uitgeschakeld" disabled />
                <FwButton variant="outline-inverse" icon-left="gear" aria-label="Instellingen" />
            </div>
        `,
    }),
}

export const Sizes: Story = {
    render: args => ({
        components: { FwButton },
        setup: () => ({ args }),
        template: `
            <div style="display: flex; gap: var(--space-4); align-items: center;">
                <FwButton v-bind="args" size="sm" label="Small" icon-left="plus" />
                <FwButton v-bind="args" size="md" label="Medium" icon-left="plus" />
            </div>
        `,
    }),
}

export const WithIcons: Story = {
    args: { label: 'Plaatsen', variant: 'secondary', iconRight: 'arrow-right' },
}

export const IconOnly: Story = {
    render: args => ({
        components: { FwButton },
        setup: () => ({ args }),
        template: `
            <div style="display: flex; gap: var(--space-4); align-items: center;">
                <FwButton v-bind="args" label="" icon-left="plus" aria-label="Toevoegen" />
                <FwButton v-bind="args" label="" size="sm" variant="tertiary" icon-left="plus" aria-label="Toevoegen" />
                <FwButton v-bind="args" label="" size="sm" variant="text" icon-left="tag" aria-label="Tags beheren" />
                <FwButton v-bind="args" label="" variant="text" icon-left="arrow-square-out" aria-label="Openen" />
            </div>
        `,
    }),
}

export const Disabled: Story = {
    args: { disabled: true },
}

export const Loading: Story = {
    render: args => ({
        components: { FwButton },
        setup: () => ({ args }),
        template: `
            <div style="display: flex; gap: var(--space-4); align-items: center;">
                <FwButton v-bind="args" loading />
                <FwButton v-bind="args" loading variant="secondary" label="Plaatsen" icon-right="arrow-right" />
                <FwButton v-bind="args" loading size="sm" variant="tertiary" label="" icon-left="plus" aria-label="Toevoegen" />
            </div>
        `,
    }),
}

export const Toggle: Story = {
    args: { label: 'Filter', variant: 'tertiary', iconLeft: 'funnel', pressed: true },
}

// An icon-only toggle: no pressed fill, the icon turns to the fill weight; `pressedTone` colours it.
export const IconToggle: Story = {
    args: { label: '', variant: 'text', iconLeft: 'heart', ariaLabel: 'Favoriet', pressed: true, pressedTone: 'danger' },
    render: (args) => ({
        components: { FwButton },
        setup: () => ({ args }),
        template: `
            <div style="display: flex; gap: var(--space-3); align-items: center;">
                <FwButton v-bind="args" :pressed="false" />
                <FwButton v-bind="args" />
                <FwButton v-bind="args" icon-left="chat-circle-text" aria-label="Notitie" :pressed-tone="undefined" />
            </div>
        `,
    }),
}

// Icon buttons in rows and tables: `tone` colours the icon, `hoverTone` only the hover (a quiet trash button).
export const IconTones: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwButton, SurfaceGrid },
        template: `
            <SurfaceGrid>
                <div style="display: grid; grid-template-columns: repeat(4, max-content); gap: var(--space-3); align-items: center;">
                    <FwButton variant="text" icon-left="check" tone="success" aria-label="Goedkeuren" />
                    <FwButton variant="text" icon-left="x" tone="danger" aria-label="Afkeuren" />
                    <FwButton variant="text" icon-left="trash" hover-tone="danger" aria-label="Verwijderen" />
                    <FwButton variant="text" icon-left="pencil-simple" aria-label="Bewerken" />
                    <FwButton variant="text" icon-left="check" tone="success" disabled aria-label="Goedkeuren" />
                    <FwButton variant="text" icon-left="x" tone="danger" loading aria-label="Afkeuren" />
                    <FwButton variant="clear" size="sm" icon-left="trash" hover-tone="danger" aria-label="Verwijderen" />
                    <FwButton variant="text" size="sm" icon-left="x" tone="danger" aria-label="Afkeuren" />
                </div>
            </SurfaceGrid>
        `,
    }),
}

export const Link: Story = {
    args: { label: 'Naar evenementen', href: '#', iconRight: 'arrow-right' },
}

export const Block: Story = {
    args: { block: true },
}

// Every variant in every theme, on the page and on a card, with its disabled state.
export const Themes: Story = {
    parameters: { surface: false },
    render: args => ({
        components: { FwButton, SurfaceGrid },
        setup: () => ({ args, variants, inverseVariants, inverseStrip, title }),
        template: `
            <SurfaceGrid>
                <div style="display: grid; grid-template-columns: repeat(2, max-content); gap: var(--space-3);">
                    <template v-for="variant in variants" :key="variant">
                        <FwButton v-bind="args" :variant="variant" :label="title(variant)" />
                        <FwButton v-bind="args" :variant="variant" :label="title(variant)" disabled />
                    </template>
                </div>
                <div v-for="variant in inverseVariants" :key="variant" :style="inverseStrip + ' margin-top: var(--space-3); width: max-content;'">
                    <FwButton v-bind="args" :variant="variant" :label="title(variant)" />
                    <FwButton v-bind="args" :variant="variant" :label="title(variant)" disabled />
                </div>
            </SurfaceGrid>
        `,
    }),
}
