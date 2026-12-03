import { themes } from '../src/tokens'
import 'bootstrap/dist/css/bootstrap.min.css'
import '../src/styles/index.scss'
import '../src/fonts/fonts.css'
import '../src/storybook/surfaces.scss'
import '@phosphor-icons/web/regular'
import '@phosphor-icons/web/bold'
import '@phosphor-icons/web/fill'

import type { Preview } from '@storybook/vue3-vite'

// The theme toolbar lists the themes in src/tokens. Without themes there is no toolbar and no data-theme.
const themeIds = Object.keys(themes)

const preview: Preview = {
    globalTypes: {
        ...(themeIds.length
            ? {
                theme: {
                    description: 'Theme',
                    toolbar: {
                        icon: 'paintbrush',
                        dynamicTitle: true,
                        items: themeIds.map(id => ({ value: id, title: id })),
                    },
                },
            }
            : {}),
        // Every component has to work on the wall and on a card: this puts the story on either.
        surface: {
            description: 'Surface',
            toolbar: {
                icon: 'component',
                dynamicTitle: true,
                items: [
                    { value: 'page', title: 'Page (wall)' },
                    { value: 'card', title: 'Card' },
                ],
            },
        },
    },
    initialGlobals: { ...(themeIds.length ? { theme: themeIds[0] } : {}), surface: 'page' },
    decorators: [
        (_story, { globals, parameters }) => {
            if (themeIds.includes(globals.theme)) document.documentElement.dataset.theme = globals.theme
            else delete document.documentElement.dataset.theme
            document.body.style.fontFamily = 'var(--font-sans)'
            document.body.style.background = 'var(--color-bg-page)'
            // A story that shows the surfaces itself (the Themes stories) sets `parameters: { surface: false }`.
            if (parameters.surface === false) return { template: '<story />' }
            return {
                setup: () => ({ card: globals.surface === 'card' }),
                template: `
                    <div class="sb-surface-page">
                        <div v-if="card" class="sb-surface-card"><story /></div>
                        <story v-else />
                    </div>
                `,
            }
        },
    ],
    parameters: {
        a11y: { test: 'todo' },
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/i,
            },
        },
        options: {
            // @ts-expect-error Storybook evaluates storySort as plain JS, so it can't have type annotations
            storySort: (a, b) =>
                a.id === b.id ? 0 : a.id.localeCompare(b.id, undefined, { numeric: true }),
        },
    },
}

export default preview
