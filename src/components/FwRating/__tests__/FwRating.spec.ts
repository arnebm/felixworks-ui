import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import FwRating from '../FwRating.vue'

const labels = { sad: 'Onvoldoende', neutral: 'Voldoende', happy: 'Goed' }
const radios = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('input[type="radio"]')
const checked = (wrapper: ReturnType<typeof mount>) => radios(wrapper)
    .filter(radio => (radio.element as HTMLInputElement).checked)
    .map(radio => radio.attributes('value'))

describe('FwRating', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders a radio group of three faces under a legend', () => {
        const wrapper = mount(FwRating, { props: { legend: 'Verzorging', labels } })

        expect(wrapper.element.tagName).toBe('FIELDSET')
        expect(wrapper.attributes('role')).toBe('radiogroup')
        expect(wrapper.find('legend').text()).toBe('Verzorging')
        expect(radios(wrapper).map(radio => radio.attributes('value'))).toEqual(['sad', 'neutral', 'happy'])
        expect(wrapper.findAll('label').map(label => label.text())).toEqual(['Onvoldoende', 'Voldoende', 'Goed'])
        expect(wrapper.findAll('.fw-rating-icon').map(icon => icon.classes())).toEqual([
            expect.arrayContaining(['ph-bold', 'ph-smiley-sad']),
            expect.arrayContaining(['ph-bold', 'ph-smiley-meh']),
            expect.arrayContaining(['ph-bold', 'ph-smiley']),
        ])
    })

    it('shares one generated name, so the faces are one tab stop', () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels } })
        const names = radios(wrapper).map(radio => radio.attributes('name'))

        expect(new Set(names).size).toBe(1)
        expect(names[0]).toMatch(/^fw-rating-/)
    })

    it('uses the given name', () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels, name: 'grooming' } })

        expect(radios(wrapper)[0].attributes('name')).toBe('grooming')
    })

    it('shows two faces with count 2', () => {
        const wrapper = mount(FwRating, { props: { legend: 'Op tijd', labels, count: 2 } })

        expect(radios(wrapper).map(radio => radio.attributes('value'))).toEqual(['sad', 'happy'])
    })

    it('reflects v-model: the chosen face is checked and filled', () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels, modelValue: 'neutral' } })

        expect(checked(wrapper)).toEqual(['neutral'])
        const on = wrapper.find('.fw-rating-on')
        expect(on.classes()).toContain('fw-rating-neutral')
        expect(on.find('.fw-rating-icon').classes()).toContain('ph-fill')
    })

    it('chooses a face on click and emits update and change', async () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels, modelValue: null } })

        await radios(wrapper)[2].trigger('click')

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['happy'])
        expect(wrapper.emitted('change')?.[0]).toEqual(['happy'])
    })

    it('chooses with the arrow keys: the browser clicks the next radio', async () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels, modelValue: 'sad' } })

        // An arrow key on a native radio checks the next one and fires a click on it.
        await radios(wrapper)[1].trigger('click')

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['neutral'])
    })

    it('never clears with an arrow key that lands on the chosen face', async () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels, modelValue: 'happy' } })

        // What the browser does: the keydown on the focused radio, then a click on the radio the arrow moves to.
        await radios(wrapper)[0].trigger('keydown', { key: 'ArrowRight' })
        await radios(wrapper)[2].trigger('click')
        await nextTick()

        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
        expect(checked(wrapper)).toEqual(['happy'])
        expect(wrapper.find('.fw-rating-on').classes()).toContain('fw-rating-happy')
    })

    it('clears with Space on the chosen face: only a keydown, as in real browsers', async () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels, modelValue: 'happy' } })

        await radios(wrapper)[0].trigger('keydown', { key: 'ArrowLeft' })
        // Chrome fires no click for Space on a checked radio.
        await radios(wrapper)[2].trigger('keydown', { key: ' ' })
        await wrapper.setProps({ modelValue: null })
        await nextTick()

        expect(wrapper.emitted('update:modelValue')).toEqual([[null]])
        expect(wrapper.emitted('change')).toEqual([[null]])
        expect(checked(wrapper)).toEqual([])
    })

    it('ignores a click some browsers still fire after Space cleared the face', async () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels, modelValue: 'happy' } })

        await radios(wrapper)[2].trigger('keydown', { key: ' ' })
        await wrapper.setProps({ modelValue: null })
        await radios(wrapper)[2].trigger('click')

        expect(wrapper.emitted('update:modelValue')).toEqual([[null]])
    })

    it('chooses with Space on an unchecked face through the native click, once', async () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels, modelValue: 'happy' } })

        await radios(wrapper)[0].trigger('keydown', { key: ' ' })
        // The browser checks the radio and fires a click on keyup.
        await radios(wrapper)[0].trigger('click')

        expect(wrapper.emitted('update:modelValue')).toEqual([['sad']])
        expect(wrapper.emitted('change')).toEqual([['sad']])
    })

    it('does not clear with Space when required', async () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels, modelValue: 'happy', required: true } })

        await radios(wrapper)[2].trigger('keydown', { key: ' ' })

        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })

    it('clears with a pointer click after an arrow key that moved nowhere', async () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels, modelValue: 'happy' } })

        await radios(wrapper)[2].trigger('keydown', { key: 'ArrowUp' })
        await radios(wrapper)[2].trigger('pointerdown')
        await radios(wrapper)[2].trigger('click')

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null])
    })

    it('clears the chosen face on a pointer click on it', async () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels, modelValue: 'happy' } })

        await radios(wrapper)[2].trigger('click')
        await wrapper.setProps({ modelValue: null })
        await nextTick()

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null])
        expect(wrapper.emitted('change')?.[0]).toEqual([null])
        expect(checked(wrapper)).toEqual([])
    })

    it('keeps the chosen face when required', async () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels, modelValue: 'happy', required: true } })

        await radios(wrapper)[2].trigger('click')

        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
        expect(wrapper.attributes('aria-required')).toBe('true')
        expect(radios(wrapper).every(radio => (radio.element as HTMLInputElement).required)).toBe(true)
    })

    it('goes back to the given value when the owner keeps it', async () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels, modelValue: 'sad', 'onUpdate:modelValue': () => {} } })

        const happy = radios(wrapper)[2]
        ;(happy.element as HTMLInputElement).checked = true
        await happy.trigger('click')
        await nextTick()

        expect(checked(wrapper)).toEqual(['sad'])
    })

    it('previews the hovered face, and the cleared face on the chosen one', async () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels, modelValue: 'sad' } })
        const options = wrapper.findAll('.fw-rating-option')

        await options[2].trigger('pointerenter', { pointerType: 'mouse' })
        expect(wrapper.find('.fw-rating-on').classes()).toContain('fw-rating-happy')

        await options[2].trigger('pointerleave')
        await options[0].trigger('pointerenter', { pointerType: 'mouse' })
        expect(wrapper.find('.fw-rating-on').exists()).toBe(false)

        await options[0].trigger('pointerleave')
        expect(wrapper.find('.fw-rating-on').classes()).toContain('fw-rating-sad')
    })

    it('shows no preview for touch', async () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels, modelValue: null } })

        await wrapper.findAll('.fw-rating-option')[2].trigger('pointerenter', { pointerType: 'touch' })

        expect(wrapper.find('.fw-rating-on').exists()).toBe(false)
    })

    it('disables the whole group', async () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels, modelValue: 'happy', disabled: true } })

        expect((wrapper.element as HTMLFieldSetElement).disabled).toBe(true)
        expect(wrapper.classes()).toContain('fw-rating-disabled')
        await wrapper.findAll('.fw-rating-option')[0].trigger('pointerenter', { pointerType: 'mouse' })
        expect(wrapper.find('.fw-rating-on').classes()).toContain('fw-rating-happy')
    })

    it('uses aria-label only without a legend', () => {
        const labelled = mount(FwRating, { props: { legend: 'A', ariaLabel: 'B', labels } })
        const bare = mount(FwRating, { props: { ariaLabel: 'Houding', labels } })

        expect(labelled.attributes('aria-label')).toBeUndefined()
        expect(bare.attributes('aria-label')).toBe('Houding')
        expect(bare.find('legend').exists()).toBe(false)
    })

    it('sets the size class and forwards attributes to the root', () => {
        const wrapper = mount(FwRating, { props: { legend: 'A', labels, size: 'sm' }, attrs: { 'data-test': 'rating', class: 'extra' } })

        expect(wrapper.classes()).toEqual(expect.arrayContaining(['fw-rating', 'fw-rating-sm', 'extra']))
        expect(wrapper.attributes('data-test')).toBe('rating')
        expect(wrapper.find('.fw-rating-icon').attributes('style')).toContain('--size-icon-sm')
    })

    it('read-only: the chosen face as an image named by the legend and its label', () => {
        const wrapper = mount(FwRating, { props: { readonly: true, legend: 'Verzorging', labels, modelValue: 'neutral' } })
        const image = wrapper.find('[role="img"]')
        const ids = image.attributes('aria-labelledby')!.split(' ')

        expect(wrapper.find('input, fieldset').exists()).toBe(false)
        expect(ids.map(id => wrapper.find(`[id="${id}"]`).text())).toEqual(['Verzorging', 'Voldoende'])
        expect(image.findAll('.fw-rating-icon').length).toBe(1)
        expect(image.find('.fw-rating-icon').classes()).toEqual(expect.arrayContaining(['ph-fill', 'ph-smiley-meh']))
    })

    it('read-only without a legend is named by the aria-label', () => {
        const wrapper = mount(FwRating, { props: { readonly: true, ariaLabel: 'Houding', labels, modelValue: 'happy' } })
        const ids = wrapper.find('[role="img"]').attributes('aria-labelledby')!.split(' ')

        expect(ids.map(id => wrapper.find(`[id="${id}"]`).text())).toEqual(['Houding', 'Goed'])
    })

    it('read-only without a value: a dash, read out as the empty label', () => {
        const wrapper = mount(FwRating, { props: { readonly: true, legend: 'A', labels, emptyLabel: 'Niet beoordeeld' } })
        const ids = wrapper.find('[role="img"]').attributes('aria-labelledby')!.split(' ')

        expect(wrapper.find('.fw-rating-dash').attributes('aria-hidden')).toBe('true')
        expect(wrapper.find('.fw-rating-icon').exists()).toBe(false)
        expect(wrapper.find(`[id="${ids[1]}"]`).text()).toBe('Niet beoordeeld')
    })

    it('warns in development without a legend or aria-label, and without a neutral label', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        mount(FwRating, { props: { labels: { sad: 'Nee', happy: 'Ja' } } })

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('aria-label'))
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('neutral label'))
    })

    it('shows a skeleton circle per face with nothing to click while loading', () => {
        const wrapper = mount(FwRating, { props: { skeleton: true, legend: 'Verzorging', labels } })

        expect(wrapper.element.tagName).toBe('FIELDSET')
        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.findAll('.fw-skeleton-circle').length).toBe(3)
        expect(wrapper.findAll('.fw-skeleton').length).toBe(4)
        expect(wrapper.find('input, button, a').exists()).toBe(false)
        expect(wrapper.text()).toBe('')
    })

    it('read-only skeleton: one circle', () => {
        const wrapper = mount(FwRating, { props: { skeleton: true, readonly: true, ariaLabel: 'A', labels } })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.findAll('.fw-skeleton').length).toBe(1)
        expect(wrapper.find('[role="img"]').exists()).toBe(false)
    })
})
