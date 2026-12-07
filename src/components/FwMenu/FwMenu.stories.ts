import { useArgs } from 'storybook/preview-api'
import FwButton from '../FwButton/FwButton.vue'
import FwMenu from './FwMenu.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import type { FwMenuGroup, FwMenuItem, FwMenuLanguage, FwMenuProps } from './FwMenu.types'

// The menus per role, as the app passes them. The texts are the app's; the component takes them as props.
const languages: FwMenuLanguage[] = [
    { label: 'Nederlands', value: 'nl' },
    { label: 'English', value: 'en' },
]
const language: FwMenuGroup = { column: 'start', languages: true, title: 'Taal' }
const logout: FwMenuItem = { href: '#logout', icon: 'sign-out', key: 'logout', label: 'Uitloggen' }
const twoFactor: FwMenuItem = { icon: 'shield', key: '2fa', label: 'Tweestapsverificatie (2FA)' }

const client: Pick<FwMenuProps, 'groups' | 'tiles'> = {
    tiles: [
        { icon: 'calendar-blank', key: 'planning', label: 'Planning' },
        { badge: 1, badgeLabel: '1 nieuwe aanvraag', icon: 'handshake', key: 'connect', label: 'Felix Connect' },
    ],
    groups: [
        { column: 'start', title: 'Beheer', items: [
            { icon: 'clock-countdown', key: 'hours', label: 'Urenlijsten' },
            { badge: 4, badgeLabel: '4 te verwerken', icon: 'clock-user', key: 'hours-todo', label: 'Te verwerken uren' },
            { icon: 'gauge', key: 'stats', label: 'Statistieken dashboard' },
            { icon: 'circles-three', key: 'agencies', label: 'Uitzendbureaus' },
            { icon: 'users', key: 'employees', label: 'Medewerkers' },
            { icon: 'users-three', key: 'pools', label: 'Medewerker poules' },
            { icon: 'buildings', key: 'profile', label: 'Klantprofiel' },
        ] },
        { column: 'end', title: 'Pagina’s', items: [
            { icon: 'clipboard-text', key: 'briefings', label: 'Briefings beheren' },
            { icon: 'map-pin', key: 'addresses', label: 'Werkadressen beheren' },
            { icon: 'fork-knife', key: 'workplaces', label: 'Werkplekken beheren' },
            { icon: 'identification-badge', key: 'functions', label: 'Functies beheren' },
            { icon: 'link', key: 'default-agencies', label: 'Standaard uitzendbureaus' },
            { icon: 'tree-view', key: 'flows', label: 'Aanvraagflow templates beheren' },
        ] },
        language,
        { column: 'end', title: 'Mijn felix', items: [
            { icon: 'receipt', key: 'billing', label: 'Facturatie instellingen' },
            { icon: 'map-pin-area', key: 'managers', label: 'Werkadres managers' },
            logout,
        ] },
    ],
}

const agency: Pick<FwMenuProps, 'groups' | 'tiles'> = {
    tiles: [
        { icon: 'calendar-blank', key: 'planning', label: 'Felix planning' },
        { badge: 3, badgeLabel: '3 nieuwe aanvragen', icon: 'handshake', key: 'connect', label: 'Felix Connect' },
        { icon: 'clock-countdown', key: 'hours', label: 'Urenlijsten' },
    ],
    groups: [
        { column: 'start', title: 'Evenement instellingen', items: [
            { icon: 'circles-three', key: 'profile', label: 'Uitzendbureau profiel' },
            { icon: 'piggy-bank', key: 'billing', label: 'Facturatiegegevens' },
            { icon: 'users', key: 'employees', label: 'Medewerkers' },
            { icon: 'buildings', key: 'clients', label: 'Klanten' },
        ] },
        { column: 'end', title: 'Algemene instellingen', items: [logout] },
        language,
    ],
}

