import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { bumpOf, changelogFiles, nextVersion, parseEntries, readEntries, releaseChangelog, releasePackageJson, requiredBump, today } from '../release'

const header = '| Date | PR | Change | Spec | Breaking |\n| --- | --- | --- | --- | --- |'
const changelog = `# Changelog

Intro.

## 0.5.0 (2026-12-02)

${header}
| 2026-12-02 | CLAUD-89 | Old change. | — | Yes |
`
const breakingRow = '| 2026-12-03 | ds-sync | Removed a token. | — | Yes |'
const plainRow = '| 2026-12-04 | #12 | Docs \\| tooling. | — | No |'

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

    it('reads the rows of a changelog file', () => {
        expect(parseEntries('a.md', `${breakingRow}\n${plainRow}\n`)).toEqual([
            { breaking: true, date: '2026-12-03', row: breakingRow },
            { breaking: false, date: '2026-12-04', row: plainRow },
        ])
        expect(parseEntries('a.md', '| 2026-12-03 | #1 | Change. | — | Yes: `x` removed |')[0].breaking).toBe(true)
    })

    it('refuses a changelog file with anything but rows', () => {
        expect(() => parseEntries('a.md', '\n')).toThrow(/a\.md is empty/)
        expect(() => parseEntries('a.md', header)).toThrow(/a\.md/)
        expect(() => parseEntries('a.md', 'Added a thing.')).toThrow(/a\.md/)
        expect(() => parseEntries('a.md', '| 2026-12-03 | #1 | Change. | No |')).toThrow(/a\.md/)
        expect(() => parseEntries('a.md', '| 2026-12-03 | #1 | Change. | — | Maybe |')).toThrow(/a\.md/)
    })

    it('collects the files newest first, without the README', () => {
        const dir = mkdtempSync(join(tmpdir(), 'changelog-'))
        try {
            writeFileSync(join(dir, 'README.md'), '# How to')
            writeFileSync(join(dir, 'a.md'), `${breakingRow}\n`)
            writeFileSync(join(dir, 'b.md'), plainRow)
            expect(changelogFiles(dir)).toEqual(['a.md', 'b.md'])
            expect(readEntries(dir).map(entry => entry.row)).toEqual([plainRow, breakingRow])
        }
        finally {
            rmSync(dir, { recursive: true })
        }
    })

    it('requires a major version for breaking changes, or a minor one before 1.0', () => {
        const breaking = parseEntries('a.md', `${breakingRow}\n${plainRow}`)
        expect(requiredBump('0.5.0', breaking)).toBe('minor')
        expect(requiredBump('1.2.0', breaking)).toBe('major')
        expect(requiredBump('1.2.0', parseEntries('a.md', plainRow))).toBe('patch')
    })

    it('adds the new version above the previous one', () => {
        const released = releaseChangelog(changelog, parseEntries('a.md', breakingRow), '0.6.0', '2026-12-04')
        expect(released).toBe(changelog.replace('## 0.5.0', `## 0.6.0 (2026-12-04)\n\n${header}\n${breakingRow}\n\n## 0.5.0`))
    })

    it('refuses an Unreleased section in CHANGELOG.md', () => {
        expect(() => releaseChangelog(`## Unreleased\n\n${changelog}`, [], '0.6.0', '2026-12-04')).toThrow(/changelog\//)
    })

    it('can release the changelog files in this repo', () => {
        const entries = readEntries(join(process.cwd(), 'changelog'))
        const current = readFileSync(join(process.cwd(), 'CHANGELOG.md'), 'utf8')
        expect(() => releaseChangelog(current, entries, '99.0.0', '2026-12-04')).not.toThrow()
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
