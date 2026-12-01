import { join, dirname } from 'path'
import { createRequire } from 'module'

import type { StorybookConfig } from '@storybook/vue3-vite'

const require = createRequire(import.meta.url)

function getAbsolutePath(value: string): any {
    return dirname(require.resolve(join(value, 'package.json')))
}
const config: StorybookConfig = {
    stories: [
        '../src/**/*.mdx',
        '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)',
    ],
    addons: [
        getAbsolutePath('@chromatic-com/storybook'),
        getAbsolutePath('@storybook/addon-docs'),
        getAbsolutePath('@storybook/addon-a11y'),
    ],
    framework: {
        name: getAbsolutePath('@storybook/vue3-vite'),
        options: {
            docgen: 'vue-component-meta',
        },
    },
    // Type declarations are only needed for the library build, not for Storybook
    viteFinal: config => ({
        ...config,
        plugins: config.plugins?.flat().filter(plugin =>
            !(plugin && typeof plugin === 'object' && 'name' in plugin && plugin.name.includes('dts')),
        ),
    }),
}
export default config