const backoffice: Pick<FwMenuProps, 'groups' | 'tiles'> = {
    tiles: [
        { icon: 'calendar-blank', key: 'planning', label: 'Felix planning' },
        { icon: 'buildings', key: 'clients', label: 'Klanten' },
        { icon: 'circles-three', key: 'agencies', label: 'Uitzendbureaus' },
        { icon: 'clock-countdown', key: 'hours', label: 'Urenlijsten' },
    ],
    groups: [
        { column: 'start', title: 'Evenement instellingen', items: [
            { icon: 'map-trifold', key: 'regions', label: 'Regio’s' },
            { icon: 'invoice', key: 'invoices', label: 'Facturen' },
            { icon: 'credit-card', key: 'surcharges', label: 'Toeslagen' },
            { icon: 'tag', key: 'tags', label: 'Tags' },
        ] },
        { column: 'end', title: 'Algemene instellingen', items: [twoFactor, logout] },
        language,
    ],
}

const locationManager: Pick<FwMenuProps, 'groups' | 'tiles'> = {
    tiles: [
        { icon: 'calendar-blank', key: 'planning', label: 'Felix planning' },
        { icon: 'handshake', key: 'connect', label: 'Felix Connect' },
    ],
    groups: [
        language,
        { column: 'end', title: 'Algemene instellingen', items: [twoFactor, logout] },
    ],
}

const meta = {
    title: 'Navigation/FwMenu',
    component: FwMenu,
    tags: ['autodocs'],
    args: {
        ...client,
        closeLabel: 'Menu sluiten',
        inline: true,
        language: 'nl',
        languages,
        title: 'Menu',
    },
    argTypes: {
        onSelect: { action: 'select' },
    },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwMenu },
            setup: () => ({ args, updateArgs }),
            template: `
                <FwMenu
                    v-bind="args"
                    @update:language="language => updateArgs({ language })"
                    @update:open="open => updateArgs({ open })"
                />
            `,
        }
    },
} satisfies Meta<typeof FwMenu>

export default meta
type Story = StoryObj<typeof meta>

/** The client's menu, in place (`inline`). In the app it opens from the navbar's menu button: see Modal. */
export const Client: Story = {}

export const Agency: Story = {
    args: agency,
}

export const Backoffice: Story = {
    args: backoffice,
}

export const LocationManager: Story = {
    name: 'Location manager',
    args: locationManager,
}

/** A count that is still loading: `badge: 'loading'` shows a skeleton dot. */
export const LoadingCount: Story = {
    args: {
        ...agency,
        tiles: agency.tiles?.map(tile => (tile.key === 'connect' ? { ...tile, badge: 'loading' } : tile)),
    },
}

/** A disabled tile and link: dimmed, not clickable. */
export const Disabled: Story = {
    args: {
        ...agency,
        tiles: agency.tiles?.map(tile => (tile.key === 'hours' ? { ...tile, disabled: true } : tile)),
    },
}

/** As in the app: a Bootstrap modal under the navbar, with a backdrop, focus on the first tile and Escape to close. A bottom sheet on a phone. */
export const Modal: Story = {
    args: { inline: false, open: false },
    render: (args) => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwButton, FwMenu },
            setup: () => ({ args, updateArgs }),
            template: `
                <FwButton icon-left="list" label="Menu" @click="updateArgs({ open: true })" />
                <FwMenu
                    v-bind="args"
                    @update:language="language => updateArgs({ language })"
                    @update:open="open => updateArgs({ open })"
                />
            `,
        }
    },
}

/** Phone width: two tiles per row, the groups stacked in their order. */
export const Phone: Story = {
    args: agency,
    globals: { viewport: { value: 'mobile1', isRotated: false } },
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The panel is dark on every wall; only
// the accent (cap, count dot, chosen radio) follows the theme.
export const Themes: Story = {
    parameters: { surface: false },
    args: agency,
    render: args => ({
        components: { FwMenu, SurfaceGrid },
        setup: () => ({ args }),
        template: `
            <SurfaceGrid>
                <FwMenu v-bind="args" />
            </SurfaceGrid>
        `,
    }),
}
