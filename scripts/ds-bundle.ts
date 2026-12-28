/**
 * Builds the component files of the design system artifact from the library build (used by `/ds-sync code-to-design`).
 *
 * Usage:   yarn build-only && yarn ds:bundle [<artifact project folder>] [--ref <sha>] [--allow-removal]
 * Default folder: .ds-sync/project
 *
 * Writes, under <folder>/components/:
 * - bundle.js: the UMD build (Vue 3 components on Bootstrap, unchanged), then scripts/ds-bridge.js, which sets
 *   `window.<namespace>.<Name>` to a React wrapper (Claude designs mount React) and keeps the Vue components
 *   at `window.<namespace>.vue.<Name>` (the previews mount those). Vue must be loaded before it.
 * - bundle.css: Bootstrap's CSS and the Phosphor icon font (the app loads both globally; a design or preview doesn't), the Bootstrap body set to
 *   the tokens, then the library's CSS.
 * - index.d.ts: the props of every component, from dist/.
 *
 * Components are listed by Storybook group, then by name: the design system's Components view follows that order.
 * It stops when a component's preview card (<folder>/components/<Name>/preview.html) names another group than its story.
 *
 * It also stops when the live bundle (<folder>/components/bundle.js, read from the artifact first) has components this
 * checkout doesn't: the live bundle can hold components of open pull requests, and publishing would remove them.
 * --allow-removal skips that check, for a component that is meant to go or a design system without a bundle.
 *
 * The namespace comes from <folder>/design-system.json. Runs with plain Node (native TypeScript type stripping).
 */
import { execSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const refIndex = args.indexOf('--ref')

function fail(message: string): never {
    console.error(`\n✖ ${message}\n`)
    process.exit(1)
}

if (refIndex !== -1 && !args[refIndex + 1]) fail('--ref needs a commit.')
const ref = refIndex === -1 ? execSync('git rev-parse --short HEAD', { cwd: root }).toString().trim() : args[refIndex + 1]
const folder = resolve(args.find((arg, index) => !arg.startsWith('--') && (refIndex === -1 || index !== refIndex + 1)) ?? join(root, '.ds-sync/project'))

const dist = join(root, 'dist')
const umdFile = join(dist, 'felixworks-ui.umd.cjs')
const indexFile = join(folder, 'design-system.json')
if (!existsSync(indexFile)) fail(`No design-system.json in ${folder}. Read the design system into .ds-sync first.`)

const { namespace } = JSON.parse(readFileSync(indexFile, 'utf8')) as { namespace: string }
if (!/^[A-Za-z_$][\w$]*$/.test(namespace)) fail(`Invalid namespace "${namespace}" in design-system.json.`)

// The Storybook group of a component, from its story title ('Form fields/FwSelect'); '' without one.
function groupOf(name: string) {
    const stories = join(root, 'src/components', name, `${name}.stories.ts`)
    if (!existsSync(stories)) return ''
    return /title:\s*'([^'/]+)\//.exec(readFileSync(stories, 'utf8'))?.[1] ?? ''
}

// The design system lists the components in this order, so it is Storybook's: by group, then by name.
const listed = readFileSync(join(root, 'src/index.ts'), 'utf8')
    .split('\n')
    .map(line => /^export \* from '\.\/components\/(\w+)'$/.exec(line)?.[1])
    .filter((name): name is string => Boolean(name))
    .map(name => ({ group: groupOf(name), name }))
    .sort((a, b) => (!a.group !== !b.group ? (a.group ? -1 : 1) : a.group.localeCompare(b.group) || a.name.localeCompare(b.name)))
const components = listed.map(({ name }) => name)

