import type { Preview } from '@storybook/vue3-vite'

import 'bootstrap/dist/css/bootstrap.min.css'
import '../src/styles/index.scss'
import '@phosphor-icons/web/regular'
import '@phosphor-icons/web/bold'
import '@phosphor-icons/web/fill'

const preview: Preview = {
    globalTypes: {
        theme: {
            description: 'Theme',
            toolbar: {
                icon: 'paintbrush',
                dynamicTitle: true,
                items: [
                    { value: 'beige', title: 'Beige (client)' },
                    { value: 'blue', title: 'Blue (agency)' },
                    { value: 'coperama', title: 'Coperama' },
                ],
            },
        },
    },
    initialGlobals: { theme: 'beige' },
    decorators: [
        (_story, { globals }) => {
            const root = document.documentElement
            root.dataset.theme = globals.theme === 'blue' ? 'blue' : 'beige'
            document.body.style.background = 'var(--surface-page)'
            document.body.style.color = 'var(--text-default)'
            document.body.style.fontFamily = 'var(--font-sans)'
            root.classList.toggle('coperama', globals.theme === 'coperama')
            return { template: '<story />' }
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
