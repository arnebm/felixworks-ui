/**
 * Converts the tokens between this repo and the design system artifact, and compares them.
 *
 * The repo keeps W3C design tokens (DTCG) in src/tokens/*.tokens.json. The design system artifact keeps
 * `project/tokens.json`: one list of `{ name, value, usage }` per family, colours with a value per theme.
 * A token's artifact name is its DTCG path joined with `-` (`color.bg.field-hover` is `color-bg-field-hover`).
 * Back again, a `color-` name splits after its second segment and any other name after its first, so a path
 * that doesn't survive that round trip is reported.
 *
 * Usage:   yarn ds:tokens to-artifact <artifact tokens.json> [--base <ref>] [--ref <sha>] [--out <file>] [--prune]
 *          yarn ds:tokens from-artifact <artifact tokens.json> [--base <ref>] [--dry-run] [--prune]
 *          yarn ds:tokens diff <artifact tokens.json> [--base <ref>] [--json]
 *
 * - to-artifact: writes the repo's tokens into the artifact file (in place, or to --out). Keeps the file's
 *   `name`, `version`, `meta` and the usage notes the repo has no description for. --ref sets `meta.ref`.
 * - from-artifact: writes the artifact's tokens into src/tokens/*.tokens.json. A token whose resolved value
 *   didn't change is left alone, so its aliases stay. Run `yarn tokens` afterwards.
 * - diff: lists what differs. With --base (the artifact's `meta.ref`) it says which side changed each token.
 *
 * Pass --base <meta.ref> to the write commands too: then to-artifact carries only what code changed since then
 * (and conflicts, because main wins), and from-artifact only what the design system changed, so neither undoes
 * the other side's unsynced work. Tokens on only one side are reported and kept; --prune removes them.
 * Runs with plain Node (native TypeScript type stripping), so only erasable TS syntax is allowed here.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

type JsonObject = Record<string, unknown>
type DsValue = Record<string, string> | string

export interface DsToken {
    name: string
    usage?: string
    value: DsValue
}

export interface DsTheme {
    id: string
    name: string
}

export interface DsFamily {
    [key: string]: unknown
    themes?: DsTheme[]
    tokens: DsToken[]
}

export interface DsFont {
    family: string
    file: string
    style?: string
    weight: string
}

export interface DsStyle {
    family?: string
    fontSize: string
    fontWeight?: number | string
    lineHeight?: number | string
    name: string
    usage?: string
}

export interface DsGroup {
    family?: string
    name: string
    styles: DsStyle[]
}

export interface DsType {
    families: Record<string, string>
    fonts: DsFont[]
    groups: DsGroup[]
}

export interface DsTokens {
    [key: string]: unknown
    color?: DsFamily
    meta?: JsonObject
    type?: DsType
}

export interface RepoTheme {
    data: JsonObject
    default?: boolean
    file: string
    id: string
    name: string
}

export interface Repo {
    component: JsonObject
    primitive: JsonObject
    themes: RepoTheme[]
}

interface RepoToken {
    description?: string
    extensions?: JsonObject
    path: string[]
    type?: string
    value: unknown
}

interface Item {
    data: string
    key: string
    kind: 'family' | 'fonts' | 'style' | 'themes' | 'token'
    usage?: string
}

export interface Change {
    key: string
    kind: 'added' | 'changed' | 'removed'
    what: string
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const tokensDir = join(root, 'src/tokens')
const THEMED = new Set(['color', 'shadow'])
const NOT_FAMILIES = new Set(['meta', 'name', 'type', 'version'])

const isObject = (value: unknown): value is JsonObject => typeof value === 'object' && value !== null && !Array.isArray(value)

// Names

export const pathToName = (path: string[]) => path.join('-')

/**
 * Reads a flat name back as a token path. A group with a hyphen in its name (`back-link`) is only found when it is
 * passed in `groups`; without it the first hyphen ends the group.
 */
export function nameToPath(name: string, groups: Iterable<string> = []): string[] {
    const group = [...groups].filter(item => item.includes('-') && name.startsWith(`${item}-`))
        .sort((a, b) => b.length - a.length)[0]
    if (group) return [group, name.slice(group.length + 1)]
    const parts = name.split('-')
    if (parts[0] === 'color' && parts.length > 2) return ['color', parts[1], parts.slice(2).join('-')]
    return parts.length > 1 ? [parts[0], parts.slice(1).join('-')] : parts
}

/** Every top-level group in the token files. */
const groupsOf = (repo: Repo) => new Set([repo.primitive, repo.component, ...repo.themes.map(theme => theme.data)]
    .flatMap(data => Object.keys(data).filter(key => !key.startsWith('$'))))

const familyOf = (path: string[]) => (path[0] === 'space' ? 'spacing' : path[0])

// Reading the repo

function readJson(file: string, ref?: string): JsonObject {
    if (ref) {
        try {
            return JSON.parse(git('show', `${ref}:src/tokens/${file}`))
        }
        catch {
            return {}
        }
    }
    const path = join(tokensDir, file)
    return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {}
}

function git(...args: string[]): string {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
}

