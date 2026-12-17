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
 *   cross into React: a slot gets the same children every time it renders.
 * - per row: a slot that Vue renders once per row (FwTable `cell-<key>` and `details`, FwRepeater `row`) can be
 *   addressed for one row with `@<row>`: `slot="cell-pause@3"` goes only to row 3. `<row>` is the row's key
 *   (`rowKey`, `id` by default) or, when no row has that key, its index. Rows without their own child get the
 *   slot without `@` if there is one, else the component's own fallback (FwTable shows the cell's text and no
 *   details row). A slot without `@` renders in every row.
 *
 * Other exports of the library (tokens) stay on `<namespace>` as they are.
 *
 * Load order: window.Vue must be loaded BEFORE bundle.js, because the library build above uses it as soon as it
 * runs. React is read from window only when a component renders, so it may come before or after.
 *
 * Loops and conditions on a canvas (sc-for, sc-if) render as React Fragments: they are unwrapped, so a `slot` child
 * inside one (`slot="cell-pause@{{ row.id }}"` in a loop, `slot="footer-end"` in a condition) still reaches its slot.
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
    // Children as one flat list: arrays and React Fragments (loops and conditions on a canvas render as Fragments)
    // are unwrapped, recursively, so a `slot` child inside one still reaches its slot. A child from a Fragment gets
    // the Fragment's key in front of its own, so children of two loops never share a key.
    const isFragment = child => child !== null && typeof child === 'object' && window.React && child.type === window.React.Fragment
    const flat = (children, prefix = '') => [].concat(children ?? []).flat(Infinity).flatMap((child, index) => {
        if (isFragment(child)) return flat(child.props.children, `${prefix}${child.key ?? index}/`)
        if (!prefix || child === null || typeof child !== 'object' || !child.props || !window.React) return [child]
        return [window.React.cloneElement(child, { key: `${prefix}${child.key ?? index}` })]
    })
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
            // The elements inside the Vue component where slots' React children go, once Vue has rendered them:
            // { [target id]: { slot, element } }. A slot rendered once per row has one target per row.
            const [targets, setTargets] = React.useState({})
            const register = React.useRef(null)
            register.current = (id, slot, element) => setTargets((previous) => {
                if (!element) {
                    if (!previous[id]) return previous
                    const next = { ...previous }
                    delete next[id]
                    return next
                }
                return previous[id]?.element === element && previous[id].slot === slot ? previous : { ...previous, [id]: { slot, element } }
            })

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
                // A row's key as a string (`rowKey`, `id` by default), or undefined.
                const keyOf = (row, rowKey) => {
                    if (!row || typeof row !== 'object') return undefined
                    const key = typeof rowKey === 'function' ? rowKey(row) : row[rowKey ?? 'id']
                    return typeof key === 'string' || typeof key === 'number' ? String(key) : undefined
                }
                const span = (id, slot) => Vue.h('span', {
                    class: 'ds-bridge-slot',
                    style: { display: 'contents' },
                    'data-slot': slot,
                    ref: element => register.current?.(id, slot, element),
                })
                const app = Vue.createApp({
                    render() {
                        const { children, className, slots, ...rest } = state.props
                        const values = slotValues({ children, slots })
                        // `@<row>` is a row key when some row has that key (FwTable `rows`, FwRepeater `modelValue`), else an index.
                        const allRows = Array.isArray(rest.rows) ? rest.rows : Array.isArray(rest.modelValue) ? rest.modelValue : []
                        const keys = new Set(allRows.map(row => keyOf(row, rest.rowKey)).filter(key => key !== undefined))
                        // One Vue slot per name; children for `name@row` are picked per row inside it.
                        const byName = {}
                        for (const [slot, value] of Object.entries(values)) {
                            if (flat(value).every(isEmpty)) continue
                            const at = slot.lastIndexOf('@')
                            const name = at > 0 ? slot.slice(0, at) : slot
                            const entry = (byName[name] ??= { all: undefined, rows: {} })
                            if (at > 0) entry.rows[slot.slice(at + 1)] = value
                            else entry.all = value
                        }
                        const vueSlots = {}
                        for (const [name, entry] of Object.entries(byName)) {
                            const perRow = Object.keys(entry.rows).length > 0
                            const portable = !!ReactDOM?.createPortal
                            const values = [entry.all, ...Object.values(entry.rows)].filter(value => value !== undefined)
                            if (!portable && values.some(value => !textOnly(value)) && !warned) {
                                warned = true
                                console.warn(`[${namespace}] window.ReactDOM is missing: only the text of React children goes into slots.`)
                            }
                            // What to render for one value: text in place, anything else a portal target.
                            const render = (value, slot, id) => {
                                if (textOnly(value) || !portable) {
                                    const label = text(value)
                                    return label === undefined ? [] : label
                                }
                                return span(id, slot)
                            }
                            vueSlots[name] = (slotProps) => {
                                const key = keyOf(slotProps?.row, rest.rowKey)
                                const index = typeof slotProps?.index === 'number' ? String(slotProps.index) : undefined
                                const id = key !== undefined ? `${name}#${key}` : index !== undefined ? `${name}#${index}` : name
                                if (perRow) {
                                    const own = key !== undefined && entry.rows[key] !== undefined
                                        ? key
                                        : index !== undefined && entry.rows[index] !== undefined && !keys.has(index) ? index : undefined
                                    if (own !== undefined) return render(entry.rows[own], `${name}@${own}`, `${name}@${own}`)
                                }
                                // Returning nothing lets the component show its own fallback for this row.
                                return entry.all === undefined ? [] : render(entry.all, name, id)
                            }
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
            // The same children may go to several targets (a slot without `@` in every row): React renders each copy.
            const portals = ReactDOM?.createPortal
                ? Object.entries(targets)
                    .filter(([, { slot, element }]) => element && values[slot] !== undefined && !textOnly(values[slot]))
                    .map(([id, { slot, element }]) => ReactDOM.createPortal(values[slot], element, id))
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
