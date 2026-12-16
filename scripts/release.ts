/**
 * Cuts a release from `main` (see "Releases" in AGENTS.md).
 *
 * Usage:   yarn release <major|minor|patch|X.Y.Z> [--dry-run]
 * Example: yarn release minor
 *
 * Unreleased changes are files in `changelog/`, one per pull request (see changelog/README.md), so
 * pull requests don't conflict in CHANGELOG.md. The script checks that `main` is clean and up to
 * date with `origin/main`, that there are changelog files and that the version is big enough for
 * them (a breaking row needs a major version, or a minor one before 1.0). Then it runs the library
 * build, sets `version` in package.json, moves the rows to a new `## X.Y.Z (YYYY-MM-DD)` section in
 * CHANGELOG.md, deletes the files, commits `Release vX.Y.Z` and creates the annotated tag `vX.Y.Z`.
 * It does not push: it prints the command for that. `--dry-run` only reports what it would do.
 *
 * Runs with plain Node (native TypeScript type stripping), so only erasable TS syntax is allowed here.
 */
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export type Bump = 'major' | 'minor' | 'patch'

export interface Entry {
    /** The Breaking column starts with `Yes`. */
    breaking: boolean
    /** The Date column, `YYYY-MM-DD`. */
    date: string
    /** The table row as written. */
    row: string
}

const BUMPS: Bump[] = ['patch', 'minor', 'major']
const TABLE_HEADER = '| Date | PR | Change | Spec | Breaking |\n| --- | --- | --- | --- | --- |'

export function parseVersion(version: string): [number, number, number] {
    const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version)
    if (!match) throw new Error(`"${version}" is not a version like 1.2.3.`)
    return [Number(match[1]), Number(match[2]), Number(match[3])]
}

/** The version after `current` for a bump name, or `target` itself when it is a version. */
export function nextVersion(current: string, target: string): string {
    const [major, minor, patch] = parseVersion(current)
    if (target === 'major') return `${major + 1}.0.0`
    if (target === 'minor') return `${major}.${minor + 1}.0`
    if (target === 'patch') return `${major}.${minor}.${patch + 1}`
    parseVersion(target)
    return target
}

/** Which part changed from `current` to `next`; throws when `next` is not higher. */
export function bumpOf(current: string, next: string): Bump {
    const a = parseVersion(current)
    const b = parseVersion(next)
    for (let i = 0; i < 3; i++) {
        if (b[i] > a[i]) return (['major', 'minor', 'patch'] as const)[i]
        if (b[i] < a[i]) break
    }
    throw new Error(`${next} is not higher than the current version ${current}.`)
}

/** The smallest bump the entries allow: breaking needs major, or minor before 1.0. */
export function requiredBump(current: string, entries: Entry[]): Bump {
    if (!entries.some(entry => entry.breaking)) return 'patch'
    return parseVersion(current)[0] === 0 ? 'minor' : 'major'
}

/** The rows of one changelog file; throws on anything that is not a full table row. */
export function parseEntries(file: string, content: string): Entry[] {
    const rows = content.split('\n').map(line => line.trim()).filter(Boolean)
    if (!rows.length) throw new Error(`changelog/${file} is empty.`)
    return rows.map((row) => {
        const cells = row.split(/(?<!\\)\|/).map(cell => cell.trim())
        const [before, date, , change, , breaking, after] = cells
        if (cells.length !== 7 || before || after || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !change || !/^(Yes|No)\b/.test(breaking)) {
            throw new Error(`changelog/${file} has a line that is not a row like "| YYYY-MM-DD | PR | Change | Spec | Yes or No |" (write a | inside a cell as \\|):\n  ${row}`)
        }
        return { breaking: breaking.startsWith('Yes'), date, row }
    })
}

/** The changelog files in `dir`, by name. */
export function changelogFiles(dir: string): string[] {
    return readdirSync(dir).filter(file => file.endsWith('.md') && file !== 'README.md').sort()
}

/** Every unreleased row in `dir`, newest first. */
export function readEntries(dir: string): Entry[] {
    return changelogFiles(dir)
        .flatMap(file => parseEntries(file, readFileSync(join(dir, file), 'utf8')))
        .sort((a, b) => b.date.localeCompare(a.date))
}

