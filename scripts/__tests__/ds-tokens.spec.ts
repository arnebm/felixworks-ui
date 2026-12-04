import { describe, expect, it } from 'vitest'
import { applyArtifact, compare, cssToShadow, mergeIntoArtifact, nameToPath, repoToDs, shadowToCss, sortedJson, threeWay, withoutProvisional } from '../ds-tokens'

import type { DsFamily, DsTokens, Repo } from '../ds-tokens'

const fixture = (): Repo => ({
    component: {
        dropdown: { height: { $type: 'dimension', $value: '40px', $description: 'Field height.' } },
    },
    primitive: {
        beige: { 50: { $type: 'color', $value: '#f7f5f1' } },
        blue: { 900: { $type: 'color', $value: '#03233a' } },
        font: {
            sans: {
                $type: 'fontFamily',
                $value: ['Basier Circle', 'system-ui', 'sans-serif'],
                $extensions: { felixworks: { fontFaces: [{ file: 'fonts/basier-regular.woff2', style: 'normal', weight: 400 }] } },
            },
        },
        opacity: { disabled: { $type: 'number', $value: 0.3 } },
        space: { '2-5': { $type: 'dimension', $value: '0.625rem', $description: 'Option padding.' } },
        text: {
            'type-body-md': { $type: 'typography', $value: { fontFamily: '{font.sans}', fontSize: '1rem', fontWeight: 400, lineHeight: 1.25 } },
        },
    },
    themes: [
        {
            data: {
                $extensions: { felixworks: { theme: { default: true, id: 'light', name: 'Beige wall' } } },
                color: { bg: { page: { $type: 'color', $value: '{beige.50}', $description: 'The wall.' } } },
                shadow: { overlay: { $type: 'shadow', $value: { blur: '16px', color: 'rgba(0, 0, 0, 0.05)', offsetX: '0px', offsetY: '16px', spread: '0px' } } },
            },
            default: true,
            file: 'theme.light.tokens.json',
            id: 'light',
            name: 'Beige wall',
        },
        {
            data: {
                $extensions: { felixworks: { theme: { id: 'dark', name: 'Blue wall' } } },
                color: { bg: { page: { $type: 'color', $value: '{blue.900}', $description: 'The wall.' } } },
                shadow: { overlay: { $type: 'shadow', $value: { blur: '16px', color: 'rgba(0, 0, 0, 0.3)', offsetX: '0px', offsetY: '16px', spread: '0px' } } },
            },
            file: 'theme.dark.tokens.json',
            id: 'dark',
            name: 'Blue wall',
        },
    ],
})

const tokenOf = (ds: DsTokens, family: string, name: string) => (ds[family] as DsFamily).tokens.find(token => token.name === name)

