import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import FwField from '../FwField.vue'

function field(props: Record<string, unknown> = {}) {
    return mount(FwField, {
        props: { controlId: 'f', label: 'Pool', ...props },
        slots: {
            default: '<template #default="{ describedBy }"><input id="f" :aria-describedby="describedBy"></template>',
            skeleton: '<span class="control-skeleton"></span>',
        },
    })
}

describe('FwField', () => {
    it('labels the control and marks required and optional', () => {
        const wrapper = field({ required: true, optionalLabel: '(optioneel)' })
        const label = wrapper.find('label')

        expect(label.attributes()).toMatchObject({ id: 'f-label', for: 'f' })
        expect(wrapper.find('.fw-field-required').attributes('aria-hidden')).toBe('true')
        expect(wrapper.find('.fw-field-optional').text()).toBe('(optioneel)')
    })

    it('points the control at the helper and the error text', () => {
        const wrapper = field({ helperText: 'Hulp', error: true, errorText: 'Fout' })

        expect(wrapper.find('input').attributes('aria-describedby')).toBe('f-helper f-error')
        expect(wrapper.find('#f-helper').text()).toBe('Hulp')
        expect(wrapper.find('#f-error').text()).toBe('Fout')
    })

    it('shows no error text without error', () => {
        const wrapper = field({ errorText: 'Fout' })

        expect(wrapper.find('#f-error').exists()).toBe(false)
        expect(wrapper.find('input').attributes('aria-describedby')).toBeUndefined()
    })

    it('leaves out for and reports the click when labelFor is off', async () => {
        const wrapper = field({ labelFor: false })

        await wrapper.find('label').trigger('click')

        expect(wrapper.find('label').attributes('for')).toBeUndefined()
        expect(wrapper.emitted('labelClick')).toHaveLength(1)
    })

    it('shows skeletons for the label, the control and the helper', () => {
        const wrapper = field({ skeleton: true, helperText: 'Hulp' })

        expect(wrapper.attributes('aria-busy')).toBe('true')
        expect(wrapper.find('label').exists()).toBe(false)
        expect(wrapper.find('input').exists()).toBe(false)
        expect(wrapper.find('.control-skeleton').exists()).toBe(true)
        expect(wrapper.findAll('.fw-skeleton')).toHaveLength(2)
    })
})