/** Puts a section for `version` with the entries above the previous version. */
export function releaseChangelog(changelog: string, entries: Entry[], version: string, date: string): string {
    if (/^## Unreleased/m.test(changelog)) {
        throw new Error('CHANGELOG.md has an "## Unreleased" section. Move its rows to a file in changelog/ and remove it.')
    }
    const start = changelog.search(/^## /m)
    if (start === -1) throw new Error('CHANGELOG.md has no version section.')
    const rows = entries.map(entry => entry.row).join('\n')
    return `${changelog.slice(0, start)}## ${version} (${date})\n\n${TABLE_HEADER}\n${rows}\n\n${changelog.slice(start)}`
}

export function releasePackageJson(json: string, version: string): string {
    const field = /^(\s*"version":\s*)"[^"]*"/m
    if (!field.test(json)) throw new Error('package.json has no "version" field.')
    return json.replace(field, `$1"${version}"`)
}

export function today(date = new Date()): string {
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// --- CLI ---------------------------------------------------------------------------------------

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

function fail(message: string): never {
    console.error(`\n✖ ${message}\n\nUsage: yarn release <major|minor|patch|X.Y.Z> [--dry-run]\n`)
    process.exit(1)
}

function git(...args: string[]): string {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

function main() {
    const args = process.argv.slice(2)
    const dryRun = args.includes('--dry-run')
    const target = args.find(arg => !arg.startsWith('--'))
    if (!target) fail('Missing the bump (major, minor or patch) or version.')

    const branch = git('rev-parse', '--abbrev-ref', 'HEAD')
    if (branch !== 'main') fail(`Releases are cut from main, not ${branch}.`)
    if (git('status', '--porcelain')) fail('The working tree has changes. Commit or stash them first.')
    git('fetch', '--quiet', '--tags', 'origin', 'main')
    if (git('rev-parse', 'HEAD') !== git('rev-parse', 'origin/main')) fail('main is not the same as origin/main. Pull or push first.')

    const packagePath = join(root, 'package.json')
    const changelogPath = join(root, 'CHANGELOG.md')
    const entriesPath = join(root, 'changelog')
    const packageJson = readFileSync(packagePath, 'utf8')
    const current = (JSON.parse(packageJson) as { version: string }).version
    const date = today()

    let version: string
    let bump: Bump
    let entries: Entry[]
    let changelog: string
    try {
        version = nextVersion(current, target)
        bump = bumpOf(current, version)
        entries = readEntries(entriesPath)
        changelog = releaseChangelog(readFileSync(changelogPath, 'utf8'), entries, version, date)
    }
    catch (error) {
        fail((error as Error).message)
    }

    if (!entries.length) fail('changelog/ has no files: there is nothing to release.')
    const breaking = entries.filter(entry => entry.breaking).length
    const required = requiredBump(current, entries)
    if (BUMPS.indexOf(bump) < BUMPS.indexOf(required)) {
        fail(`changelog/ has ${breaking} breaking change(s), so ${current} needs at least a ${required} version, not ${version}.`)
    }
    const tag = `v${version}`
    if (git('tag', '--list', tag)) fail(`The tag ${tag} already exists.`)

    console.log(`${current} → ${version} (${bump}), ${date}: ${entries.length} change(s), ${breaking} breaking.`)
    if (dryRun) return

    execFileSync('yarn', ['build-only'], { cwd: root, stdio: 'inherit' })

    writeFileSync(packagePath, releasePackageJson(packageJson, version))
    writeFileSync(changelogPath, changelog)
    for (const file of changelogFiles(entriesPath)) rmSync(join(entriesPath, file))
    git('commit', '--quiet', '-m', `Release ${tag}`, '--', 'package.json', 'CHANGELOG.md', 'changelog')
    git('tag', '-a', tag, '-m', tag)

    console.log(`\n✔ Committed "Release ${tag}" and tagged ${tag}. Publish it with:\n\n    git push --atomic origin main ${tag}\n`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
