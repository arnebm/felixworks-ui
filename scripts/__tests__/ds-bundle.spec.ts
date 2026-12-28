// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const script = resolve('scripts/ds-bundle.ts')
let folder: string

const bundleFile = () => join(folder, 'components/bundle.js')

function writeLive(names: string[]) {
    const header = JSON.stringify({ format: 4, namespace: 'Test', components: names.map(name => ({ name })) })
    writeFileSync(bundleFile(), `/* @ds-bundle: ${header} */\n/* Felixworks-UI arnebm/felixworks-ui@abc1234: test */\n`)
}

// Without a dist/ build (CI runs the tests first) a run that passes the check stops at "No dist/ build".
const run = (...args: string[]) => spawnSync(process.execPath, [script, folder, '--ref', 'def5678', ...args], { encoding: 'utf8' })

describe('ds-bundle: live bundle check', () => {
    beforeEach(() => {
        folder = mkdtempSync(join(tmpdir(), 'ds-bundle-'))
        mkdirSync(join(folder, 'components'))
        writeFileSync(join(folder, 'design-system.json'), JSON.stringify({ namespace: 'Test' }))
    })

    afterEach(() => rmSync(folder, { force: true, recursive: true }))

    it('stops and leaves the bundle alone when the live one has components the checkout lacks', () => {
        writeLive(['FwButton', 'FwNotInThisCheckout'])
        const before = readFileSync(bundleFile(), 'utf8')

        const { status, stderr } = run()

        expect(status).toBe(1)
        expect(stderr).toContain('built from abc1234')
        expect(stderr).toContain('doesn\'t: FwNotInThisCheckout.')
        expect(readFileSync(bundleFile(), 'utf8')).toBe(before)
    })

    it('stops when the live bundle was not read first', () => {
        const { status, stderr } = run()

        expect(status).toBe(1)
        expect(stderr).toContain('No components/bundle.js')
    })

    it('stops when the live bundle has no component list', () => {
        writeFileSync(bundleFile(), 'window.Test = {}')

        const { status, stderr } = run()

        expect(status).toBe(1)
        expect(stderr).toContain('no @ds-bundle header')
    })

    it('passes when the checkout has every live component', () => {
        writeLive(['FwButton'])

        expect(run().stderr).not.toContain('live')
    })

    it('skips the check with --allow-removal', () => {
        writeLive(['FwNotInThisCheckout'])

        expect(run('--allow-removal').stderr).not.toContain('live')
    })
})
