import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import FwSegmentedControl from '../FwSegmentedControl.vue'

import type { FwSegmentedControlOption, FwSegmentedControlProps, FwSegmentedControlValue } from '../FwSegmentedControl.types'

type Props = Partial<FwSegmentedControlProps> & { modelValue?: FwSegmentedControlValue | null }

const options: FwSegmentedControlOption[] = [
    { value: 'all', label: 'Alle' },
    { value: 'open', label: 'Open' },
    { value: 'filled', label: 'Gevuld' },
]

function control(props: Props = {}) {
    const wrapper = mount(FwSegmentedControl, {
        props: {
            id: 'filter',
            ariaLabel: 'Filter',
            options,
            modelValue: 'all',
            'onUpdate:modelValue': (value: FwSegmentedControlValue | null) => wrapper.setProps({ modelValue: value }),
            ...props,
        },
        attachTo: document.body,
    })
    return wrapper
}

type Control = ReturnType<typeof control>

const group = (wrapper: Control) => wrapper.find('[role="radiogroup"]')
const radios = (wrapper: Control) => wrapper.findAll<HTMLInputElement>('input[type="radio"]')
const segments = (wrapper: Control) => wrapper.findAll('.fw-segmented-control-segment')

describe('FwSegmentedControl', () => {
    afterEach(() => {
        document.body.innerHTML = ''
    })

    it('is a radiogroup of native radios, the chosen one checked', () => {
        const wrapper = control({ modelValue: 'open' })

        expect(group(wrapper).attributes('aria-label')).toBe('Filter')
        expect(radios(wrapper).map(r => r.element.checked)).toEqual([false, true, false])
        expect(new Set(radios(wrapper).map(r => r.attributes('name'))).size).toBe(1)
        expect(segments(wrapper).map(s => s.text())).toEqual(['Alle', 'Open', 'Gevuld'])
        expect(segments(wrapper)[1].classes()).toContain('fw-segmented-control-chosen')
    })

    it('chooses on change and emits change', async () => {
        const wrapper = control()

        await radios(wrapper)[2].setValue(true)
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['filled'])
        expect(wrapper.emitted('change')?.[0]).toEqual(['filled'])
        expect(segments(wrapper)[2].classes()).toContain('fw-segmented-control-chosen')
    })

    it('does not emit change when the owner sets the value', async () => {
        const wrapper = control()

        await wrapper.setProps({ modelValue: 'open' })
        expect(wrapper.emitted('change')).toBeUndefined()
        expect(radios(wrapper)[1].element.checked).toBe(true)
    })

    it('has no checked radio and no thumb while the value is null', () => {
        const wrapper = control({ modelValue: null })

        expect(radios(wrapper).some(r => r.element.checked)).toBe(false)
        expect(wrapper.find('.fw-segmented-control-thumb').exists()).toBe(false)
    })

    it('slides a thumb to the chosen segment', async () => {
        const wrapper = control()
        const at = (left: number, width: number) => (element: Element) => {
            Object.defineProperty(element, 'offsetLeft', { configurable: true, value: left })
            Object.defineProperty(element, 'offsetWidth', { configurable: true, value: width })
        }
        segments(wrapper).forEach((segment, index) => at(4 + index * 60, 56 + index)(segment.element))

        await radios(wrapper)[2].setValue(true)
        await flushPromises()
        const thumb = wrapper.find<HTMLElement>('.fw-segmented-control-thumb')
        expect(thumb.attributes('aria-hidden')).toBe('true')
        expect(thumb.element.style.transform).toBe('translateX(124px)')
        expect(thumb.element.style.width).toBe('58px')
        expect(group(wrapper).classes()).toContain('fw-segmented-control-sliding')
    })

    it('is named by the label in a form, with helper, error and required', () => {
        const wrapper = control({ ariaLabel: undefined, label: 'Status', helperText: 'Hulp', required: true, error: true, errorText: 'Kies er een.' })

        expect(group(wrapper).attributes('aria-labelledby')).toBe('filter-label')
        expect(wrapper.find('#filter-label').text()).toContain('Status')
        expect(group(wrapper).attributes('aria-describedby')).toBe('filter-helper filter-error')
        expect(group(wrapper).attributes('aria-invalid')).toBe('true')
        expect(group(wrapper).attributes('aria-required')).toBe('true')
    })

    it('focuses the chosen radio when the label is clicked', async () => {
        const wrapper = control({ label: 'Status', modelValue: 'open' })

        await wrapper.find('#filter-label').trigger('click')
        expect(document.activeElement).toBe(radios(wrapper)[1].element)
    })

    it('names an icon-only option by its label and shows it as tooltip', () => {
        const wrapper = control({ options: [{ value: 'list', label: 'Lijst', icon: 'list', iconOnly: true }, { value: 'cal', label: 'Kalender', icon: 'calendar-blank' }] })

        expect(radios(wrapper)[0].attributes('aria-label')).toBe('Lijst')
        expect(segments(wrapper)[0].attributes('title')).toBe('Lijst')
        expect(segments(wrapper)[0].text()).toBe('')
        expect(segments(wrapper)[1].text()).toBe('Kalender')
        expect(segments(wrapper)[1].find('.fw-icon').exists()).toBe(true)
    })

    it('disables the whole control or one option', () => {
        const whole = control({ disabled: true })
        const one = control({ id: 'one', options: [options[0], { ...options[1], disabled: true }, options[2]] })

        expect(radios(whole).every(r => r.attributes('disabled') !== undefined)).toBe(true)
        expect(radios(one).map(r => r.attributes('disabled') !== undefined)).toEqual([false, true, false])
    })

    it('ignores picks while loading and keeps the value', async () => {
        const wrapper = control({ loading: true, loadingLabel: 'Laden', modelValue: 'open' })

        expect(group(wrapper).attributes('aria-busy')).toBe('true')
        expect(wrapper.find('[role="status"]').text()).toBe('Laden')
        expect(segments(wrapper)[1].find('.fw-segmented-control-spinner').exists()).toBe(true)

        await radios(wrapper)[2].setValue(true)
        expect(wrapper.emitted('change')).toBeUndefined()
        expect(radios(wrapper)[1].element.checked).toBe(true)
    })

    it('warns without a name', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        control({ ariaLabel: undefined })

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('aria-label'))
        warn.mockRestore()
    })

    it('shows a skeleton with a pill per option and nothing to click', () => {
        const wrapper = control({ skeleton: true, label: 'Status' })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.findAll('.fw-segmented-control-bone')).toHaveLength(3)
        expect(wrapper.find('input').exists()).toBe(false)
    })
})
