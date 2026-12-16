/**
 * Design system only (appended to the artifact's components/bundle.js by scripts/ds-bundle.ts, never in dist/).
 *
 * The components stay Vue 3 on Bootstrap: `<namespace>.vue.FwButton` is the library's own component.
 * Claude designs mount React components, so `<namespace>.FwButton` is a thin React wrapper that mounts that Vue
 * component in place and passes its props on:
 * - props by name (`label`, `variant`, `iconLeft`); `className` and `style` go to the root element;
 * - `on<Event>` props as Vue listeners (`onClick`);
 * - children as the default slot; a child with a `slot` attribute (`<FwButton slot="footer-end" …>`, also in
 *   x-import markup) goes to that named slot instead, as does `slots: { 'footer-end': … }`. Text goes in as text;
 *   anything else (other wrappers such as `<FelixSync.FwInput>`, plain HTML elements, a whole tree) is rendered by
 *   React into the slot with a portal, so `<FwModal inline>` can hold a real form. Slot props (scoped slots) don't
 *   cross: a slot gets the same children every time.
 *
 * Other exports of the library (tokens) stay on `<namespace>` as they are.
 *
 * Load order: window.Vue must be loaded BEFORE bundle.js, because the library build above uses it as soon as it
 * runs. React is read from window only when a component renders, so it may come before or after.
 *
 * Limits: every instance is its own Vue app, so compound components can't share provide/inject. A React child in a
 * slot needs window.ReactDOM (for the portal); without it only the text of the children goes in. React's unitless
 * style numbers (`width: 100`) get no `px` in Vue: pass strings.
 */
/* global __NAMESPACE__ */
(function (namespace) {
    'use strict'

    const library = window.FelixworksUI
    if (!library) return

    const isComponent = value => value && typeof value === 'object' && (typeof value.render === 'function' || typeof value.setup === 'function')
    const flat = children => [].concat(children ?? []).flat(Infinity)
    const isEmpty = child => child === null || child === undefined || typeof child === 'boolean'
    const isText = child => typeof child === 'string' || typeof child === 'number'
    /** Only text (and nothing that renders) in these children. */
    const textOnly = children => flat(children).every(child => isEmpty(child) || isText(child))
    const text = children => {
        const parts = flat(children).filter(isText)
        return parts.length ? parts.join('') : undefined
    }
    let warned = false

    function bridge(component, name) {
        function Bridged(props) {
            const React = window.React
            const ReactDOM = window.ReactDOM
            const host = React.useRef(null)
            const mounted = React.useRef(null)
            // The element inside the Vue component where each slot's React children go, once Vue has rendered it.
            const [targets, setTargets] = React.useState({})
            const register = React.useRef(null)
            register.current = (slot, element) => setTargets(previous => (previous[slot] === element ? previous : { ...previous, [slot]: element }))

            // Children with a `slot` attribute go to that named slot (the attribute itself is dropped), the rest to default.
            const slotValues = (current) => {
                const result = { default: [] }
                for (const child of flat(current.children)) {
                    const slot = child && typeof child === 'object' && child.props && typeof child.props.slot === 'string' ? child.props.slot : undefined
                    if (slot === undefined) {
                        result.default.push(child)
                        continue
                    }
                    const rest = { ...child.props }
                    delete rest.slot
                    ;(result[slot] ??= []).push(React.createElement(child.type, { ...rest, key: child.key ?? `${slot}-${(result[slot] ?? []).length}` }))
                }
                for (const [slot, value] of Object.entries(current.slots ?? {})) result[slot] = [...(result[slot] ?? []), ...flat(value)]
                return result
            }

            React.useLayoutEffect(() => {
                const Vue = window.Vue
                const state = Vue.shallowReactive({ props })
                const app = Vue.createApp({
                    render() {
                        const { children, className, slots, ...rest } = state.props
                        const vueSlots = {}
                        for (const [slot, value] of Object.entries(slotValues({ children, slots }))) {
                            if (flat(value).every(isEmpty)) continue
                            if (textOnly(value) || !ReactDOM?.createPortal) {
                                if (!textOnly(value) && !warned) {
                                    warned = true
                                    console.warn(`[${namespace}] window.ReactDOM is missing: only the text of React children goes into slots.`)
                                }
                                const label = text(value)
                                if (label !== undefined) vueSlots[slot] = () => label
                                continue
                            }
                            vueSlots[slot] = () => Vue.h('span', {
                                class: 'ds-bridge-slot',
                                style: { display: 'contents' },
                                'data-slot': slot,
                                ref: element => register.current?.(slot, element),
                            })
                        }
                        return Vue.h(component, { ...rest, class: className }, vueSlots)
                    },
                })
                app.mount(host.current)
                mounted.current = { app, state }
                return () => {
                    register.current = null
                    app.unmount()
                    mounted.current = null
                }
            }, [])

            React.useLayoutEffect(() => {
                if (mounted.current) mounted.current.state.props = props
            })

            const values = slotValues(props)
            const portals = ReactDOM?.createPortal
                ? Object.entries(targets)
                    .filter(([slot, element]) => element && values[slot] !== undefined && !textOnly(values[slot]))
                    .map(([slot, element]) => ReactDOM.createPortal(values[slot], element, slot))
                : []
            return React.createElement(
                React.Fragment,
                null,
                React.createElement('span', { ref: host, style: { display: 'contents' } }),
                ...portals,
            )
        }
        Bridged.displayName = name
        return Bridged
    }

    const vue = {}
    const exported = {}
    for (const [name, value] of Object.entries(library)) {
        if (isComponent(value)) {
            vue[name] = value
            exported[name] = bridge(value, name)
        }
        else {
            exported[name] = value
        }
    }

    window[namespace] = Object.assign(exported, { vue })
})(__NAMESPACE__)