export function loadRepo(ref?: string): Repo {
    if (ref && !/^[\w./@+^~-]+$/.test(ref)) throw new Error(`Not a git ref: ${ref}`)
    const files = ref
        ? git('ls-tree', '--name-only', `${ref}:src/tokens`).split('\n')
        : readdirSync(tokensDir)
    const themes = files
        .filter(file => /^theme\..+\.tokens\.json$/.test(file))
        .map((file) => {
            const data = readJson(file, ref)
            const theme = ((data.$extensions as JsonObject)?.felixworks as JsonObject)?.theme as Omit<RepoTheme, 'data' | 'file'>
            return { ...theme, data, file }
        })
        .sort((a, b) => Number(Boolean(b.default)) - Number(Boolean(a.default)))
    return { component: readJson('component.tokens.json', ref), primitive: readJson('primitive.tokens.json', ref), themes }
}

function walk(node: JsonObject, path: string[] = [], inherited?: string, out: RepoToken[] = []): RepoToken[] {
    for (const [key, child] of Object.entries(node)) {
        if (key.startsWith('$') || !isObject(child)) continue
        const type = (child.$type as string | undefined) ?? inherited
        if ('$value' in child) {
            out.push({
                description: child.$description as string | undefined,
                extensions: child.$extensions as JsonObject | undefined,
                path: [...path, key],
                type,
                value: child.$value,
            })
        }
        else walk(child, [...path, key], type, out)
    }
    return out
}

function resolve(value: unknown, lookup: Map<string, RepoToken>, depth = 0): unknown {
    if (depth > 16) throw new Error('Token references go more than 16 deep')
    if (typeof value === 'string') {
        const whole = /^\{([^}]+)\}$/.exec(value)
        if (whole) {
            const target = lookup.get(whole[1])
            if (!target) throw new Error(`Unknown token reference ${value}`)
            return resolve(target.value, lookup, depth + 1)
        }
        return value.replace(/\{([^}]+)\}/g, (_, path: string) => String(resolve(`{${path}}`, lookup, depth + 1)))
    }
    if (Array.isArray(value)) return value.map(item => resolve(item, lookup, depth + 1))
    if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, resolve(item, lookup, depth + 1)]))
    return value
}

// Value formats

const px = (value: string) => (/^-?0px$/.test(value) ? '0' : value)
const quoteFont = (name: string) => (/[\s,]/.test(name) ? `"${name}"` : name)

export function shadowToCss(value: unknown): string {
    const shadows = (Array.isArray(value) ? value : [value]) as JsonObject[]
    if (!shadows.length) return 'none'
    return shadows.map((shadow) => {
        const spread = px(String(shadow.spread ?? '0')) === '0' ? [] : [px(String(shadow.spread))]
        return [...(shadow.inset ? ['inset'] : []), px(String(shadow.offsetX)), px(String(shadow.offsetY)), px(String(shadow.blur ?? '0')), ...spread, shadow.color].join(' ')
    }).join(', ')
}

function splitTopLevel(value: string, separator: RegExp): string[] {
    const parts: string[] = []
    let depth = 0
    let current = ''
    for (const char of value) {
        if (char === '(') depth++
        if (char === ')') depth--
        if (depth === 0 && separator.test(char)) {
            if (current.trim()) parts.push(current.trim())
            current = ''
        }
        else current += char
    }
    if (current.trim()) parts.push(current.trim())
    return parts
}

export function cssToShadow(css: string): unknown {
    if (css.trim() === 'none') return []
    const shadows = splitTopLevel(css, /,/).map((shadow) => {
        const parts = splitTopLevel(shadow, /\s/)
        const inset = parts.includes('inset')
        const lengths = parts.filter(part => /^-?\d*\.?\d+(px|rem|em)?$/.test(part)).map(part => (/^-?0$/.test(part) ? '0px' : part))
        const color = parts.filter(part => part !== 'inset' && !lengths.includes(part) && !/^-?0$/.test(part)).join(' ')
        if (lengths.length < 2 || lengths.length > 4 || !color) return undefined
        const [offsetX, offsetY, blur = '0px', spread = '0px'] = lengths
        return { ...(inset ? { inset: true } : {}), blur, color, offsetX, offsetY, spread }
    })
    if (shadows.some(shadow => !shadow)) return css
    return shadows.length === 1 ? shadows[0] : shadows
}

