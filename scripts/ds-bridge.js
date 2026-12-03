/**
 * Design system only (appended to the artifact's components/bundle.js by scripts/ds-bundle.ts, never in dist/).
 *
 * The components stay Vue 3 on Bootstrap: `<namespace>.vue.FwButton` is the library's own component.
 * Claude designs mount React components, so `<namespace>.FwButton` is a thin React wrapper that mounts that Vue
 * component in place and passes its props on:
 * - props by name (`label`, `variant`, `iconLeft`); `className` and `style` go to the root element;
 * - `on<Event>` props as Vue listeners (`onClick`);
 * - text children as the default slot (other React children can't cross into Vue and are ignored);
 * - `slots: { 'icon-left': 'text' }` for named slots, text only.
 *
 * React and Vue are read from window when a component renders, so the order of the scripts doesn't matter.
 */
/* global __NAMESPACE__ */
(function (namespace) {
    'use strict'

    const library = window.FelixworksUI
    if (!library) return

    const isComponent = value => value && typeof value === 'object' && (typeof value.render === 'function' || typeof value.setup === 'function')
    const text = children => {
        const parts = [].concat(children ?? []).flat(Infinity).filter(child => typeof child === 'string' || typeof child === 'number')
        return parts.length ? parts.join('') : undefined
    }

    function bridge(component, name) {
        function Bridged(props) {
            const React = window.React
            const host = React.useRef(null)
            const mounted = React.useRef(null)

            React.useLayoutEffect(() => {
                const Vue = window.Vue
                const state = Vue.shallowReactive({ props })
                const app = Vue.createApp({
                    render() {
                        const { children, className, slots = {}, ...rest } = state.props
                        const vueSlots = {}
                        const label = text(children)
                        if (label !== undefined) vueSlots.default = () => label
                        for (const [slot, value] of Object.entries(slots)) vueSlots[slot] = () => text(value)
                        return Vue.h(component, { ...rest, class: className }, vueSlots)
                    },
                })
                app.mount(host.current)
                mounted.current = { app, state }
                return () => {
                    app.unmount()
                    mounted.current = null
                }
            }, [])

            React.useLayoutEffect(() => {
                if (mounted.current) mounted.current.state.props = props
            })

            return React.createElement('span', { ref: host, style: { display: 'contents' } })
        }
        Bridged.displayName = name
        return Bridged
    }

    const vue = {}
    const react = {}
    for (const [name, value] of Object.entries(library)) {
        if (!isComponent(value)) continue
        vue[name] = value
        react[name] = bridge(value, name)
    }

    window[namespace] = Object.assign(react, { vue })
})(__NAMESPACE__)
