/**
 * Scaffolds a new component that follows the library conventions (see README.md and AGENTS.md).
 *
 * Usage:   yarn new:component <Name> [--group <StorybookGroup>]
 * Example: yarn new:component FwTextInput --group Forms
 *
 * The name may be given as `FwTextInput`, `TextInput` or `text-input`; the `Fw` prefix is added
 * when missing. It creates src/components/<Name>/ with the component, props interface, stories,
 * unit tests, README and index file, and adds the export to src/index.ts.
 *
 * Runs with plain Node (native TypeScript type stripping), so only erasable TS syntax is allowed here.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

function fail(message: string): never {
    console.error(`\n✖ ${message}\n\nUsage: yarn new:component <Name> [--group <StorybookGroup>]\n`)
    process.exit(1)
}

// --- Arguments ---------------------------------------------------------------------------------

const args = process.argv.slice(2)
const groupIndex = args.indexOf('--group')
const group = groupIndex === -1 ? 'Components' : args[groupIndex + 1]
const rawName = args.find((arg, index) => !arg.startsWith('--') && (groupIndex === -1 || index !== groupIndex + 1))

if (!rawName) fail('Missing component name.')
if (!group || group.startsWith('--')) fail('Missing value for --group.')

const words = rawName
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map(word => word.toLowerCase())

if (!words.length || words.some(word => !/^[a-z][a-z0-9]*$/.test(word))) {
    fail(`Invalid name "${rawName}". Use letters and digits only, e.g. FwTextInput or text-input.`)
}
if (words[0] !== 'fw') words.unshift('fw')
if (words.length < 2) fail('The name needs at least one word after the Fw prefix.')

/** PascalCase component name, e.g. `FwTextInput` */
const name = words.map(word => word[0].toUpperCase() + word.slice(1)).join('')
/** Root CSS class, e.g. `fw-text-input` */
const cls = words.join('-')

const componentDir = join(root, 'src/components', name)
if (existsSync(componentDir)) fail(`src/components/${name} already exists.`)

// --- Templates ---------------------------------------------------------------------------------

const files: Record<string, string> = {
    [`${name}.types.ts`]: `export interface ${name}Props {
    /** Disables the component. */
    disabled?: boolean
}
`,

    [`${name}.vue`]: `<template>
    <div class="${cls}" :class="{ '${cls}-disabled': disabled }">
        <slot />
    </div>
</template>

<script lang="ts" setup>
import type { ${name}Props } from './${name}.types'

withDefaults(defineProps<${name}Props>(), {
    disabled: false,
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.${cls} {
    /* Placeholder. Style with tokens only (var(--…) from src/tokens), never literal values. */
    display: block;

    /* Keyboard focus: the shared ring. Transitions go inside @include motion { … }. */
    @include focus-ring;
}

.${cls}-disabled {
    opacity: var(--opacity-disabled);
}
</style>
`,

    [`${name}.stories.ts`]: `import ${name} from './${name}.vue'
import { themes } from '../../tokens'

import type { Meta, StoryObj } from '@storybook/vue3-vite'

const meta = {
    title: '${group}/${name}',
    component: ${name},
    tags: ['autodocs'],
    args: {
        disabled: false,
    },
    render: args => ({
        components: { ${name} },
        setup: () => ({ args }),
        template: '<${name} v-bind="args">${name}</${name}>',
    }),
} satisfies Meta<typeof ${name}>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Disabled: Story = {
    args: { disabled: true },
}

// One panel per theme in src/tokens; a single panel while the design system has no themes.
const themeIds = Object.keys(themes)

export const Themes: Story = {
    render: args => ({
        components: { ${name} },
        setup: () => ({ args, themes: themeIds.length ? themeIds : [undefined] }),
        template: \`
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 1rem;">
                <div
                    v-for="theme in themes"
                    :key="theme ?? 'default'"
                    :data-theme="theme"
                    style="display: grid; gap: 1rem; padding: 1.5rem;"
                >
                    <${name} v-bind="args">Default</${name}>
                    <${name} v-bind="args" disabled>Disabled</${name}>
                </div>
            </div>
        \`,
    }),
}
`,

    [`__tests__/${name}.spec.ts`]: `import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ${name} from '../${name}.vue'

describe('${name}', () => {
    it('renders the default slot', () => {
        const wrapper = mount(${name}, { slots: { default: 'Content' } })

        expect(wrapper.text()).toBe('Content')
    })

    it('applies the disabled class', () => {
        const wrapper = mount(${name}, { props: { disabled: true } })

        expect(wrapper.classes()).toContain('${cls}-disabled')
    })
})
`,

    'README.md': `# ${name}

What it is and when to use it, in one sentence.

Built from spec: [Felixworks Sync PoC](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), \`components/${name}\`, version of YYYY-MM-DD.

## Use

\`\`\`vue
<${name} />
\`\`\`

## Differences from the spec

None.
`,

    'index.ts': `export { default as ${name} } from './${name}.vue'
export type { ${name}Props } from './${name}.types'
`,
}

// --- Write files -------------------------------------------------------------------------------

for (const [file, content] of Object.entries(files)) {
    const path = join(componentDir, file)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, content)
}

// Add the export to the public entry point, keeping the component exports sorted
const entryPath = join(root, 'src/index.ts')
const entry = readFileSync(entryPath, 'utf8')
const exportLine = `export * from './components/${name}'`
const lines = entry.trimEnd().split('\n')
const exportLines = [...lines.filter(line => line.startsWith('export * from \'./components/')), exportLine].sort()
const otherLines = lines.filter(line => !line.startsWith('export * from \'./components/'))
writeFileSync(entryPath, `${[...otherLines, ...exportLines].join('\n')}\n`)

console.log(`
✔ Created src/components/${name}/
    ${Object.keys(files).join('\n    ')}
✔ Exported ${name} from src/index.ts

Next: replace the placeholder props, markup, styles and README with the spec's, then run
    yarn lint && yarn stylelint && yarn type-check && yarn vitest run
`)
