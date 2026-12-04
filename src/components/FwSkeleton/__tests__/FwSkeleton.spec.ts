import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import FwSkeleton from '../FwSkeleton.vue'

describe('FwSkeleton', () => {
    it('is one text line of body-md by default, hidden from screen readers', () => {
        const wrapper = mount(FwSkeleton)

        expect(wrapper.classes()).toContain('fw-skeleton-text')
        expect(wrapper.findAll('.fw-skeleton-line')).toHaveLength(1)
        expect(wrapper.attributes('aria-hidden')).toBe('true')
        expect(wrapper.attributes('style')).toContain('--fw-skeleton-line: var(--type-body-md-line-height)')
        expect(wrapper.attributes('style')).toContain('--fw-skeleton-bar: var(--type-body-md-size)')
    })

    it('draws one line per `lines`, at least one', async () => {
        const wrapper = mount(FwSkeleton, { props: { lines: 3 } })

        expect(wrapper.findAll('.fw-skeleton-line')).toHaveLength(3)

        await wrapper.setProps({ lines: 0 })

        expect(wrapper.findAll('.fw-skeleton-line')).toHaveLength(1)
    })

    it('sizes a text line by its type style', () => {
        const wrapper = mount(FwSkeleton, { props: { type: 'heading-lg' } })

        expect(wrapper.attributes('style')).toContain('var(--type-heading-lg-line-height)')
    })

    it('reads a number as px and keeps other lengths', () => {
        const rect = mount(FwSkeleton, { props: { shape: 'rect', width: 120, height: '50%' } })

        expect(rect.attributes('style')).toContain('--fw-skeleton-width: 120px')
        expect(rect.attributes('style')).toContain('--fw-skeleton-height: 50%')

        const circle = mount(FwSkeleton, { props: { shape: 'circle', size: '24' } })

        expect(circle.attributes('style')).toContain('--fw-skeleton-size: 24px')
    })

    it('shimmers the shape itself for rect and circle, with no lines', () => {
        const wrapper = mount(FwSkeleton, { props: { shape: 'rect' } })

        expect(wrapper.classes()).toContain('fw-skeleton-shimmer')
        expect(wrapper.find('.fw-skeleton-line').exists()).toBe(false)
    })

    it('rounds text sm and rects md by default, or as asked', async () => {
        expect(mount(FwSkeleton).classes()).toContain('fw-skeleton-radius-sm')

        const wrapper = mount(FwSkeleton, { props: { shape: 'rect' } })

        expect(wrapper.classes()).toContain('fw-skeleton-radius-md')

        await wrapper.setProps({ radius: 'pill' })

        expect(wrapper.classes()).toContain('fw-skeleton-radius-pill')
    })
})
