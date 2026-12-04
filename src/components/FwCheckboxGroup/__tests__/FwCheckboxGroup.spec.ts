import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import FwCheckbox from '../../FwCheckbox/FwCheckbox.vue'
import FwCheckboxGroup from '../FwCheckboxGroup.vue'

import type { FwCheckboxGroupOption } from '../FwCheckboxGroup.types'

const options: FwCheckboxGroupOption[] = [
    { value: 'bar', label: 'Barmedewerker', locked: true },
    { value: 'host', label: 'Gastheer' },
    { value: 'kitchen', label: 'Keukenhulp' },
    { value: 'security', label: 'Beveiliging', disabled: true },
]

const inputs = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('.fw-checkbox-group-options input')
const lastValue = (wrapper: ReturnType<typeof mount>) => (wrapper.emitted<unknown[]>('update:modelValue') ?? []).slice(-1)[0]?.[0]

describe('FwCheckboxGroup', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders a fieldset with the legend and the options', () => {
        const wrapper = mount(FwCheckboxGroup, { props: { legend: 'Functies', options, modelValue: ['bar'] } })

        expect(wrapper.element.tagName).toBe('FIELDSET')
        expect(wrapper.find('legend').text()).toContain('Functies')
        expect(inputs(wrapper)).toHaveLength(4)
        expect(inputs(wrapper).map(input => input.attributes('name'))).toEqual(Array(4).fill(inputs(wrapper)[0].attributes('name')))
    })

    it('adds and removes values', async () => {
        const wrapper = mount(FwCheckboxGroup, {
            props: { legend: 'Functies', options, modelValue: ['bar'], 'onUpdate:modelValue': (value: unknown) => wrapper.setProps({ modelValue: value as string[] }) },
        })

        await inputs(wrapper)[1].setValue(true)
        expect(lastValue(wrapper)).toEqual(['bar', 'host'])

        await inputs(wrapper)[1].setValue(false)
        expect(lastValue(wrapper)).toEqual(['bar'])
    })

    it('adds locked options to the value', async () => {
        const wrapper = mount(FwCheckboxGroup, { props: { legend: 'Functies', options, modelValue: [] } })
        await nextTick()

        expect(lastValue(wrapper)).toEqual(['bar'])
    })

    it('selects every option the user can change, then clears them', async () => {
        const wrapper = mount(FwCheckboxGroup, {
            props: {
                legend: 'Functies',
                options,
                selectAllLabel: 'Alles selecteren',
                modelValue: ['bar'],
                'onUpdate:modelValue': (value: unknown) => wrapper.setProps({ modelValue: value as string[] }),
            },
        })
        await nextTick()
        const selectAll = wrapper.find('.fw-checkbox-group-select-all input')

        await selectAll.setValue(true)
        expect(lastValue(wrapper)).toEqual(['bar', 'host', 'kitchen'])
        expect((selectAll.element as HTMLInputElement).checked).toBe(true)

        await selectAll.setValue(false)
        expect(lastValue(wrapper)).toEqual(['bar'])
    })

    it('shows select all as mixed when some options are chosen', async () => {
        const wrapper = mount(FwCheckboxGroup, {
            props: { legend: 'Functies', options, selectAllLabel: 'Alles selecteren', modelValue: ['bar', 'host'] },
        })
        await nextTick()

        expect((wrapper.find('.fw-checkbox-group-select-all input').element as HTMLInputElement).indeterminate).toBe(true)
    })

    it('previews a select all click on hover', async () => {
        const wrapper = mount(FwCheckboxGroup, {
            props: { legend: 'Functies', options, selectAllLabel: 'Alles selecteren', modelValue: ['bar'] },
        })
        await nextTick()
        const option = () => wrapper.findAll('.fw-checkbox-group-options .fw-checkbox')

        await wrapper.find('.fw-checkbox-group-select-all').trigger('mouseenter')

        expect(option()[1].classes()).toEqual(expect.arrayContaining(['fw-checkbox-preview', 'fw-checkbox-checked']))
        expect(option()[0].classes()).not.toContain('fw-checkbox-preview')
        expect(option()[3].classes()).not.toContain('fw-checkbox-preview')

        await wrapper.find('.fw-checkbox-group-select-all').trigger('mouseleave')

        expect(option()[1].classes()).not.toContain('fw-checkbox-preview')
    })

    it('hides select all with fewer than two options', async () => {
        const wrapper = mount(FwCheckboxGroup, {
            props: { legend: 'Akkoord', options: [{ value: 'yes', label: 'Ja' }], selectAllLabel: 'Alles selecteren' },
        })
        await nextTick()

        expect(wrapper.find('.fw-checkbox-group-select-all').exists()).toBe(false)
    })

    it('works with FwCheckbox children', async () => {
        const wrapper = mount(FwCheckboxGroup, {
            props: { legend: 'Extra\'s', variant: 'card', modelValue: [] },
            slots: {
                default: () => [
                    child('meal', 'Maaltijd'),
                    child('parking', 'Parkeerkaart'),
                ],
            },
        })

        expect(wrapper.findAll('.fw-checkbox-card')).toHaveLength(2)

        await inputs(wrapper)[1].setValue(true)
        expect(lastValue(wrapper)).toEqual(['parking'])
    })

    it('links the helper and error text to every option and marks them invalid', () => {
        const wrapper = mount(FwCheckboxGroup, {
            props: { legend: 'Functies', options, helperText: 'Kies de functies.', error: true, errorText: 'Kies minstens één functie.' },
        })
        const helperId = wrapper.find('.fw-checkbox-group-helper').attributes('id')
        const errorId = wrapper.find('.fw-checkbox-group-error').attributes('id')

        expect(wrapper.find('.fw-checkbox-group-error').text()).toBe('Kies minstens één functie.')
        for (const input of inputs(wrapper)) {
            expect(input.attributes('aria-describedby')).toBe(`${helperId} ${errorId}`)
            expect(input.attributes('aria-invalid')).toBe('true')
        }
    })

    it('disables every option', () => {
        const wrapper = mount(FwCheckboxGroup, { props: { legend: 'Functies', options, disabled: true } })

        expect(wrapper.attributes('disabled')).toBeDefined()
        expect(inputs(wrapper).every(input => (input.element as HTMLInputElement).disabled)).toBe(true)
    })

    it('shows the loading state and blocks the options', async () => {
        const wrapper = mount(FwCheckboxGroup, {
            props: { legend: 'Functies', options, loading: true, loadingLabel: 'Opties laden', modelValue: ['bar'] },
        })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.find('legend .fw-checkbox-group-spinner').exists()).toBe(true)
        expect(wrapper.find('[role="status"]').text()).toBe('Opties laden')

        await inputs(wrapper)[1].trigger('click')
        expect((inputs(wrapper)[1].element as HTMLInputElement).checked).toBe(false)
    })

    it('shows the required and optional marks', () => {
        const wrapper = mount(FwCheckboxGroup, { props: { legend: 'Functies', options, required: true, optionalLabel: '(optioneel)' } })

        expect(wrapper.find('.fw-checkbox-group-required').attributes('aria-hidden')).toBe('true')
        expect(wrapper.find('.fw-checkbox-group-optional').text()).toBe('(optioneel)')
    })

    it('warns in development when it has no legend and no aria-label', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        mount(FwCheckboxGroup, { props: { options } })

        expect(warn).toHaveBeenCalledWith('[FwCheckboxGroup] A group without a legend needs an aria-label.')
    })
})

function child(value: string, label: string) {
    return h(FwCheckbox, { value, label })
}

describe('FwCheckboxGroup skeleton', () => {
    it('shows the legend and every option as a skeleton while loading', () => {
        const wrapper = mount(FwCheckboxGroup, { props: { skeleton: true, legend: 'Functies', options, selectAllLabel: 'Alles', helperText: 'Hulp' } })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.findAll('.fw-checkbox-skeleton')).toHaveLength(options.length)
        expect(wrapper.find('input').exists()).toBe(false)
        expect(wrapper.text()).toBe('')
    })

    it('shows three skeleton options without options', () => {
        const wrapper = mount(FwCheckboxGroup, { props: { skeleton: true, legend: 'Functies' } })

        expect(wrapper.findAll('.fw-checkbox-skeleton')).toHaveLength(3)
    })

    it('turns FwCheckbox children into skeletons', () => {
        const wrapper = mount(FwCheckboxGroup, {
            props: { skeleton: true, legend: 'Functies' },
            slots: { default: () => [h(FwCheckbox, { value: 'a', label: 'A' }), h(FwCheckbox, { value: 'b', label: 'B' })] },
        })

        expect(wrapper.findAll('.fw-checkbox-skeleton')).toHaveLength(2)
    })
})
