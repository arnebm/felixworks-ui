import type { Preview } from '@storybook/vue3-vite'

import 'bootstrap/dist/css/bootstrap.min.css'
import '../src/styles/index.scss'
import '@phosphor-icons/web/regular'
import '@phosphor-icons/web/bold'
import '@phosphor-icons/web/fill'

const preview: Preview = {
    globalTypes: {
        theme: {
            description: 'Wall',
            toolbar: {
                icon: 'paintbrush',
                dynamicTitle: true,
                items: [
                    { value: 'light', title: 'Beige wall' },
                    { value: 'dark', title: 'Blue wall' },
                ],
            },
        },
    },
    initialGlobals: { theme: 'light' },
    decorators: [
        (_story, { globals }) => {
            document.documentElement.dataset.theme = globals.theme === 'dark' ? 'dark' : 'light'
            document.body.style.background = 'var(--color-bg-page)'
            document.body.style.color = 'var(--color-text-default)'
            document.body.style.fontFamily = 'var(--font-sans)'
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
