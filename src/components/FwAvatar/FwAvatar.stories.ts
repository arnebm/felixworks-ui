import FwAvatar from './FwAvatar.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

// A photo that loads inside Storybook without the network: a gradient drawn as an SVG.
const photo = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8aa4b8"/><stop offset="1" stop-color="#24384a"/></linearGradient></defs><rect width="96" height="96" fill="url(#g)"/><circle cx="48" cy="38" r="16" fill="#e8d5c4"/><rect x="20" y="60" width="56" height="40" rx="28" fill="#e8d5c4"/></svg>')}`

const meta = {
    title: 'Status & data/FwAvatar',
    component: FwAvatar,
    tags: ['autodocs'],
    argTypes: {
        size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
    },
    args: {
        name: 'Jan de Vries',
        size: 'md',
        src: '',
        initials: '',
        label: '',
    },
} satisfies Meta<typeof FwAvatar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Photo: Story = {
    args: { src: photo },
}

export const BrokenPhoto: Story = {
    args: { src: 'https://invalid.example/does-not-exist.jpg' },
}

export const Sizes: Story = {
    render: args => ({
        components: { FwAvatar },
        setup: () => ({ args, photo }),
        template: `
            <div style="display: grid; gap: 1rem;">
                <div style="display: flex; gap: 1rem; align-items: flex-end;">
                    <FwAvatar v-bind="args" size="sm" />
                    <FwAvatar v-bind="args" size="md" />
                    <FwAvatar v-bind="args" size="lg" />
                    <FwAvatar v-bind="args" size="xl" />
                </div>
                <div style="display: flex; gap: 1rem; align-items: flex-end;">
                    <FwAvatar v-bind="args" :src="photo" size="sm" />
                    <FwAvatar v-bind="args" :src="photo" size="md" />
                    <FwAvatar v-bind="args" :src="photo" size="lg" />
                    <FwAvatar v-bind="args" :src="photo" size="xl" />
                </div>
            </div>
        `,
    }),
}

export const SingleName: Story = {
    args: { name: 'Sanne' },
}

export const NoName: Story = {
    args: { name: '' },
}

export const WithNameNextToIt: Story = {
    args: { name: 'Hotel Okura', size: 'sm' },
    render: args => ({
        components: { FwAvatar },
        setup: () => ({ args }),
        template: '<div style="display: flex; gap: 0.75rem; align-items: center;"><FwAvatar v-bind="args" /><span>{{ args.name }}</span></div>',
    }),
}

export const Skeleton: Story = {
    args: { name: 'Jan de Vries', skeleton: true, size: 'lg' },
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwAvatar, SurfaceGrid },
        setup: () => ({ photo }),
        template: `
            <SurfaceGrid>
                <div style="display: flex; gap: 0.75rem; align-items: flex-end;">
                    <FwAvatar name="Jan de Vries" size="sm" />
                    <FwAvatar name="Jan de Vries" />
                    <FwAvatar name="Jan de Vries" size="lg" />
                    <FwAvatar name="Jan de Vries" :src="photo" size="lg" />
                    <FwAvatar skeleton size="lg" />
                </div>
            </SurfaceGrid>
        `,
    }),
}
