/**
 * Builds the generated token files from the W3C design token (DTCG) files in src/tokens/ with Style Dictionary.
 *
 * Usage:   yarn tokens
 *
 * Sources:
 * - primitive.tokens.json: primitives and plain tokens (colours, space, radius, font, text)
 * - theme.<id>.tokens.json: semantic tokens of one wall, with `$extensions.felixworks.theme`
 * - component.tokens.json: component tokens
 *
 * Writes src/tokens/_css-variables.scss, src/tokens/index.ts and src/fonts/fonts.css.
 * Runs with plain Node (native TypeScript type stripping), so only erasable TS syntax is allowed here.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import StyleDictionary from 'style-dictionary'

import type { TransformedToken } from 'style-dictionary/types'

interface Theme {
    default?: boolean
    file: string
    id: string
    name: string
}

interface Shadow {
    blur: string
    color: string
    inset?: boolean
    offsetX: string
    offsetY: string
    spread: string
}

interface FontFace {
    file: string
    style: string
    weight: number
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const tokensDir = join(root, 'src/tokens')
const fontsDir = join(root, 'src/fonts')
const primitiveFile = join(tokensDir, 'primitive.tokens.json')
const componentFile = join(tokensDir, 'component.tokens.json')

const themes: Theme[] = readdirSync(tokensDir)
    .filter(file => /^theme\..+\.tokens\.json$/.test(file))
    .map(file => ({ ...JSON.parse(readFileSync(join(tokensDir, file), 'utf8')).$extensions.felixworks.theme, file: join(tokensDir, file) }))
    .sort((a: Theme, b: Theme) => Number(Boolean(b.default)) - Number(Boolean(a.default)))

// No theme files is valid: the design system then has no themed tokens yet.
if (themes.length > 0 && !themes[0].default) throw new Error('One theme file needs $extensions.felixworks.theme.default: true')

async function loadTokens(theme?: Theme): Promise<TransformedToken[]> {
    const sd = new StyleDictionary({
        source: [primitiveFile, componentFile, ...(theme ? [theme.file] : [])],
        platforms: { js: { transforms: ['name/kebab'] } },
        log: { verbosity: 'silent', warnings: 'disabled' },
    })
    const { allTokens } = await sd.getPlatformTokens('js')
    return allTokens
}

const px = (value: string) => (/^-?0px$/.test(value) ? '0' : value)
const fontName = (name: string) => (/[\s,]/.test(name) ? `"${name}"` : name)
const reference = (value: string) => value.replace(/\{([^}]+)\}/g, (_, path: string) => `var(--${path.replaceAll('.', '-')})`)

function shadowCss(shadow: Shadow): string {
    const spread = px(shadow.spread) === '0' ? [] : [px(shadow.spread)]
    return [...(shadow.inset ? ['inset'] : []), px(shadow.offsetX), px(shadow.offsetY), px(shadow.blur), ...spread, reference(shadow.color)].join(' ')
}

function css(value: unknown, type?: string): string {
    if (typeof value === 'string') return reference(value)
    if (typeof value === 'number') return String(value)
    if (type === 'shadow') {
        const shadows = (Array.isArray(value) ? value : [value]) as Shadow[]
        return shadows.length ? shadows.map(shadowCss).join(', ') : 'none'
    }
    if (Array.isArray(value)) return value.map(name => (typeof name === 'string' ? fontName(name) : css(name))).join(', ')
    if (type === 'typography') {
        const { fontFamily, fontSize, fontWeight, lineHeight } = value as Record<string, unknown>
        return `${css(fontWeight)} ${css(fontSize)}/${css(lineHeight)} ${css(fontFamily)}`
    }
    throw new Error(`Unsupported token value: ${JSON.stringify(value)}`)
}

const comment = (description?: string) => (description ? ` /* ${description} */` : '')
// A type style is a `font` shorthand, plus its parts for Bootstrap's variables (`--bs-btn-font-size` and the like).
function declaration(token: TransformedToken, value: unknown): string {
    const main = `  --${token.name}: ${css(value, token.$type)};${comment(token.$description)}`
    if (token.$type !== 'typography') return main
    const { fontSize, fontWeight, lineHeight } = value as Record<string, unknown>
    return [main, `  --${token.name}-size: ${css(fontSize)};`, `  --${token.name}-line-height: ${css(lineHeight)};`, `  --${token.name}-weight: ${css(fontWeight)};`].join('\n')
}
const block = (selector: string, tokens: TransformedToken[], resolved = false) =>
    `${selector} {\n${tokens.map(token => declaration(token, resolved ? token.$value : token.original.$value)).join('\n')}\n}`

const byTheme = new Map(await Promise.all(themes.map(async theme => [theme.id, await loadTokens(theme)] as const)))
const themeTokens = (theme: Theme) => byTheme.get(theme.id)!.filter(token => resolve(token.filePath) === theme.file)
const [defaultTheme] = themes as (Theme | undefined)[]
const plainTokens = defaultTheme
    ? byTheme.get(defaultTheme.id)!.filter(token => resolve(token.filePath) !== defaultTheme.file)
    : await loadTokens()

const pathsOf = (theme: Theme) => themeTokens(theme).map(token => token.name).sort().join(',')
if (defaultTheme) {
    for (const theme of themes.slice(1)) {
        if (pathsOf(theme) !== pathsOf(defaultTheme)) {
            throw new Error(`theme.${theme.id}.tokens.json and theme.${defaultTheme.id}.tokens.json must define the same tokens`)
        }
    }
}

const header = (comment: string) => `${comment} Generated by scripts/build-tokens.ts from src/tokens/*.tokens.json. Don't edit: run \`yarn tokens\`.`

const cssBlocks = [
    block(':root', plainTokens),
    ...themes.map(theme => block(theme.default ? `:root, [data-theme="${theme.id}"]` : `[data-theme="${theme.id}"]`, themeTokens(theme))),
]
writeFileSync(join(tokensDir, '_css-variables.scss'), `${[header('/*') + ' */', ...cssBlocks].join('\n')}\n`)