// The design system sections its Components view by the group on each preview card's first line
// (<!-- @dsCard group="…" -->). It must be the Storybook group, or the two list the component in different places.
const mismatches = listed.flatMap(({ group, name }) => {
    const preview = join(folder, 'components', name, 'preview.html')
    if (!group || !existsSync(preview)) return []
    const card = /^<!--\s*@dsCard\b[^>]*\bgroup="([^"]*)"/.exec(readFileSync(preview, 'utf8'))?.[1]
    return card === group ? [] : [`${name}: preview card group "${card ?? '(none)'}", Storybook group "${group}"`]
})
if (mismatches.length) fail(`Preview card groups differ from Storybook. Set group="…" on line 1 of each preview.html to the Storybook group:\n  ${mismatches.join('\n  ')}`)

// The live bundle may be built from open pull requests, not from main: a build of this checkout would remove their components.
if (!args.includes('--allow-removal')) {
    const liveFile = join(folder, 'components/bundle.js')
    if (!existsSync(liveFile)) fail(`No components/bundle.js in ${folder}. Read the live one from the design system first, so its components can be compared (--allow-removal skips this).`)
    const live = readFileSync(liveFile, 'utf8')
    const liveHeader = /^\/\* @ds-bundle: (\{.*\}) \*\//.exec(live)?.[1]
    if (!liveHeader) fail(`${liveFile} has no @ds-bundle header, so its components can't be compared (--allow-removal skips this).`)
    const { components: liveComponents } = JSON.parse(liveHeader) as { components: { name: string }[] }
    const removed = liveComponents.map(({ name }) => name).filter(name => !components.includes(name))
    const liveRef = /arnebm\/felixworks-ui@(\w+)/.exec(live)?.[1] ?? 'an unknown commit'
    if (removed.length) fail(`The live bundle (built from ${liveRef}) has components this checkout doesn't: ${removed.join(', ')}.\n  Publishing this build would remove them from the design system. Build from a branch that has them too, or pass --allow-removal when they are meant to go.`)
}

if (!existsSync(umdFile)) fail('No dist/ build. Run `yarn build-only` first.')

const source = `arnebm/felixworks-ui@${ref}`
const unsafe = (file: string, text: string, pattern: RegExp) => {
    if (pattern.test(text)) fail(`${file} contains ${pattern}: it would break the page that inlines it.`)
    return text
}

