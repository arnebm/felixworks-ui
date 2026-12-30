import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import FwFileUpload from '../FwFileUpload.vue'

const base = { label: 'Bewijslast', locale: 'nl-NL', placeholder: 'Bestand kiezen', removeLabel: 'Verwijder {name}' }

const file = (name: string, size: number, type: string) => new File([new Uint8Array(size)], name, { lastModified: 1, type })
const jpg = file('bonnetje.jpg', 1_258_291, 'image/jpeg')
const pdf = file('contract.pdf', 2048, 'application/pdf')
const txt = file('notes.txt', 10, 'text/plain')

function make(props: Record<string, unknown> = {}) {
    return mount(FwFileUpload, { attachTo: document.body, props: { ...base, ...props } })
}

async function choose(wrapper: ReturnType<typeof make>, files: File[]) {
    const input = wrapper.find('input[type="file"]')
    Object.defineProperty(input.element, 'files', { configurable: true, value: files })
    await input.trigger('change')
}

afterEach(() => {
    document.body.innerHTML = ''
})

describe('FwFileUpload', () => {
    it('shows the placeholder as a button named by the label', () => {
        const wrapper = make({ helperText: 'Maximaal 10 MB' })
        const button = wrapper.find('button.fw-file-upload-trigger')
        expect(button.text()).toBe('Bestand kiezen')
        expect(button.attributes('aria-haspopup')).toBe('dialog')
        expect(button.attributes('aria-labelledby')).toBe(`${button.attributes('id')}-label ${button.attributes('id')}`)
        expect(button.attributes('aria-describedby')).toBe(`${button.attributes('id')}-helper`)
        expect(wrapper.find('input[type="file"]').attributes('tabindex')).toBe('-1')
    })

    it('opens the file dialog on a click, not on a label click', async () => {
        const wrapper = make()
        const input = wrapper.find('input[type="file"]').element as HTMLInputElement
        let opened = 0
        input.click = () => { opened += 1 }
        await wrapper.find('.fw-field-label').trigger('click')
        expect(opened).toBe(0)
        expect(document.activeElement).toBe(wrapper.find('button.fw-file-upload-trigger').element)
        await wrapper.find('button.fw-file-upload-trigger').trigger('click')
        expect(opened).toBe(1)
    })

    it('shows the chosen file with its size and announces it', async () => {
        const wrapper = make()
        await choose(wrapper, [jpg])
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[jpg]])
        await wrapper.setProps({ modelValue: [jpg] })
        expect(wrapper.find('.fw-file-upload-name').text()).toBe('bonnetje.jpg')
        expect(wrapper.find('.fw-file-upload-size').text()).toBe('1,2 MB')
        expect(wrapper.find('[role="status"]').text()).toBe('bonnetje.jpg')
    })

    it('replaces the file without multiple', async () => {
        const wrapper = make({ modelValue: [jpg] })
        await choose(wrapper, [pdf])
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[pdf]])
    })

    it('rejects files by type and size and keeps the current choice', async () => {
        const wrapper = make({ accept: 'image/*,.pdf', maxSize: 1024 * 1024, modelValue: [pdf] })
        await choose(wrapper, [txt, jpg])
        expect(wrapper.emitted('reject')?.[0]).toEqual([[{ file: txt, reason: 'type' }, { file: jpg, reason: 'size' }]])
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })

    it('removes the file and moves focus to the field', async () => {
        const wrapper = make({ modelValue: [jpg] })
        const remove = wrapper.find('button[aria-label="Verwijder bonnetje.jpg"]')
        await remove.trigger('click')
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[]])
        expect(document.activeElement).toBe(wrapper.find('button.fw-file-upload-trigger').element)
    })

    it('lists several files under the field, adds a file once and keeps focus on a remove button', async () => {
        const wrapper = make({ modelValue: [jpg], multiple: true, 'onUpdate:modelValue': (value: File[]) => wrapper.setProps({ modelValue: value }) })
        expect(wrapper.find('button.fw-file-upload-trigger').text()).toBe('Bestand kiezen')
        await choose(wrapper, [jpg, pdf])
        const items = wrapper.findAll('.fw-file-upload-item')
        expect(items.map(item => item.find('.fw-file-upload-name').text())).toEqual(['bonnetje.jpg', 'contract.pdf'])
        expect(wrapper.find('ul').attributes('aria-labelledby')).toContain('-label')
        await items[0].find('button').trigger('click')
        expect(wrapper.findAll('.fw-file-upload-item')).toHaveLength(1)
        expect(document.activeElement).toBe(wrapper.find('button[aria-label="Verwijder contract.pdf"]').element)
    })

    it('wires required, error and disabled', async () => {
        const wrapper = make({ disabled: true, error: true, errorText: 'Te groot', modelValue: [jpg], required: true })
        const button = wrapper.find('button.fw-file-upload-trigger')
        expect(button.attributes('aria-required')).toBe('true')
        expect(button.attributes('aria-invalid')).toBe('true')
        expect(button.attributes('disabled')).toBeDefined()
        expect(wrapper.find('.fw-field-error').text()).toBe('Te groot')
        expect(wrapper.find('.fw-file-upload-remove').exists()).toBe(false)
    })

    it('is named by ariaLabel and the file without a visible label', () => {
        const wrapper = make({ ariaLabel: 'Bewijslast', label: '', modelValue: [jpg] })
        expect(wrapper.find('button.fw-file-upload-trigger').attributes('aria-label')).toBe('Bewijslast, bonnetje.jpg, 1,2 MB')
    })

    it('shows placeholders while loading, with nothing to click', () => {
        const wrapper = make({ helperText: 'Maximaal 10 MB', skeleton: true })
        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.findAll('.fw-skeleton').length).toBe(3)
        expect(wrapper.find('button').exists()).toBe(false)
    })

    it('passes attributes to the root', () => {
        const wrapper = mount(FwFileUpload, { props: base, attrs: { class: 'extra' } })
        expect(wrapper.classes()).toContain('extra')
    })
})
