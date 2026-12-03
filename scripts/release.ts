/**
 * Cuts a release from `main` (see "Releases" in AGENTS.md).
 *
 * Usage:   yarn release <major|minor|patch|X.Y.Z> [--dry-run]
 * Example: yarn release minor
 *
 * It checks that `main` is clean and up to date with `origin/main`, that `## Unreleased` in
 * CHANGELOG.md has rows and that the version is big enough for them (a breaking row needs a major
 * version, or a minor one before 1.0). Then it runs the library build, sets `version` in
 * package.json, turns `## Unreleased` into `## X.Y.Z (YYYY-MM-DD)` with a new empty
 * `## Unreleased` above it, commits `Release vX.Y.Z` and creates the annotated tag `vX.Y.Z`.
 * It does not push: it prints the command for that. `--dry-run` only reports what it would do.
 *
 * Runs with plain Node (native TypeScript type stripping), so only erasable TS syntax is allowed here.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export type Bump = 'major' | 'minor' | 'patch'

export interface Unreleased {
    /** Rows whose Breaking column is `Yes`. */
    breaking: number
    /** Table rows in the section, header excluded. */
    rows: number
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

/** The smallest bump the unreleased rows allow: breaking needs major, or minor before 1.0. */
export function requiredBump(current: string, unreleased: Unreleased): Bump {
    if (!unreleased.breaking) return 'patch'
    return parseVersion(current)[0] === 0 ? 'minor' : 'major'
}

function unreleasedBounds(changelog: string): { end: number, start: number } {
    const start = changelog.search(/^## Unreleased[ \t]*$/m)
    if (start === -1) throw new Error('CHANGELOG.md has no "## Unreleased" section.')
    const next = changelog.slice(start + 1).search(/^## /m)
    return { end: next === -1 ? changelog.length : start + 1 + next, start }
}

export function readUnreleased(changelog: string): Unreleased {
    const { end, start } = unreleasedBounds(changelog)
    const rows = changelog
        .slice(start, end)
        .split('\n')
        .filter(line => line.startsWith('|') && !/^\|\s*(Date|-{3,})\s*\|/.test(line))
    return {
        breaking: rows.filter(row => /\|\s*Yes\s*\|\s*$/.test(row)).length,
        rows: rows.length,
    }
}

/** Dates the Unreleased section as `version` and puts a new, empty Unreleased table above it. */
export function releaseChangelog(changelog: string, version: string, date: string): string {
    const { start } = unreleasedBounds(changelog)
    const heading = changelog.slice(start).match(/^## Unreleased[ \t]*/)![0]
    return `${changelog.slice(0, start)}## Unreleased\n\n${TABLE_HEADER}\n\n## ${version} (${date})${changelog.slice(start + heading.length)}`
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
    const packageJson = readFileSync(packagePath, 'utf8')
    const changelog = readFileSync(changelogPath, 'utf8')
    const current = (JSON.parse(packageJson) as { version: string }).version

    let version: string
    let bump: Bump
    let unreleased: Unreleased
    try {
        version = nextVersion(current, target)
        bump = bumpOf(current, version)
        unreleased = readUnreleased(changelog)
    }
    catch (error) {
        fail((error as Error).message)
    }

    if (!unreleased.rows) fail('"## Unreleased" in CHANGELOG.md has no rows: there is nothing to release.')
    const required = requiredBump(current, unreleased)
    if (BUMPS.indexOf(bump) < BUMPS.indexOf(required)) {
        fail(`Unreleased has ${unreleased.breaking} breaking change(s), so ${current} needs at least a ${required} version, not ${version}.`)
    }
    const tag = `v${version}`
    if (git('tag', '--list', tag)) fail(`The tag ${tag} already exists.`)

    const date = today()
    console.log(`${current} → ${version} (${bump}), ${date}: ${unreleased.rows} change(s), ${unreleased.breaking} breaking.`)
    if (dryRun) return

    execFileSync('yarn', ['build-only'], { cwd: root, stdio: 'inherit' })

    writeFileSync(packagePath, releasePackageJson(packageJson, version))
    writeFileSync(changelogPath, releaseChangelog(changelog, version, date))
    git('commit', '--quiet', '-m', `Release ${tag}`, '--', 'package.json', 'CHANGELOG.md')
    git('tag', '-a', tag, '-m', tag)

    console.log(`\n✔ Committed "Release ${tag}" and tagged ${tag}. Publish it with:\n\n    git push --atomic origin main ${tag}\n`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
