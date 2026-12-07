import { ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwPagination from './FwPagination.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const texts = {
    ariaLabel: 'Paginering',
    resultsLabel: 'Resultaten: {from}-{to} van {total}',
    prevLabel: 'Vorige pagina',
    nextLabel: 'Volgende pagina',
    pageLabel: 'Pagina {page}',
}

const meta = {
    title: 'Navigation/FwPagination',
    component: FwPagination,
    tags: ['autodocs'],
    args: {
        ...texts,
        modelValue: 10,
        total: 500,
        pageSize: 25,
        siblings: 1,
        label: '',
        loading: false,
        loadingLabel: 'Resultaten laden',
        error: false,
        errorLabel: 'Laden mislukt.',
        retryLabel: 'Opnieuw proberen',
        emptyLabel: 'Geen resultaten',
        hideSinglePage: false,
        disabled: false,
    },
    // v-model: the Controls panel follows the page.
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwPagination },
            setup: () => ({ args, update: (modelValue: number) => updateArgs({ modelValue }) }),
            template: '<FwPagination v-bind="args" @update:model-value="update" />',
        }
    },
} satisfies Meta<typeof FwPagination>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const AtTheStart: Story = {
    args: { modelValue: 2 },
}

export const AtTheEnd: Story = {
    args: { modelValue: 19 },
}

// Up to 7 pages every number shows.
export const FewPages: Story = {
    args: { modelValue: 2, total: 120 },
}

export const WithLabel: Story = {
    args: { label: 'Medewerkers', modelValue: 3, total: 90 },
}

// Two numbers on each side of the current page: 9 cells.
export const MoreSiblings: Story = {
    args: { siblings: 2 },
}

// The page in the URL: the numbers are links. In the app `pageTo` returns a route and a click goes through the router; here a hash.
export const Links: Story = {
    args: { pageTo: (page: number) => `#page-${page}` },
}

export const Loading: Story = {
    args: { loading: true },
}

export const Error: Story = {
    args: { error: true },
}

export const Empty: Story = {
    args: { modelValue: 1, total: 0 },
}

export const SinglePageHidden: Story = {
    args: { modelValue: 1, total: 12, hideSinglePage: true },
}

export const Disabled: Story = {
    args: { disabled: true },
}

// The skeleton above the real thing: the same height, so nothing jumps when the data arrives.
export const Skeleton: Story = {
    render: () => ({
        components: { FwPagination },
        setup: () => ({ texts, page: ref(10) }),
        template: `
            <div style="display: flex; flex-direction: column; gap: 2rem;">
                <FwPagination v-model="page" :total="500" v-bind="texts" />
                <FwPagination skeleton v-bind="texts" />
            </div>
        `,
    }),
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwPagination, SurfaceGrid },
        setup: () => ({ texts, page: ref(10) }),
        template: `
            <SurfaceGrid>
                <div style="display: flex; flex-direction: column; gap: var(--space-6);">
                    <FwPagination v-model="page" :total="500" v-bind="texts" />
                    <FwPagination :model-value="3" :total="500" error error-label="Laden mislukt." retry-label="Opnieuw proberen" v-bind="texts" />
                    <FwPagination skeleton v-bind="texts" />
                </div>
            </SurfaceGrid>
        `,
    }),
}