// bundle.js
const header = `/* @ds-bundle: ${JSON.stringify({ format: 4, namespace, components: components.map(name => ({ name })) })} */`
const bridge = readFileSync(join(root, 'scripts/ds-bridge.js'), 'utf8').replace('__NAMESPACE__)', `${JSON.stringify(namespace)})`)
// Bootstrap's JavaScript: FwAccordion, FwModal, FwToast and the dropdowns use its plugins (Collapse, Modal, Dropdown),
// and the library reads them from window.bootstrap. The app loads it globally; a design canvas doesn't, so it goes in
// first (the bundle with Popper), unless the page already has it.
const bootstrapJs = readFileSync(join(root, 'node_modules/bootstrap/dist/js/bootstrap.bundle.min.js'), 'utf8')
    .replace(/\/\/# sourceMappingURL=.*$/m, '')
    .trim()
const bundleJs = [
    header,
    `/* Bootstrap ${(JSON.parse(readFileSync(join(root, 'node_modules/bootstrap/package.json'), 'utf8')) as { version: string }).version} JavaScript (bootstrap.bundle.min.js, with Popper), only when the page has no window.bootstrap yet. */`,
    `if (!window.bootstrap) {\n${bootstrapJs}\n}`,
    `/* Felixworks-UI ${source}: dist/felixworks-ui.umd.cjs (Vue 3 components on Bootstrap; needs window.Vue loaded before this script; Bootstrap's JavaScript is above), then the React bridge for Claude designs (scripts/ds-bridge.js). Generated by yarn ds:bundle. */`,
    readFileSync(umdFile, 'utf8').trim(),
    bridge.trim(),
    '',
].join('\n')
writeFileSync(join(folder, 'components/bundle.js'), unsafe('bundle.js', bundleJs, /<\/script|<!--/i))

// bundle.css
const bootstrapCss = readFileSync(join(root, 'node_modules/bootstrap/dist/css/bootstrap.min.css'), 'utf8')
    .replace(/\/\*# sourceMappingURL=.*?\*\/\s*$/, '')
    .trim()
const bootstrapVersion = (JSON.parse(readFileSync(join(root, 'node_modules/bootstrap/package.json'), 'utf8')) as { version: string }).version
// Phosphor: FwIcon is an icon font the app loads globally. A design or preview may only load stylesheets from Google
// Fonts, so the font files go in inline (woff2 only, every browser that runs a design reads it).
const phosphor = join(root, 'node_modules/@phosphor-icons/web')
const phosphorVersion = (JSON.parse(readFileSync(join(phosphor, 'package.json'), 'utf8')) as { version: string }).version
const phosphorCss = [['regular', 'Phosphor'], ['bold', 'Phosphor-Bold'], ['fill', 'Phosphor-Fill']].map(([weight, font]) => {
    const woff2 = readFileSync(join(phosphor, 'src', weight, `${font}.woff2`)).toString('base64')
    const css = readFileSync(join(phosphor, 'src', weight, 'style.css'), 'utf8')
    const inlined = css.replace(/src:[^;]*;/, `src: url(data:font/woff2;base64,${woff2}) format("woff2");`)
    if (inlined === css) fail(`No @font-face src in Phosphor's ${weight}/style.css.`)
    return inlined.trim()
}).join('\n')
const bundleCss = [
    `/* Felixworks-UI ${source}. Generated by yarn ds:bundle. */`,
    `/* Bootstrap ${bootstrapVersion}: the components are built on it, and the app loads it globally. */`,
    bootstrapCss,
    `/* Phosphor Icons ${phosphorVersion} (regular, bold, fill): FwIcon's icon font, which the app loads globally. */`,
    phosphorCss,
    '/* Bootstrap\'s body in the Felixworks type and colours. */',
    ':root { --bs-body-font-family: var(--font-sans); --bs-body-color: var(--color-text-default); --bs-body-bg: var(--color-bg-page); }',
    '/* Felixworks-UI: dist/felixworks-ui.css */',
    readFileSync(join(dist, 'felixworks-ui.css'), 'utf8').trim(),
    '',
].join('\n')
writeFileSync(join(folder, 'components/bundle.css'), unsafe('bundle.css', bundleCss, /<\/style/i))

// index.d.ts
const types = components.map((name) => {
    const file = join(dist, 'components', name, `${name}.types.d.ts`)
    const props = existsSync(file) ? readFileSync(file, 'utf8').replace(/^import .*\n/gm, '').trim() : `export interface ${name}Props {}`
    return `${props}\n/** React wrapper for Claude designs. The Vue component is \`${namespace}.vue.${name}\`. */\nexport declare function ${name}(props: ${name}Props & { children?: string, className?: string, slots?: Record<string, string>, [event: \`on\${string}\`]: unknown }): unknown;`
})
writeFileSync(join(folder, 'components/index.d.ts'), `// Felixworks design system: component types (documentation), from Felixworks-UI ${source}. Generated by yarn ds:bundle.
// window.${namespace}.<Name>: a React wrapper, for Claude designs (\`component-from-global-scope="${namespace}.FwButton"\`).
// window.${namespace}.vue.<Name>: the Vue 3 component itself, built on Bootstrap; mount it with window.Vue.

/** A Phosphor 2.1 icon name without prefix, e.g. \`magnifying-glass\` (the full list is in Felixworks-UI). */
export type PhosphorIconName = string;

${types.join('\n\n')}
`)

console.log(`✔ Wrote bundle.js, bundle.css and index.d.ts for ${components.join(', ')} (namespace ${namespace}, ${source}) to ${join(folder, 'components')}`)