const stackToCss = (stack: unknown) => (Array.isArray(stack) ? stack.map(name => quoteFont(String(name))).join(', ') : String(stack))
const cssToStack = (css: string) => splitTopLevel(css, /,/).map(name => name.replace(/^["']|["']$/g, ''))

function canonical(value: unknown): string {
    if (typeof value === 'number') return String(value)
    if (typeof value !== 'string') return JSON.stringify(value)
    const text = value.trim().replace(/\s+/g, ' ').replace(/(^|[\s,(])-?0px\b/g, '$10')
    return /^#[0-9a-f]+$/i.test(text) ? text.toLowerCase() : text
}

function canonicalThemed(value: DsValue, themeIds: string[]): string {
    if (typeof value === 'string') return canonical(value)
    const ids = themeIds.length ? themeIds : Object.keys(value)
    const values = ids.map(id => canonical(value[id] ?? value[ids[0]]))
    if (values.every(item => item === values[0])) return values[0]
    return JSON.stringify(Object.fromEntries(ids.map((id, index) => [id, values[index]])))
}

const pick = (value: DsValue, id: string, first: string) => (typeof value === 'string' ? value : value[id] ?? value[first])

// Repo → artifact

/** The repo's tokens in the artifact's shape. `warnings` gets what the artifact can't hold. */
export function repoToDs(repo: Repo, warnings: string[] = []): DsTokens {
    const plain = [...walk(repo.primitive), ...walk(repo.component)]
    const themed = new Map(repo.themes.map(theme => [theme.id, walk(theme.data)]))
    const lookupFor = (id?: string) => new Map([...plain, ...(id ? themed.get(id) ?? [] : [])].map(token => [token.path.join('.'), token]))
    const lookups = new Map(repo.themes.map(theme => [theme.id, lookupFor(theme.id)]))
    const plainLookup = lookupFor(repo.themes[0]?.id)

    const families: Record<string, DsToken[]> = {}
    const type: DsType = { families: {}, fonts: [], groups: [] }
    const push = (family: string, token: DsToken) => (families[family] ??= []).push(token)
    const usage = (token: RepoToken) => (token.description ? { usage: token.description } : {})

    const groups = groupsOf(repo)
    function checkName(path: string[]) {
        const readBack = nameToPath(pathToName(path), groups)
        if (JSON.stringify(readBack) !== JSON.stringify(path)) {
            warnings.push(`${path.join('.')}: its name ${pathToName(path)} reads back as ${readBack.join('.')}. Rename it.`)
        }
    }

    function colorValue(value: unknown, lookup: Map<string, RepoToken>): string {
        const alias = typeof value === 'string' && /^\{([^}]+)\}$/.exec(value)
        if (alias && lookup.get(alias[1])?.type === 'color') return `{${pathToName(alias[1].split('.'))}}`
        return String(resolve(value, lookup))
    }

    function single(token: RepoToken, lookup: Map<string, RepoToken>): string {
        if (token.type === 'color') return colorValue(token.value, lookup)
        if (token.type === 'shadow') return shadowToCss(resolve(token.value, lookup))
        return String(resolve(token.value, lookup))
    }

    for (const token of plain) {
        if (token.type === 'fontFamily') {
            if (token.path[0] !== 'font' || token.path.length !== 2) warnings.push(`${token.path.join('.')}: font families live at font.<key>.`)
            const stack = resolve(token.value, plainLookup)
            type.families[token.path.slice(1).join('-')] = stackToCss(stack)
            const faces = ((token.extensions?.felixworks as JsonObject | undefined)?.fontFaces ?? []) as JsonObject[]
            const family = Array.isArray(stack) ? String(stack[0]) : cssToStack(String(stack))[0]
            for (const face of faces) {
                type.fonts.push({ family, file: String(face.file), style: String(face.style ?? 'normal'), weight: String(face.weight) })
            }
            continue
        }
        if (token.type === 'typography') {
            if (token.path.length < 2) warnings.push(`${token.path.join('.')}: a text style needs a group, like text.type-body-md.`)
            const value = token.value as JsonObject
            const resolved = resolve(value, plainLookup) as JsonObject
            const family = /^\{font\.([^}]+)\}$/.exec(String(value.fontFamily))?.[1]
            if (!family) warnings.push(`${token.path.join('.')}: fontFamily should reference a font.<key> token.`)
            const [groupName, ...rest] = token.path
            let group = type.groups.find(item => item.name === groupName)
            if (!group) type.groups.push(group = { family, name: groupName, styles: [] })
            group.styles.push({
                ...(family && family !== group.family ? { family } : {}),
                fontSize: String(resolved.fontSize),
                fontWeight: resolved.fontWeight as number,
                lineHeight: resolved.lineHeight as number | string,
                name: rest.join('-'),
                ...usage(token),
            })
            continue
        }
        checkName(token.path)
        const family = THEMED.has(token.type ?? '') ? String(token.type) : familyOf(token.path)
        push(family, { name: pathToName(token.path), value: single(token, plainLookup), ...usage(token) })
    }

    const [first] = repo.themes
    for (const token of first ? themed.get(first.id)! : []) {
        checkName(token.path)
        const key = token.path.join('.')
        const perTheme = Object.fromEntries(repo.themes.map((theme) => {
            const match = themed.get(theme.id)!.find(item => item.path.join('.') === key)
            return [theme.id, match ? single(match, lookups.get(theme.id)!) : undefined]
        })) as Record<string, string>
        if (THEMED.has(token.type ?? '')) {
            push(String(token.type), { name: pathToName(token.path), value: perTheme, ...usage(token) })
            continue
        }
        const values = Object.values(perTheme)
        if (values.some(value => value !== values[0])) {
            warnings.push(`${key}: a ${token.type ?? 'untyped'} token with a value per theme. The artifact holds one value; it gets the ${first.id} value.`)
        }
        push(familyOf(token.path), { name: pathToName(token.path), value: values[0], ...usage(token) })
    }

    const ds: DsTokens = {}
    if (repo.themes.length || families.color) {
        ds.color = { themes: repo.themes.map(({ id, name }) => ({ id, name })), tokens: families.color ?? [] }
    }
    ds.type = type
    for (const [family, tokens] of Object.entries(families)) {
        if (family !== 'color') ds[family] = { tokens }
    }
    return ds
}

// Comparing

const familyKeys = (ds: DsTokens) => Object.keys(ds).filter(key => !NOT_FAMILIES.has(key) && isObject(ds[key]) && Array.isArray((ds[key] as DsFamily).tokens))
const themeIdsOf = (ds: DsTokens) => (ds.color?.themes ?? []).map(theme => theme.id)

export function flatten(ds: DsTokens): Map<string, Item> {
    const items = new Map<string, Item>()
    const add = (item: Item) => items.set(item.key, item)
    const themeIds = themeIdsOf(ds)
    if (ds.color?.themes?.length) add({ data: JSON.stringify(ds.color.themes.map(({ id, name }) => ({ id, name }))), key: 'themes', kind: 'themes' })
    for (const family of familyKeys(ds)) {
        for (const token of (ds[family] as DsFamily).tokens) {
            add({ data: canonicalThemed(token.value, themeIds), key: `${family}/${token.name}`, kind: 'token', usage: token.usage })
        }
    }
    const type = ds.type ?? { families: {}, fonts: [], groups: [] }
    for (const [key, stack] of Object.entries(type.families ?? {})) add({ data: canonical(stack), key: `font/${key}`, kind: 'family' })
    const fonts = new Map<string, DsFont[]>()
    for (const font of type.fonts ?? []) fonts.set(font.family, [...fonts.get(font.family) ?? [], font])
    for (const [family, faces] of fonts) {
        const data = faces.map(face => `${face.file} ${face.weight} ${face.style ?? 'normal'}`).sort()
        add({ data: JSON.stringify(data), key: `fonts/${family}`, kind: 'fonts' })
    }
    for (const group of type.groups ?? []) {
        for (const style of group.styles) {
            const data = [style.family ?? group.family, style.fontSize, style.fontWeight, style.lineHeight].map(value => canonical(value ?? ''))
            add({ data: JSON.stringify(data), key: `style/${group.name}/${style.name}`, kind: 'style', usage: style.usage })
        }
    }
    return items
}

export function compare(from: DsTokens, to: DsTokens): Change[] {
    const a = flatten(from)
    const b = flatten(to)
    const changes: Change[] = []
    for (const [key, item] of b) {
        const old = a.get(key)
        if (!old) changes.push({ key, kind: 'added', what: 'new' })
        else if (old.data !== item.data) changes.push({ key, kind: 'changed', what: 'value' })
        else if ((old.usage ?? '') !== (item.usage ?? '') && item.usage !== undefined) changes.push({ key, kind: 'changed', what: 'usage' })
    }
    for (const key of a.keys()) if (!b.has(key)) changes.push({ key, kind: 'removed', what: 'gone' })
    return changes
}

export interface ThreeWay {
    both: string[]
    code: string[]
    conflict: string[]
    design: string[]
}

/** Which side changed each token since `base`: code (the repo), design (the artifact), both alike, or both differently. */
export function threeWay(base: DsTokens, code: DsTokens, design: DsTokens): ThreeWay {
    const [b, c, d] = [flatten(base), flatten(code), flatten(design)]
    const state = (item?: Item) => (item ? `${item.data}\u0000${item.usage ?? ''}` : undefined)
    const result: ThreeWay = { both: [], code: [], conflict: [], design: [] }
    for (const key of new Set([...b.keys(), ...c.keys(), ...d.keys()])) {
        const [sb, sc, sd] = [state(b.get(key)), state(c.get(key)), state(d.get(key))]
        if (sc === sd) {
            if (sb !== sc) result.both.push(key)
        }
        else if (sb === sc) result.design.push(key)
        else if (sb === sd) result.code.push(key)
        else result.conflict.push(key)
    }
    return result
}

// Repo → artifact file

/**
 * Puts merged items in the artifact's order, because that order is what the design system page shows.
 * Items the artifact already has keep their place. A new one goes next to its neighbour in `merged` whose
 * name shares the longer prefix (`blue-700` before `blue-900`, not after `beige-50`).
 */
export function keepOrder<T extends { name: string }>(merged: T[], existing: T[]): T[] {
    const byName = new Map(merged.map(item => [item.name, item]))
    const result = existing.filter(item => byName.has(item.name)).map(item => byName.get(item.name)!)
    const placed = new Set(result.map(item => item.name))
    const shared = (a: string, b?: string) => {
        let length = 0
        while (b && length < a.length && a[length] === b[length]) length++
        return length
    }
    merged.forEach((item, index) => {
        if (placed.has(item.name)) return
        const previous = merged.slice(0, index).reverse().find(other => placed.has(other.name))?.name
        const next = merged.slice(index + 1).find(other => placed.has(other.name))?.name
        const at = next !== undefined && (previous === undefined || shared(item.name, next) > shared(item.name, previous))
            ? result.findIndex(other => other.name === next)
            : previous === undefined ? result.length : result.findIndex(other => other.name === previous) + 1
        result.splice(at, 0, item)
        placed.add(item.name)
    })
    return result
}

export interface MergeOptions {
    /** Only these keys (from `threeWay`) come from the repo; the rest keep the artifact's side. */
    only?: Set<string>
    prune?: boolean
    ref?: string
    today?: string
}

export function mergeIntoArtifact(existing: DsTokens, fromRepo: DsTokens, options: MergeOptions = {}): { kept: string[], tokens: DsTokens } {
    const kept: string[] = []
    // With `only`, a key outside it keeps the artifact's side: a change made there that code doesn't have yet.
    const take = (key: string) => !options.only || options.only.has(key)
    const out: DsTokens = {}
    out.name = existing.name ?? 'Felixworks'
    out.version = existing.version ?? 1
    if (existing.meta || options.ref) {
        out.meta = { ...existing.meta, ...(options.ref ? { ref: options.ref, synced: options.today ?? new Date().toISOString().slice(0, 10) } : {}) }
    }

    const mergeTokens = (family: string, repoTokens: DsToken[], oldTokens: DsToken[]) => {
        const oldByName = new Map(oldTokens.map(token => [token.name, token]))
        const tokens = repoTokens.flatMap((token) => {
            const old = oldByName.get(token.name)
            if (!take(`${family}/${token.name}`)) return old ? [old] : []
            const usage = token.usage ?? old?.usage
            return [{ name: token.name, value: token.value, ...(usage ? { usage } : {}) }]
        })
        for (const token of oldTokens) {
            if (repoTokens.some(item => item.name === token.name)) continue
            if (!take(`${family}/${token.name}`)) {
                tokens.push(token)
                continue
            }
            kept.push(`${family}/${token.name}`)
            if (!options.prune) tokens.push(token)
        }
        return keepOrder(tokens, oldTokens)
    }

    const families = [...new Set(['color', ...familyKeys(fromRepo), ...familyKeys(existing)])]
    for (const family of families) {
        const repoFamily = fromRepo[family] as DsFamily | undefined
        const oldFamily = existing[family] as DsFamily | undefined
        const tokens = mergeTokens(family, repoFamily?.tokens ?? [], oldFamily?.tokens ?? [])
        if (family === 'type') continue
        if (!tokens.length && !repoFamily && !(family === 'color' && fromRepo.color?.themes?.length)) continue
        const merged: DsFamily = { ...oldFamily, tokens }
        if (family === 'color') merged.themes = (take('themes') ? fromRepo.color?.themes : oldFamily?.themes) ?? fromRepo.color?.themes ?? oldFamily?.themes ?? []
        if (family === 'color') out.color = merged
        out[family] = merged
        if (family === 'color' && !out.type) out.type = { families: {}, fonts: [], groups: [] }
    }

    const repoType = fromRepo.type ?? { families: {}, fonts: [], groups: [] }
    const oldType = existing.type ?? { families: {}, fonts: [], groups: [] }
    const typeOut: DsType = { ...oldType, families: {}, fonts: [], groups: [] }
    for (const [key, stack] of Object.entries(repoType.families)) {
        if (take(`font/${key}`)) typeOut.families[key] = stack
        else if (oldType.families?.[key]) typeOut.families[key] = oldType.families[key]
    }
    for (const [key, stack] of Object.entries(oldType.families ?? {})) {
        if (key in repoType.families) continue
        if (!take(`font/${key}`)) {
            typeOut.families[key] = stack
            continue
        }
        kept.push(`font/${key}`)
        if (!options.prune) typeOut.families[key] = stack
    }
    const repoFamilies = new Set(repoType.fonts.map(font => font.family))
    typeOut.fonts.push(...repoType.fonts.filter(font => take(`fonts/${font.family}`)))
    for (const font of oldType.fonts ?? []) {
        if (repoFamilies.has(font.family) && take(`fonts/${font.family}`)) continue
        if (repoFamilies.has(font.family) || !take(`fonts/${font.family}`)) {
            typeOut.fonts.push(font)
            continue
        }
        kept.push(`fonts/${font.family}`)
        if (!options.prune) typeOut.fonts.push(font)
    }
    const groupNames = keepOrder([...new Set([...repoType.groups.map(group => group.name), ...(oldType.groups ?? []).map(group => group.name)])].map(name => ({ name })), oldType.groups ?? []).map(group => group.name)
    for (const name of groupNames) {
        const repoGroup = repoType.groups.find(group => group.name === name)
        const oldGroup = (oldType.groups ?? []).find(group => group.name === name)
        const oldByName = new Map((oldGroup?.styles ?? []).map(style => [style.name, style]))
        const styles = (repoGroup?.styles ?? []).flatMap((style) => {
            const old = oldByName.get(style.name)
            if (!take(`style/${name}/${style.name}`)) return old ? [old] : []
            const usage = style.usage ?? old?.usage
            return [{ ...style, ...(usage ? { usage } : {}) }]
        })
        for (const style of oldGroup?.styles ?? []) {
            if ((repoGroup?.styles ?? []).some(item => item.name === style.name)) continue
            if (!take(`style/${name}/${style.name}`)) {
                styles.push(style)
                continue
            }
            kept.push(`style/${name}/${style.name}`)
            if (!options.prune) styles.push(style)
        }
        if (styles.length) typeOut.groups.push({ ...oldGroup, ...repoGroup, name, styles: keepOrder(styles, oldGroup?.styles ?? []) })
    }

    // Keep the file's other keys. The file is written with sorted keys (sortedJson), so order doesn't matter here.
    const ordered: DsTokens = { name: out.name, version: out.version }
    if (out.meta) ordered.meta = out.meta
    if (out.color) ordered.color = out.color
    ordered.type = typeOut
    for (const key of Object.keys(existing)) if (!(key in ordered) && !familyKeys(existing).includes(key)) ordered[key] = existing[key]
    for (const family of families) if (family !== 'color' && out[family]) ordered[family] = out[family]
    return { kept, tokens: ordered }
}

// Artifact → repo files

function nodeAt(data: JsonObject, path: string[]): JsonObject | undefined {
    let node: unknown = data
    for (const key of path) node = isObject(node) ? node[key] : undefined
    return isObject(node) && '$value' in node ? node : undefined
}

function setAt(data: JsonObject, path: string[], patch: JsonObject) {
    let node = data
    for (const key of path.slice(0, -1)) node = (node[key] ??= {}) as JsonObject
    const last = path[path.length - 1]
    node[last] = { ...(node[last] as JsonObject | undefined), ...patch }
}

function deleteAt(data: JsonObject, path: string[]) {
    const parents: JsonObject[] = [data]
    for (const key of path.slice(0, -1)) {
        const next = parents[parents.length - 1][key]
        if (!isObject(next)) return
        parents.push(next)
    }
    delete parents[parents.length - 1][path[path.length - 1]]
    for (let index = parents.length - 1; index > 0; index--) {
        if (Object.keys(parents[index]).some(key => !key.startsWith('$'))) break
        delete parents[index - 1][path[index - 1]]
    }
}

const NUMBER = /^-?\d*\.?\d+$/
const LENGTH = /^-?\d*\.?\d+(px|rem|em|%)$/

export interface ApplyOptions {
    /** Groups (`dropdown`) whose new tokens go to component.tokens.json. */
    componentGroups?: string[]
    /** Only these keys (from `threeWay`) come from the artifact; the rest keep the repo's side. */
    only?: Set<string>
    prune?: boolean
}

export interface ApplyResult {
    changes: string[]
    problems: string[]
    removedThemes: string[]
}

/** Writes the artifact's tokens into `repo` (mutated). Returns what changed and what needs a person. */
export function applyArtifact(repo: Repo, incoming: DsTokens, options: ApplyOptions = {}): ApplyResult {
    const take = (key: string) => !options.only || options.only.has(key)
    const result: ApplyResult = { changes: [], problems: [], removedThemes: [] }
    const current = repoToDs(repo)
    const now = flatten(current)
    const next = flatten(incoming)
    const incomingThemes = incoming.color?.themes ?? []
    const firstId = incomingThemes[0]?.id
    // A new component group (`tab-toggle`) is known by its component folder before it is in the token files.
    const groups = new Set([...groupsOf(repo), ...(options.componentGroups ?? [])])
    const toPath = (name: string) => nameToPath(name, groups)

    // Themes first, so token writes know every theme file.
    if (take('themes')) incomingThemes.forEach(({ id, name }, index) => {
        let theme = repo.themes.find(item => item.id === id)
        if (!theme) {
            theme = { data: {}, file: `theme.${id}.tokens.json`, id, name }
            repo.themes.push(theme)
            result.changes.push(`+ theme ${id} (${theme.file})`)
        }
        else if (theme.name !== name) result.changes.push(`~ theme ${id} is named ${name}`)
        theme.name = name
        theme.default = index === 0 ? true : undefined
        theme.data.$extensions = { ...(theme.data.$extensions as JsonObject), felixworks: { ...((theme.data.$extensions as JsonObject)?.felixworks as JsonObject), theme: { ...(index === 0 ? { default: true } : {}), id, name } } }
    })
    for (const theme of take('themes') ? [...repo.themes] : []) {
        if (!incomingThemes.length || incomingThemes.some(item => item.id === theme.id)) continue
        if (options.prune) {
            repo.themes.splice(repo.themes.indexOf(theme), 1)
            result.removedThemes.push(theme.file)
            result.changes.push(`- theme ${theme.id} (${theme.file})`)
        }
        else result.problems.push(`theme ${theme.id} is not in the artifact (kept; --prune removes ${theme.file})`)
    }
    if (take('themes')) repo.themes.sort((a, b) => incomingThemes.findIndex(item => item.id === a.id) - incomingThemes.findIndex(item => item.id === b.id))

    const plainFiles = [repo.primitive, repo.component]
    const themeHas = (path: string[]) => repo.themes.some(theme => nodeAt(theme.data, path))
    const plainFile = (path: string[]) => plainFiles.find(data => nodeAt(data, path))
    const newPlainFile = (path: string[]) => (path[0] in repo.component || options.componentGroups?.includes(path[0]) ? repo.component : repo.primitive)

    function dtcg(family: string, value: string, existingType?: string): JsonObject {
        if (family === 'color') {
            const alias = /^\{([^}]+)\}$/.exec(value)
            return { $type: 'color', $value: alias ? `{${toPath(alias[1]).join('.')}}` : value }
        }
        if (family === 'shadow') return { $type: 'shadow', $value: cssToShadow(value) }
        const type = existingType ?? (NUMBER.test(value) ? 'number' : LENGTH.test(value) || value === '0' ? 'dimension' : undefined)
        return { ...(type ? { $type: type } : {}), $value: type === 'number' ? Number(value) : value }
    }

    function writeToken(family: string, token: DsToken, valueChanged: boolean) {
        const path = toPath(token.name)
        const description = token.usage ? { $description: token.usage } : {}
        const oldToken = (current[family] as DsFamily | undefined)?.tokens.find(item => item.name === token.name)
        const themed = themeHas(path) || (!plainFile(path) && repo.themes.length > 0 && (family === 'shadow' || (family === 'color' && path[0] === 'color') || typeof token.value !== 'string'))
        if (themed) {
            for (const theme of repo.themes) {
                const value = pick(token.value, theme.id, firstId ?? theme.id)
                const node = nodeAt(theme.data, path)
                const same = node && oldToken && canonical(pick(oldToken.value, theme.id, current.color?.themes?.[0]?.id ?? theme.id)) === canonical(value)
                setAt(theme.data, path, valueChanged && !same ? { ...dtcg(family, value, node?.$type as string | undefined), ...description } : { ...(node ? {} : dtcg(family, value)), ...description })
            }
            return
        }
        const values = typeof token.value === 'string' ? [token.value] : incomingThemes.map(theme => pick(token.value, theme.id, firstId!))
        if (values.some(value => canonical(value) !== canonical(values[0]))) {
            result.problems.push(`${family}/${token.name}: now differs per theme, but the repo keeps it in ${plainFile(path) === repo.component ? 'component' : 'primitive'}.tokens.json. Move it to the theme files by hand.`)
            return
        }
        const file = plainFile(path) ?? newPlainFile(path)
        const node = nodeAt(file, path)
        setAt(file, path, valueChanged || !node ? { ...dtcg(family, values[0], node?.$type as string | undefined), ...description } : description)
    }

    const incomingFamilies = familyKeys(incoming)
    for (const [key, item] of next) {
        const old = now.get(key)
        const valueChanged = !old || old.data !== item.data
        const usageChanged = item.usage !== undefined && (old?.usage ?? '') !== item.usage
        if ((!valueChanged && !usageChanged) || !take(key)) continue
        result.changes.push(`${old ? '~' : '+'} ${key}${valueChanged ? '' : ' (usage)'}`)
        if (item.kind === 'themes') continue
        if (item.kind === 'token') {
            const [family, ...rest] = key.split('/')
            const token = (incoming[family] as DsFamily).tokens.find(entry => entry.name === rest.join('/'))!
            writeToken(family, token, valueChanged)
        }
        else if (item.kind === 'family') {
            const name = key.slice('font/'.length)
            setAt(repo.primitive, ['font', name], { $type: 'fontFamily', $value: cssToStack(incoming.type!.families[name]) })
        }
        else if (item.kind === 'fonts') {
            const family = key.slice('fonts/'.length)
            const target = walk(repo.primitive).find(token => token.type === 'fontFamily' && cssToStack(stackToCss(token.value))[0] === family)
            if (!target) {
                result.problems.push(`${key}: no font.<key> token has ${family} first in its stack.`)
                continue
            }
            const fontFaces = incoming.type!.fonts.filter(font => font.family === family)
                .map(font => ({ file: font.file.includes('/') ? font.file : `fonts/${font.file}`, style: font.style ?? 'normal', weight: Number(font.weight) }))
            const extensions = (target.extensions ?? {}) as JsonObject
            setAt(repo.primitive, target.path, { $extensions: { ...extensions, felixworks: { ...(extensions.felixworks as JsonObject), fontFaces } } })
        }
        else if (item.kind === 'style') {
            const [, groupName, ...rest] = key.split('/')
            const group = incoming.type!.groups.find(entry => entry.name === groupName)!
            const style = group.styles.find(entry => entry.name === rest.join('/'))!
            const family = style.family ?? group.family ?? Object.keys(incoming.type!.families)[0]
            const lineHeight = String(style.lineHeight ?? '')
            const value = {
                fontFamily: `{font.${family}}`,
                fontSize: style.fontSize,
                fontWeight: Number(style.fontWeight ?? 400),
                lineHeight: NUMBER.test(lineHeight) ? Number(lineHeight) : lineHeight,
            }
            const path = [groupName, style.name]
            const file = plainFile(path) ?? repo.primitive
            setAt(file, path, { ...(valueChanged ? { $type: 'typography', $value: value } : {}), ...(style.usage ? { $description: style.usage } : {}) })
        }
    }

    // Every theme file needs every themed token.
    for (const family of incomingFamilies) {
        for (const token of (incoming[family] as DsFamily).tokens) {
            const path = toPath(token.name)
            if (!themeHas(path) || repo.themes.every(theme => nodeAt(theme.data, path))) continue
            for (const theme of repo.themes) {
                if (!nodeAt(theme.data, path)) setAt(theme.data, path, dtcg(family, pick(token.value, theme.id, firstId ?? theme.id)))
            }
        }
    }

    for (const [key, item] of now) {
        if (next.has(key) || item.kind === 'themes' || !take(key)) continue
        if (!options.prune) {
            result.problems.push(`${key} is only in the repo (kept; --prune removes it)`)
            continue
        }
        result.changes.push(`- ${key}`)
        if (item.kind === 'token') {
            const path = toPath(key.slice(key.indexOf('/') + 1))
            for (const data of [...plainFiles, ...repo.themes.map(theme => theme.data)]) deleteAt(data, path)
        }
        else if (item.kind === 'family') deleteAt(repo.primitive, ['font', key.slice('font/'.length)])
        else if (item.kind === 'style') deleteAt(repo.primitive, key.split('/').slice(1, 3))
        else if (item.kind === 'fonts') {
            const family = key.slice('fonts/'.length)
            const target = walk(repo.primitive).find(token => token.type === 'fontFamily' && cssToStack(stackToCss(token.value))[0] === family)
            if (target) {
                const node = nodeAt(repo.primitive, target.path)!
                delete ((node.$extensions as JsonObject | undefined)?.felixworks as JsonObject | undefined)?.fontFaces
            }
        }
    }
    return result
}

// CLI

/**
 * The design system without its provisional tokens: those whose usage starts with "Provisional". They stay in the
 * design system until the first component that needs them brings them into code, in that component's PR.
 */
export function withoutProvisional(ds: DsTokens): DsTokens {
    const out: DsTokens = { ...ds }
    for (const family of familyKeys(ds)) {
        const tokens = (ds[family] as DsFamily).tokens
        out[family] = { ...(ds[family] as DsFamily), tokens: tokens.filter(token => !token.usage?.startsWith('Provisional')) }
    }
    return out
}

function readArtifact(file: string): DsTokens {
    if (!existsSync(file)) throw new Error(`No artifact tokens file at ${file}. Read project/tokens.json from the artifact first.`)
    return JSON.parse(readFileSync(file, 'utf8'))
}

/**
 * JSON with every object's keys in ascending, case-insensitive order, as ESLint's `jsonc/sort-keys` wants.
 * Array order is kept (a font stack's order matters). Written by hand because JSON.stringify always puts
 * integer-like keys first (`"2"`, `"3"`, then `"2-5"`).
 */
export function sortedJson(value: unknown, indent = ''): string {
    const inner = `${indent}  `
    if (Array.isArray(value)) {
        if (!value.length) return '[]'
        return `[\n${value.map(item => `${inner}${sortedJson(item, inner)}`).join(',\n')}\n${indent}]`
    }
    if (isObject(value)) {
        const keys = Object.keys(value).filter(key => value[key] !== undefined)
            .sort((a, b) => (a.toLowerCase() < b.toLowerCase() ? -1 : a.toLowerCase() > b.toLowerCase() ? 1 : 0))
        if (!keys.length) return '{}'
        return `{\n${keys.map(key => `${inner}${JSON.stringify(key)}: ${sortedJson(value[key], inner)}`).join(',\n')}\n${indent}}`
    }
    return JSON.stringify(value)
}

const write = (file: string, data: unknown) => writeFileSync(file, `${sortedJson(data)}\n`)

function componentGroups(): string[] {
    return readdirSync(join(root, 'src/components'))
        .filter(name => name.startsWith('Fw'))
        .map(name => name.slice(2).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase())
}

function main() {
    const { positionals, values } = parseArgs({
        allowPositionals: true,
        options: {
            base: { type: 'string' },
            'dry-run': { type: 'boolean' },
            json: { type: 'boolean' },
            out: { type: 'string' },
            prune: { type: 'boolean' },
            ref: { type: 'string' },
        },
    })
    const [command, artifactFile] = positionals
    if (!command || !artifactFile) {
        console.error('Usage: yarn ds:tokens <to-artifact|from-artifact|diff> <artifact tokens.json> [options]')
        process.exit(1)
    }
    const warnings: string[] = []
    const artifact = readArtifact(artifactFile)
    // Provisional tokens are design-only: never applied to code, never reported as a difference.
    const core = withoutProvisional(artifact)
    const repo = loadRepo()

    const sides = values.base ? threeWay(repoToDs(loadRepo(values.base)), repoToDs(repo), core) : undefined
    if (sides && command !== 'diff') {
        for (const key of sides.conflict) console.log(`! ${key} changed on both sides since ${values.base}: main wins${command === 'from-artifact' ? ', so it is not applied. Redo the design change on top of main.' : '.'}`)
    }
    else if (command !== 'diff') console.log('! No --base: every difference is applied, including changes the other side made since the last sync.')

    if (command === 'to-artifact') {
        const only = sides && new Set([...sides.code, ...sides.conflict])
        const { kept, tokens } = mergeIntoArtifact(artifact, repoToDs(repo, warnings), { only, prune: values.prune, ref: values.ref })
        const changes = compare(artifact, tokens)
        write(values.out ?? artifactFile, tokens)
        for (const change of changes) console.log(`${{ added: '+', changed: '~', removed: '-' }[change.kind]} ${change.key}${change.what === 'usage' ? ' (usage)' : ''}`)
        for (const key of kept) console.log(`! ${key} is only in the artifact (${values.prune ? 'removed' : 'kept; --prune removes it'})`)
        console.log(`✔ ${changes.length} change(s) written to ${values.out ?? artifactFile}${values.ref ? `, meta.ref ${values.ref}` : ''}`)
    }
    else if (command === 'from-artifact') {
        const only = sides && new Set(sides.design)
        const result = applyArtifact(repo, core, { componentGroups: componentGroups(), only, prune: values.prune })
        for (const line of result.changes) console.log(line)
        for (const line of result.problems) console.log(`! ${line}`)
        if (!values['dry-run']) {
            write(join(tokensDir, 'primitive.tokens.json'), repo.primitive)
            write(join(tokensDir, 'component.tokens.json'), repo.component)
            for (const theme of repo.themes) write(join(tokensDir, theme.file), theme.data)
            for (const file of result.removedThemes) rmSync(join(tokensDir, file))
        }
        console.log(`✔ ${result.changes.length} change(s)${values['dry-run'] ? ' (dry run, nothing written)' : ' written to src/tokens. Run yarn tokens.'}`)
    }
    else if (command === 'diff') {
        const code = repoToDs(repo, warnings)
        if (sides) {
            const result = sides
            if (values.json) console.log(JSON.stringify(result, null, 2))
            else {
                const section = (title: string, keys: string[]) => keys.length && console.log(`${title}\n${keys.map(key => `  ${key}`).join('\n')}`)
                section(`Changed in code since ${values.base} (code → design):`, result.code)
                section('Changed in the design system (design → code):', result.design)
                section('Changed on both sides, differently (main wins):', result.conflict)
                section('Changed on both sides, the same way (in sync):', result.both)
                if (!result.code.length && !result.design.length && !result.conflict.length) console.log('✔ In sync')
            }
        }
        else {
            const changes = compare(code, core)
            if (values.json) console.log(JSON.stringify(changes, null, 2))
            else if (!changes.length) console.log('✔ In sync')
            else for (const change of changes) console.log(`${{ added: 'only in the artifact', changed: `differs (${change.what})`, removed: 'only in the repo' }[change.kind]}: ${change.key}`)
        }
    }
    else {
        console.error(`Unknown command ${command}`)
        process.exit(1)
    }
    for (const warning of warnings) console.warn(`⚠ ${warning}`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