const fontFaces = plainTokens.filter(token => token.$extensions?.felixworks?.fontFaces).flatMap(token => {
    const faces: FontFace[] = token.$extensions!.felixworks.fontFaces
    const [family] = token.$value as string[]
    return faces.map(face => `@font-face {
  font-family: "${family}";
  src: url("./${relative(fontsDir, join(root, 'src', face.file))}") format("woff2");
  font-weight: ${face.weight};
  font-style: ${face.style};
  font-display: swap;
}`)
})
writeFileSync(join(fontsDir, 'fonts.css'), `${[header('/*') + ' */', ...fontFaces].join('\n')}\n`)

const resolvedThemes = Object.fromEntries(themes.map(theme => [
    theme.id,
    Object.fromEntries([...plainTokens.filter(token => token.$type === 'color'), ...themeTokens(theme)]
        .map(token => [token.name, css(token.$value, token.$type)])),
]))
const plain: Record<string, Record<string, string>> = {}
for (const token of plainTokens.filter(token => token.$type === 'dimension')) {
    plain[token.path[0]] = { ...plain[token.path[0]], [token.name]: css(token.$value, token.$type) }
}

writeFileSync(join(tokensDir, 'index.ts'), `${header('//')}
export const themes = ${JSON.stringify(resolvedThemes, null, 4)} as const

export const tokens = ${JSON.stringify(plain, null, 4)} as const

export type FwTheme = keyof typeof themes
`)

const themed = defaultTheme ? themeTokens(defaultTheme).length : 0
console.log(`✔ Built ${plainTokens.length} plain tokens, ${themed} themed tokens and ${fontFaces.length} font faces (themes: ${themes.map(theme => theme.id).join(', ') || 'none'})`)