describe('ds-tokens', () => {
    it('names tokens by path and reads them back', () => {
        expect(nameToPath('color-bg-field-hover')).toEqual(['color', 'bg', 'field-hover'])
        expect(nameToPath('space-2-5')).toEqual(['space', '2-5'])
        expect(nameToPath('dropdown-menu-max-height')).toEqual(['dropdown', 'menu-max-height'])
    })

    it('reads a group with a hyphen in its name back when it knows the group', () => {
        expect(nameToPath('back-link-color')).toEqual(['back', 'link-color'])
        expect(nameToPath('back-link-color', ['back-link'])).toEqual(['back-link', 'color'])
        expect(nameToPath('tab-toggle-indicator-height', ['tab', 'tab-toggle'])).toEqual(['tab-toggle', 'indicator-height'])
        expect(nameToPath('color-bg-page', ['back-link'])).toEqual(['color', 'bg', 'page'])

        const repo = fixture()
        repo.component['back-link'] = { color: { $type: 'color', $value: '{beige.50}' } }
        const warnings: string[] = []
        const ds = repoToDs(repo, warnings)
        expect(warnings).toEqual([])

        // Design to code: an existing group, and a new one known only by its component folder.
        tokenOf(ds, 'color', 'back-link-color')!.value = '{blue-900}'
        ds.color!.tokens.push({ name: 'tab-toggle-color', value: '{beige-50}' })
        const result = applyArtifact(repo, ds, { componentGroups: ['back-link', 'tab-toggle'] })
        expect(result.problems).toEqual([])
        expect(repo.component).toHaveProperty(['back-link', 'color', '$value'], '{blue.900}')
        expect(repo.component).toHaveProperty(['tab-toggle', 'color', '$value'], '{beige.50}')
        expect(repo.component).not.toHaveProperty('back')
        expect(repo.component).not.toHaveProperty('tab')
    })

    it('converts the repo to the artifact shape', () => {
        const warnings: string[] = []
        const ds = repoToDs(fixture(), warnings)
        expect(warnings).toEqual([])
        expect(ds.color?.themes).toEqual([{ id: 'light', name: 'Beige wall' }, { id: 'dark', name: 'Blue wall' }])
        expect(tokenOf(ds, 'color', 'color-bg-page')).toEqual({ name: 'color-bg-page', usage: 'The wall.', value: { dark: '{blue-900}', light: '{beige-50}' } })
        expect(tokenOf(ds, 'spacing', 'space-2-5')).toEqual({ name: 'space-2-5', usage: 'Option padding.', value: '0.625rem' })
        expect(tokenOf(ds, 'opacity', 'opacity-disabled')?.value).toBe('0.3')
        expect(tokenOf(ds, 'dropdown', 'dropdown-height')?.value).toBe('40px')
        expect(tokenOf(ds, 'shadow', 'shadow-overlay')?.value).toEqual({ dark: '0 16px 16px rgba(0, 0, 0, 0.3)', light: '0 16px 16px rgba(0, 0, 0, 0.05)' })
        expect(ds.type?.families).toEqual({ sans: '"Basier Circle", system-ui, sans-serif' })
        expect(ds.type?.fonts).toEqual([{ family: 'Basier Circle', file: 'fonts/basier-regular.woff2', style: 'normal', weight: '400' }])
        expect(ds.type?.groups).toEqual([{ family: 'sans', name: 'text', styles: [{ fontSize: '1rem', fontWeight: 400, lineHeight: 1.25, name: 'type-body-md' }] }])
    })

    it('warns about a path whose name does not read back', () => {
        const repo = fixture()
        repo.primitive.red = { dark: { 500: { $type: 'color', $value: '#000000' } } }
        const warnings: string[] = []
        repoToDs(repo, warnings)
        expect(warnings.join()).toContain('red.dark.500')
    })

    it('round-trips through an empty repo', () => {
        const ds = repoToDs(fixture())
        const empty: Repo = { component: {}, primitive: {}, themes: [] }
        const result = applyArtifact(empty, ds, { componentGroups: ['dropdown'] })
        expect(result.problems).toEqual([])
        expect(compare(ds, repoToDs(empty))).toEqual([])
        expect(empty.component).toHaveProperty('dropdown.height.$value', '40px')
        expect(empty.themes.map(theme => theme.file)).toEqual(['theme.light.tokens.json', 'theme.dark.tokens.json'])
    })

    it('changes only what the artifact changed, keeping aliases', () => {
        const repo = fixture()
        const ds = repoToDs(fixture())
        tokenOf(ds, 'color', 'color-bg-page')!.value = { dark: '{blue-900}', light: '#ffffff' }
        tokenOf(ds, 'spacing', 'space-2-5')!.usage = 'Padding of an option.'
        const result = applyArtifact(repo, ds)
        expect(result.changes).toEqual(['~ color/color-bg-page', '~ spacing/space-2-5 (usage)'])
        expect(repo.themes[0].data).toHaveProperty('color.bg.page.$value', '#ffffff')
        expect(repo.themes[1].data).toHaveProperty('color.bg.page.$value', '{blue.900}')
        expect(repo.primitive).toHaveProperty('space.2-5.$description', 'Padding of an option.')
    })

    it('adds a semantic colour to every theme file', () => {
        const repo = fixture()
        const ds = repoToDs(fixture())
        ds.color!.tokens.push({ name: 'color-text-default', value: '{blue-900}' })
        applyArtifact(repo, ds)
        for (const theme of repo.themes) expect(theme.data).toHaveProperty('color.text.default.$value', '{blue.900}')
    })

    it('keeps tokens that are only in the repo unless pruned', () => {
        const ds = repoToDs(fixture())
        ;(ds.opacity as DsFamily).tokens = []
        const kept = fixture()
        expect(applyArtifact(kept, ds).problems).toEqual(['opacity/opacity-disabled is only in the repo (kept; --prune removes it)'])
        expect(kept.primitive).toHaveProperty('opacity.disabled')
        const pruned = fixture()
        applyArtifact(pruned, ds, { prune: true })
        expect(pruned.primitive).not.toHaveProperty('opacity')
    })

    it('merges into the artifact file, keeping meta and usage notes', () => {
        const ds = repoToDs(fixture())
        const existing: DsTokens = {
            meta: { ref: 'aaaaaaa', repo: 'arnebm/felixworks-ui' },
            name: 'Felixworks',
            radius: { tokens: [{ name: 'radius-md', usage: 'Cards.', value: '8px' }] },
            spacing: { tokens: [{ name: 'space-2-5', usage: 'Old note.', value: '0.5rem' }] },
            version: 1,
        }
        const { kept, tokens } = mergeIntoArtifact(existing, ds, { ref: 'bbbbbbb', today: '2026-12-03' })
        expect(tokens.meta).toEqual({ ref: 'bbbbbbb', repo: 'arnebm/felixworks-ui', synced: '2026-12-03' })
        expect(tokenOf(tokens, 'spacing', 'space-2-5')).toEqual({ name: 'space-2-5', usage: 'Option padding.', value: '0.625rem' })
        expect(kept).toEqual(['radius/radius-md'])
        expect(tokenOf(tokens, 'radius', 'radius-md')).toBeDefined()
        expect(mergeIntoArtifact(existing, ds, { prune: true }).tokens.radius).toBeUndefined()
    })

    it('keeps the artifact order and puts a new token after the one it follows in the repo', () => {
        const repo = fixture()
        repo.primitive.blue = { 700: { $type: 'color', $value: '#123456' }, 900: { $type: 'color', $value: '#03233a' } }
        const ds = repoToDs(repo)
        const existing: DsTokens = {
            color: { themes: ds.color!.themes, tokens: [
                { name: 'color-bg-page', value: { dark: '{blue-900}', light: '{beige-50}' } },
                { name: 'blue-900', value: '#03233a' },
                { name: 'beige-50', value: '#f7f5f1' },
            ] },
            name: 'Felixworks',
            version: 1,
        }
        const { tokens } = mergeIntoArtifact(existing, ds)
        expect((tokens.color as DsFamily).tokens.map(token => token.name)).toEqual(['color-bg-page', 'blue-700', 'blue-900', 'beige-50'])
    })

    it('leaves provisional tokens in the design system', () => {
        const ds = repoToDs(fixture())
        ds.color!.tokens.push({ name: 'color-bg-muted', usage: 'Provisional: added in the pull request of the first component that needs it.', value: '{beige-50}' })
        const repo = fixture()
        applyArtifact(repo, withoutProvisional(ds))
        expect(repo.themes[0].data).not.toHaveProperty('color.bg.muted')
        expect(compare(repoToDs(repo), withoutProvisional(ds))).toEqual([])
    })

    it('tells which side changed a token', () => {
        const base = repoToDs(fixture())
        const code = repoToDs(fixture())
        const design = repoToDs(fixture())
        tokenOf(code, 'spacing', 'space-2-5')!.value = '0.75rem'
        tokenOf(design, 'opacity', 'opacity-disabled')!.value = '0.4'
        tokenOf(code, 'dropdown', 'dropdown-height')!.value = '44px'
        tokenOf(design, 'dropdown', 'dropdown-height')!.value = '48px'
        expect(threeWay(base, code, design)).toEqual({
            both: [],
            code: ['spacing/space-2-5'],
            conflict: ['dropdown/dropdown-height'],
            design: ['opacity/opacity-disabled'],
        })
    })

    it('converts shadows both ways', () => {
        const shadow = { blur: '16px', color: 'rgba(0, 0, 0, 0.05)', offsetX: '0px', offsetY: '16px', spread: '0px' }
        expect(cssToShadow(shadowToCss(shadow))).toEqual(shadow)
        expect(cssToShadow('inset 0 1px 2px 0 #000, 0 0 4px rgb(0 0 0 / 50%)')).toEqual([
            { blur: '2px', color: '#000', inset: true, offsetX: '0px', offsetY: '1px', spread: '0px' },
            { blur: '4px', color: 'rgb(0 0 0 / 50%)', offsetX: '0px', offsetY: '0px', spread: '0px' },
        ])
    })

    it('applies only the keys it is given, in both directions', () => {
        const design = repoToDs(fixture())
        tokenOf(design, 'opacity', 'opacity-disabled')!.value = '0.4'
        tokenOf(design, 'spacing', 'space-2-5')!.value = '0.5rem'

        const repo = fixture()
        const result = applyArtifact(repo, design, { only: new Set(['opacity/opacity-disabled']) })
        expect(result.changes).toEqual(['~ opacity/opacity-disabled'])
        expect(repo.primitive).toHaveProperty('opacity.disabled.$value', 0.4)
        expect(repo.primitive).toHaveProperty('space.2-5.$value', '0.625rem')

        const { tokens } = mergeIntoArtifact(design, repoToDs(fixture()), { only: new Set(['spacing/space-2-5']) })
        expect(tokenOf(tokens, 'spacing', 'space-2-5')?.value).toBe('0.625rem')
        expect(tokenOf(tokens, 'opacity', 'opacity-disabled')?.value).toBe('0.4')
    })

    it('writes JSON with keys sorted the way the linter wants', () => {
        const json = sortedJson({ space: { 3: 'c', '2-5': 'b', 2: 'a' }, Beta: [2, 1], alpha: {}, $value: 1 })
        expect(json).toBe('{\n  "$value": 1,\n  "alpha": {},\n  "Beta": [\n    2,\n    1\n  ],\n  "space": {\n    "2": "a",\n    "2-5": "b",\n    "3": "c"\n  }\n}')
        expect(JSON.parse(json)).toEqual({ $value: 1, alpha: {}, Beta: [2, 1], space: { 2: 'a', '2-5': 'b', 3: 'c' } })
    })
})
