import { getCurrentInstance } from 'vue'

/** A vue-router route location: a path, or an object such as `{ name, params, query }`. */
export type FwRouteLocation = string | Record<string, unknown>

/** The parts of vue-router's router the components need. Found at runtime, so the library does not depend on vue-router. */
interface RouterLike {
    push(to: FwRouteLocation): Promise<unknown>
    resolve(to: FwRouteLocation): { href: string }
}

/**
 * Route links without a dependency on vue-router. Call it in `setup`.
 * - `hrefFor(to)`: the href, resolved by the router; without the router a string is used as it is.
 * - `navigate(event, to, target)`: after the click handlers, a plain left click goes through the router.
 *   A modified click (new tab), `target="_blank"` or a click a handler prevented is left to the browser.
 */
export function useRouterLink() {
    const router = getCurrentInstance()?.appContext.config.globalProperties.$router as RouterLike | undefined

    function hrefFor(to: FwRouteLocation | undefined): string | undefined {
        if (to === undefined) return undefined
        if (router) return router.resolve(to).href
        return typeof to === 'string' ? to : undefined
    }

    function navigate(event: MouseEvent, to: FwRouteLocation | undefined, target?: string): void {
        if (to === undefined || !router || event.defaultPrevented) return
        const plain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
        if (!plain || target === '_blank') return
        event.preventDefault()
        void router.push(to)
    }

    return { hasRouter: Boolean(router), hrefFor, navigate }
}
