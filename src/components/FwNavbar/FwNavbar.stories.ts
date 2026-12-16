import { defineComponent, ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwButton from '../FwButton/FwButton.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwNavbar from './FwNavbar.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'
import { themes } from '../../tokens'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const items = [
    { value: 'planning', label: 'Planning', icon: 'calendar-blank' as const },
    { value: 'events', label: 'Evenementen', icon: 'confetti' as const },
    { value: 'employees', label: 'Medewerkers', icon: 'users' as const },
]

// Storybook only: a stand-in for the app's logo.
const logo = '<span style="font: var(--type-heading-sm); font-weight: var(--font-weight-semibold)">{{ brand }}</span>'

function template(width = '') {
    return `
        <div style="${width ? `max-width: ${width}; ` : ''}min-height: 16rem">
            <FwNavbar v-bind="args" @update:model-value="setValue" @update:menu-open="setOpen">
                <template #logo>${logo}</template>
                <template v-if="actions" #actions>
                    <FwButton variant="outline-inverse" label="Exporteren"><template #icon-right><FwIcon name="caret-down" weight="fill" size="sm" /></template></FwButton>
                    <FwButton variant="outline-inverse" icon-left="plus" label="Nieuw evenement" />
                </template>
                <template v-if="userMenu" #user-menu>
                    <li><a class="dropdown-item" href="#profiel">Mijn profiel</a></li>
                    <li><a class="dropdown-item" href="#wisselen">Ander profiel kiezen</a></li>
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item" href="#uitloggen">Uitloggen</a></li>
                </template>
            </FwNavbar>
        </div>
    `
}

function render(width = '', { actions = true, userMenu = false } = {}) {
    return (args: object) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwButton, FwIcon, FwNavbar },
            setup: () => ({
                args,
                actions,
                brand: 'Felix',
                userMenu,
                setValue: (value: string) => updateArgs({ modelValue: value }),
                setOpen: (value: boolean) => updateArgs({ menuOpen: value }),
            }),
            template: template(width),
        }
    }
}

const meta = {
    title: 'Navigation/FwNavbar',
    component: FwNavbar,
    tags: ['autodocs'],
    args: {
        ariaLabel: 'Hoofdmenu',
        items,
        menuLabel: 'Menu',
        menuOpen: false,
        modelValue: 'planning',
        title: 'Planning',
        userDetail: 'Ahoy Rotterdam',
        userName: 'Jan de Vries',
    },
    render: render(),
} satisfies Meta<typeof FwNavbar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

// The user opens a menu (Bootstrap's dropdown) with the rows of the `user-menu` slot.
export const WithUserMenu: Story = {
    render: render('', { userMenu: true }),
}

// Today's app: no items in the bar; the menu button opens the app's own menu (`menuControls`), the title in the middle.
export const AppMenu: Story = {
    args: { items: [], menuControls: 'main-menu', userName: undefined, userDetail: undefined },
}

// The title stays in the centre of the bar: only the menu button at the start, two actions and the user at the end.
export const CentredTitle: Story = {
    args: { items: [], menuControls: 'main-menu', title: 'Inschrijflijst' },
}

// No title: the items, then the actions and the user at the end.
export const ItemsOnly: Story = {
    args: { title: undefined },
}

// A narrow bar (under 62rem): the items fold behind the menu button, the labels of the buttons go to screen readers.
export const MobileCollapsed: Story = {
    render: render('24rem', { actions: false }),
}

export const MobileOpen: Story = {
    args: { menuOpen: true },
    render: render('24rem', { actions: false }),
}

// Loading: a bar per item, the title and the user as skeletons; the logo stays, nothing to click.
export const Skeleton: Story = {
    args: { skeleton: true, userName: undefined, userDetail: undefined },
}

export const SkeletonMobile: Story = {
    args: { skeleton: true, userName: undefined, userDetail: undefined },
    render: render('24rem', { actions: false }),
}

const LiveNavbar = defineComponent({
    components: { FwNavbar },
    inheritAttrs: false,
    props: { brand: { type: String, default: 'Felix' } },
    setup: () => ({ current: ref('planning'), open: ref(false) }),
    template: `
        <FwNavbar v-bind="$attrs" v-model="current" v-model:menu-open="open">
            <template #logo>${logo}</template>
        </FwNavbar>
    `,
})

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The bar is dark on every wall; the
// accent line under the current item follows the theme (teal on Coperama). A navbar never sits on a card: there it
// shows the skeleton, so the card column still checks the loading state on each theme.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwNavbar, LiveNavbar, SurfaceGrid },
        setup: () => ({ items }),
        template: `
            <SurfaceGrid>
                <template #default="{ surface, theme }">
                    <div style="width: 100%; min-height: 12rem">
                        <LiveNavbar
                            v-if="surface === 'page'"
                            aria-label="Hoofdmenu"
                            menu-label="Menu"
                            title="Planning"
                            user-name="Jan de Vries"
                            :items="items"
                            :brand="theme === 'coperama' ? 'Coperama' : 'Felix'"
                        />
                        <FwNavbar v-else aria-label="Hoofdmenu" :items="items" skeleton />
                    </div>
                </template>
            </SurfaceGrid>
        `,
    }),
}

// The wide bar on every theme, one under the other.
export const ThemesWide: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { LiveNavbar },
        setup: () => ({ items, themes: Object.keys(themes) }),
        template: `
            <div style="display: flex; flex-direction: column; gap: 0">
                <div v-for="theme in themes" :key="theme" :data-theme="theme" style="padding: 1.5rem; background: var(--color-bg-page)">
                    <LiveNavbar
                        aria-label="Hoofdmenu"
                        menu-label="Menu"
                        title="Planning"
                        user-name="Jan de Vries"
                        user-detail="Ahoy Rotterdam"
                        :items="items"
                        :brand="theme === 'coperama' ? 'Coperama' : 'Felix'"
                    />
                </div>
            </div>
        `,
    }),
}
