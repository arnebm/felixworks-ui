import { describe, expect, it } from 'vitest'
import { bumpOf, nextVersion, readUnreleased, releaseChangelog, releasePackageJson, requiredBump, today } from '../release'

const header = '| Date | PR | Change | Spec | Breaking |\n| --- | --- | --- | --- | --- |'
const changelog = `# Changelog

Intro.

## Unreleased

${header}
| 2026-12-03 | ds-sync | Removed a token. | — | Yes |
| 2026-12-03 | ds-sync | Docs \\| tooling. | — | No |

## 0.5.0 (2026-12-02)

${header}
| 2026-12-02 | CLAUD-89 | Old change. | — | Yes |
`

describe('release', () => {
    it('computes the next version', () => {
        expect(nextVersion('0.5.0', 'patch')).toBe('0.5.1')
        expect(nextVersion('0.5.3', 'minor')).toBe('0.6.0')
        expect(nextVersion('0.5.3', 'major')).toBe('1.0.0')
        expect(nextVersion('0.5.0', '0.7.0')).toBe('0.7.0')
        expect(() => nextVersion('0.5.0', 'v0.6.0')).toThrow()
    })

    it('names the bump and refuses a version that is not higher', () => {
        expect(bumpOf('0.5.0', '0.5.1')).toBe('patch')
        expect(bumpOf('0.5.9', '0.6.0')).toBe('minor')
        expect(bumpOf('0.5.0', '1.0.0')).toBe('major')
        expect(() => bumpOf('0.5.0', '0.5.0')).toThrow(/not higher/)
        expect(() => bumpOf('1.2.0', '0.9.0')).toThrow(/not higher/)
    })

    it('reads only the Unreleased rows', () => {
        expect(readUnreleased(changelog)).toEqual({ breaking: 1, rows: 2 })
        expect(readUnreleased(`## Unreleased\n\n${header}\n\n## 0.5.0 (2026-12-02)\n\n${header}\n| a | b | c | d | Yes |\n`)).toEqual({ breaking: 0, rows: 0 })
        expect(() => readUnreleased('# Changelog\n')).toThrow(/Unreleased/)
    })

    it('requires a major version for breaking changes, or a minor one before 1.0', () => {
        expect(requiredBump('0.5.0', { breaking: 1, rows: 2 })).toBe('minor')
        expect(requiredBump('1.2.0', { breaking: 1, rows: 2 })).toBe('major')
        expect(requiredBump('1.2.0', { breaking: 0, rows: 2 })).toBe('patch')
    })

    it('dates the Unreleased section and opens a new one', () => {
        const released = releaseChangelog(changelog, '0.6.0', '2026-12-04')
        expect(released).toContain(`## Unreleased\n\n${header}\n\n## 0.6.0 (2026-12-04)\n\n${header}\n| 2026-12-03 | ds-sync | Removed a token.`)
        expect(released).toContain('## 0.5.0 (2026-12-02)')
        expect(readUnreleased(released)).toEqual({ breaking: 0, rows: 0 })
    })

    it('sets the version in package.json and keeps the rest', () => {
        const json = '{\n  "name": "felixworks-ui",\n  "version": "0.5.0",\n  "private": true\n}\n'
        expect(releasePackageJson(json, '0.6.0')).toBe(json.replace('0.5.0', '0.6.0'))
        expect(() => releasePackageJson('{}', '0.6.0')).toThrow(/version/)
    })

    it('formats today as a local date', () => {
        expect(today(new Date(2026, 0, 5))).toBe('2026-01-05')
    })
})
