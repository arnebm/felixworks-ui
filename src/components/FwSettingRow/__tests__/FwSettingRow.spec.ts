import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FwSettingRow from '../FwSettingRow.vue'

describe('FwSettingRow', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    describe('row', () => {
        it('shows the label and the value, in reading order', () => {
            const wrapper = mount(FwSettingRow, { props: { label: 'Factuuradres', value: 'Ringbaan 12' } })

            expect(wrapper.find('.fw-setting-row-label').text()).toBe('Factuuradres:')
            expect(wrapper.find('.fw-setting-row-label .visually-hidden').text()).toBe(':')
            expect(wrapper.find('.fw-setting-row-value').text()).toBe('Ringbaan 12')
            expect(wrapper.element.textContent?.replace(/\s+/g, ' ').trim()).toBe('Factuuradres: Ringbaan 12')
        })

        it('shows a number value', () => {
            const wrapper = mount(FwSettingRow, { props: { label: 'Betaaltermijn', value: 30 } })

            expect(wrapper.find('.fw-setting-row-value').text()).toBe('30')
        })

        it.each([undefined, null, ''])('shows a dash for an empty value (%s)', value => {
            const wrapper = mount(FwSettingRow, { props: { label: 'Contactpersoon', value } })

            const cell = wrapper.find('.fw-setting-row-value')
            expect(cell.text()).toBe('-')
            expect(cell.classes()).toContain('fw-setting-row-empty')
        })

        it('shows 0 as a value, not as empty', () => {
            const wrapper = mount(FwSettingRow, { props: { label: 'Toeslag', value: 0 } })

            expect(wrapper.find('.fw-setting-row-value').text()).toBe('0')
        })

        it('uses emptyValue for an empty value', () => {
            const wrapper = mount(FwSettingRow, { props: { label: 'Contactpersoon', emptyValue: 'Niet ingesteld' } })

            expect(wrapper.find('.fw-setting-row-value').text()).toBe('Niet ingesteld')
        })

        it('lets the default slot replace the value, as a component', () => {
            const wrapper = mount(FwSettingRow, {
                props: { label: 'Toeslagen' },
                slots: { default: '<button type="button">Toeslagen beheren</button>' },
            })

            const cell = wrapper.find('.fw-setting-row-value')
            expect(cell.find('button').text()).toBe('Toeslagen beheren')
            expect(cell.classes()).not.toContain('fw-setting-row-empty')
        })

        it('has no heading or action', () => {
            const wrapper = mount(FwSettingRow, { props: { label: 'Factuuradres', actionLabel: 'Bewerken' } })

            expect(wrapper.find('h3').exists()).toBe(false)
            expect(wrapper.find('button').exists()).toBe(false)
        })
    })

    describe('title', () => {
        it('renders the label as an h3 by default', () => {
            const wrapper = mount(FwSettingRow, { props: { label: 'Reiskosten', variant: 'title' } })

            const heading = wrapper.find('.fw-setting-row-heading')
            expect(heading.element.tagName).toBe('H3')
            expect(heading.text()).toBe('Reiskosten')
            expect(wrapper.find('.fw-setting-row-value').exists()).toBe(false)
        })

        it('renders the heading level given, and warns and falls back for an invalid one', () => {
            expect(mount(FwSettingRow, { props: { label: 'Reiskosten', variant: 'title', headingLevel: 4 } }).find('h4').exists()).toBe(true)

            const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
            const wrapper = mount(FwSettingRow, { props: { label: 'Reiskosten', variant: 'title', headingLevel: 9 as never } })
            expect(wrapper.find('h3').exists()).toBe(true)
            expect(warn).toHaveBeenCalledWith(expect.stringContaining('headingLevel must be 2 to 6'))
        })

        it('shows an icon-only action named by actionLabel and emits action', async () => {
            const wrapper = mount(FwSettingRow, { props: { label: 'Reiskosten', variant: 'title', actionLabel: 'Reiskosten bewerken' } })

            const button = wrapper.find('button')
            expect(button.attributes('aria-label')).toBe('Reiskosten bewerken')
            expect(button.find('.ph-pencil-simple').exists()).toBe(true)
            await button.trigger('click')
            expect(wrapper.emitted('action')).toHaveLength(1)
        })

        it('uses actionIcon for the action', () => {
            const wrapper = mount(FwSettingRow, { props: { label: 'Locaties', variant: 'title', actionLabel: 'Locatie toevoegen', actionIcon: 'plus' } })

            expect(wrapper.find('button .ph-plus').exists()).toBe(true)
        })

        it('has no action without actionLabel, so it is never unnamed', () => {
            const wrapper = mount(FwSettingRow, { props: { label: 'Reiskosten', variant: 'title' } })

            expect(wrapper.find('button').exists()).toBe(false)
        })
    })

    describe('note', () => {
        it('shows the note as a line under the row', () => {
            const wrapper = mount(FwSettingRow, { props: { label: 'Reiskosten', variant: 'title', note: 'Reiskosten overnemen van klant instellingen' } })

            const note = wrapper.find('.fw-setting-row-note')
            expect(note.element.tagName).toBe('P')
            expect(note.text()).toBe('Reiskosten overnemen van klant instellingen')
            expect(note.element.previousElementSibling?.classList).toContain('fw-setting-row-line')
        })

        it('lets the note slot replace the note prop', () => {
            const wrapper = mount(FwSettingRow, { props: { label: 'Reiskosten', note: 'Prop' }, slots: { note: '<a href="#">Klant</a>' } })

            expect(wrapper.find('.fw-setting-row-note a').text()).toBe('Klant')
        })

        it('has no note without one', () => {
            expect(mount(FwSettingRow, { props: { label: 'Reiskosten' } }).find('.fw-setting-row-note').exists()).toBe(false)
        })
    })

    it('forwards attributes to the root', () => {
        const wrapper = mount(FwSettingRow, { props: { label: 'Factuuradres' }, attrs: { 'data-test': 'address' } })

        expect(wrapper.attributes('data-test')).toBe('address')
    })

    describe('skeleton', () => {
        it('row: keeps the label, swaps the value for a skeleton line and sets aria-busy', () => {
            const wrapper = mount(FwSettingRow, { props: { label: 'Factuuradres', value: 'Ringbaan 12', skeleton: true } })

            expect(wrapper.attributes('aria-busy')).toBe('true')
            expect(wrapper.find('.fw-setting-row-label').text()).toBe('Factuuradres:')
            expect(wrapper.find('.fw-setting-row-value .fw-skeleton').exists()).toBe(true)
            expect(wrapper.text()).not.toContain('Ringbaan 12')
            expect(wrapper.find('.fw-setting-row-empty').exists()).toBe(false)
        })

        it('row: shows no slot content, so there is nothing to click', () => {
            const wrapper = mount(FwSettingRow, { props: { label: 'Toeslagen', skeleton: true }, slots: { default: '<button type="button">Beheren</button>' } })

            expect(wrapper.find('button').exists()).toBe(false)
        })

        it('title: swaps the heading for a skeleton line and hides the action and the note', () => {
            const wrapper = mount(FwSettingRow, {
                props: { label: 'Locatie Noord', variant: 'title', actionLabel: 'Bewerken', note: 'Overnemen', skeleton: true },
            })

            expect(wrapper.find('.fw-setting-row-heading').exists()).toBe(false)
            expect(wrapper.find('.fw-skeleton').exists()).toBe(true)
            expect(wrapper.find('button').exists()).toBe(false)
            expect(wrapper.find('.fw-setting-row-note').exists()).toBe(false)
        })

        it('has no aria-busy when not loading', () => {
            expect(mount(FwSettingRow, { props: { label: 'Factuuradres' } }).attributes('aria-busy')).toBeUndefined()
        })
    })
})
