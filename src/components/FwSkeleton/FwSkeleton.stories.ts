import FwSkeleton from './FwSkeleton.vue'
import FwAvatar from '../FwAvatar/FwAvatar.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: 'Status & data/FwSkeleton',
    component: FwSkeleton,
    tags: ['autodocs'],
    argTypes: {
        shape: { control: 'inline-radio', options: ['text', 'rect', 'circle'] },
        type: { control: 'select', options: ['body-sm', 'body-md', 'label-sm', 'label-md', 'heading-sm', 'heading-md', 'heading-lg'] },
        radius: { control: 'inline-radio', options: [undefined, 'none', 'sm', 'md', 'pill'] },
    },
    args: {
        shape: 'text',
        type: 'body-md',
        lines: 1,
    },
    render: args => ({
        components: { FwSkeleton },
        setup: () => ({ args }),
        template: '<div style="max-width: 24rem"><FwSkeleton v-bind="args" /></div>',
    }),
} satisfies Meta<typeof FwSkeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Paragraph: Story = {
    args: { type: 'body-sm', lines: 4 },
}

export const Heading: Story = {
    args: { type: 'heading-lg', width: '50%' },
}

export const Rect: Story = {
    args: { shape: 'rect', height: 120 },
}

export const Pill: Story = {
    args: { shape: 'rect', width: 96, height: 24, radius: 'pill' },
}

export const Circle: Story = {
    args: { shape: 'circle', size: 24 },
}

// Every type style next to its text: a skeleton line is exactly as tall as the line it stands in for.
export const TypeStyles: Story = {
    render: () => ({
        components: { FwSkeleton },
        setup: () => ({ types: ['heading-lg', 'heading-md', 'heading-sm', 'label-md', 'label-sm', 'body-md', 'body-sm'] }),
        template: `
            <div style="display: grid; grid-template-columns: 6rem 1fr 1fr; gap: 0.5rem 1rem; align-items: start; max-width: 40rem">
                <template v-for="t in types" :key="t">
                    <code style="font-size: 12px">{{ t }}</code>
                    <span :style="{ font: 'var(--type-' + t + ')' }">Jan de Vries</span>
                    <FwSkeleton :type="t" width="8rem" />
                </template>
            </div>
        `,
    }),
}

// A card while it loads: avatar, name and two lines, inside an aria-busy region.
export const Card: Story = {
    render: () => ({
        components: { FwSkeleton, FwAvatar },
        template: `
            <div aria-busy="true" style="display: flex; gap: 0.75rem; align-items: center; max-width: 24rem">
                <FwAvatar skeleton size="lg" />
                <div style="flex: 1">
                    <FwSkeleton type="label-md" width="60%" />
                    <FwSkeleton type="body-sm" :lines="2" />
                </div>
                <FwSkeleton shape="circle" :size="24" />
            </div>
        `,
    }),
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwSkeleton, FwAvatar, SurfaceGrid },
        template: `
            <SurfaceGrid>
                <div aria-busy="true" style="display: flex; flex-direction: column; gap: 0.5rem; width: 16rem">
                    <FwSkeleton type="heading-lg" width="50%" />
                    <FwSkeleton :lines="3" />
                    <div style="display: flex; gap: 0.75rem; align-items: center">
                        <FwAvatar skeleton />
                        <FwSkeleton type="label-md" style="flex: 1" />
                        <FwSkeleton shape="circle" :size="24" />
                    </div>
                    <FwSkeleton shape="rect" :height="64" />
                </div>
            </SurfaceGrid>
        `,
    }),
}
