<template>
    <header
        ref="root"
        class="fw-navbar"
        :class="{ 'fw-navbar-has-items': hasItems, 'fw-navbar-open': menuOpen && hasItems, 'fw-navbar-skeleton': skeleton }"
        :aria-busy="skeleton ? 'true' : undefined"
        :style="sideWidth ? { '--fw-navbar-side': `${sideWidth}px` } : undefined"
        @keydown="onKeydown"
    >
        <div
            ref="bar"
            class="fw-navbar-bar"
        >
            <!-- The start group, the title and the end group are the bar's three columns: the title stays in the centre. -->
            <div
                ref="start"
                class="fw-navbar-start"
            >
                <div
                    v-if="$slots.logo"
                    class="fw-navbar-logo"
                    :inert="skeleton || undefined"
                >
                    <slot name="logo" />
                </div>

                <!-- Loading: a bar per item (or 3) in the label size; nothing to click or focus. -->
                <div
                    v-if="skeleton"
                    class="fw-navbar-nav"
                >
                    <div class="fw-navbar-items">
                        <span
                            v-for="n in skeletonCount"
                            :key="n"
                            class="fw-navbar-item fw-navbar-skeleton-item"
                        >
                            <FwSkeleton
                                type="label-md"
                                width="5rem"
                            />
                        </span>
                    </div>
                </div>
                <nav
                    v-else-if="hasItems || menuLabel"
                    class="fw-navbar-nav"
                    :aria-label="ariaLabel"
                >
                    <button
                        v-if="menuLabel"
                        ref="toggle"
                        type="button"
                        class="fw-navbar-toggle"
                        :aria-expanded="menuOpen"
                        :aria-controls="hasItems ? listId : menuControls"
                        @click="menuOpen = !menuOpen"
                    >
                        <FwIcon
                            :name="menuOpen && hasItems ? 'x' : 'list'"
                            size="md"
                        />
                        <span class="fw-navbar-toggle-label">{{ menuLabel }}</span>
                        <FwIcon
                            v-if="!hasItems"
                            class="fw-navbar-toggle-caret"
                            :name="menuOpen ? 'caret-up' : 'caret-down'"
                            weight="fill"
                            size="sm"
                        />
                    </button>
                    <ul
                        v-if="hasItems"
                        :id="listId"
                        class="fw-navbar-items"
                    >
                        <li
                            v-for="item in items"
                            :key="item.value"
                            class="fw-navbar-items-entry"
                        >
                            <component
                                :is="isLink(item) ? 'a' : 'button'"
                                class="fw-navbar-item"
                                :class="{ 'fw-navbar-item-current': item.value === model }"
                                :href="isLink(item) ? hrefOf(item) : undefined"
                                :type="isLink(item) ? undefined : 'button'"
                                :aria-current="item.value === model ? (isLink(item) ? 'page' : 'true') : undefined"
                                @click="onItemClick(item, $event)"
                            >
                                <FwIcon
                                    v-if="item.icon"
                                    :name="item.icon"
                                    size="md"
                                />
                                <span class="fw-navbar-item-label">{{ item.label }}</span>
                            </component>
                        </li>
                    </ul>
                </nav>
            </div>

            <div
                v-if="skeleton"
                class="fw-navbar-title"
            >
                <FwSkeleton
                    class="fw-navbar-title-skeleton"
                    type="heading-sm"
                    width="10rem"
                />
            </div>
            <h1
                v-else-if="title || $slots.title"
                class="fw-navbar-title"
            >
                <slot name="title">
                    {{ title }}
                </slot>
            </h1>

            <div
                ref="end"
                class="fw-navbar-end"
            >
                <div
                    v-if="$slots.actions && !skeleton"
                    class="fw-navbar-actions"
                >
                    <slot name="actions" />
                </div>

                <!-- Loading: the avatar and a name line in their real sizes. -->
                <div
                    v-if="skeleton"
                    class="fw-navbar-user"
                >
                    <span class="fw-navbar-user-toggle">
                        <FwAvatar
                            size="sm"
                            skeleton
                        />
                        <span class="fw-navbar-user-text">
                            <FwSkeleton
                                type="label-md"
                                :width="skeletonWidth(userName)"
                            />
                        </span>
                    </span>
                </div>
                <div
                    v-else-if="userName"
                    class="fw-navbar-user"
                    :class="{ dropdown: hasUserMenu }"
                >
                    <component
                        :is="hasUserMenu ? 'button' : 'div'"
                        ref="userToggle"
                        class="fw-navbar-user-toggle"
                        :type="hasUserMenu ? 'button' : undefined"
                        :data-bs-toggle="hasUserMenu ? 'dropdown' : undefined"
                        :aria-expanded="hasUserMenu ? String(userMenuOpen) : undefined"
                    >
                        <FwAvatar
                            size="sm"
                            :name="userName"
                            :src="userSrc"
                        />
                        <span class="fw-navbar-user-text">
                            <span class="fw-navbar-user-name">{{ userName }}</span>
                            <span
                                v-if="userDetail"
                                class="fw-navbar-user-detail"
                            >{{ userDetail }}</span>
                        </span>
                        <FwIcon
                            v-if="hasUserMenu"
                            class="fw-navbar-user-caret"
                            name="caret-down"
                            weight="fill"
                            size="sm"
                        />
                    </component>
                    <ul
                        v-if="hasUserMenu"
                        class="dropdown-menu dropdown-menu-end fw-navbar-user-menu"
                    >
                        <slot name="user-menu" />
                    </ul>
                </div>
            </div>
        </div>
    </header>
</template>

<script lang="ts" setup>
import { Dropdown } from 'bootstrap'
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, useId, useTemplateRef, watch } from 'vue'
import FwAvatar from '../FwAvatar/FwAvatar.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'
import { useRouterLink } from '../../utils/router'
import { skeletonWidth } from '../../utils/skeleton'

import type { FwNavbarItem, FwNavbarProps, FwNavbarValue } from './FwNavbar.types'

const props = withDefaults(defineProps<FwNavbarProps>(), {
    items: () => [],
    menuControls: undefined,
    menuLabel: undefined,
    skeleton: false,
    title: undefined,
    userDetail: undefined,
    userName: undefined,
    userSrc: undefined,
})

const slots = defineSlots<{
    /** Page actions at the end of the bar: FwButtons, a dropdown. Every FwButton here gets the bar's look: white text, cyan with a cyan outline on hover. */
    actions?(): unknown
    /** The logo at the start of the bar (the Felixworks or Coperama logo, as the app chooses), optionally a link home. */
    logo?(): unknown
    /** Replaces the `title` prop, for a title with more markup. It sits inside the `<h1>`. */
    title?(): unknown
    /** The rows of the user menu: `<li><a class="dropdown-item">` or `<li><button class="dropdown-item">`. Makes the user a button that opens it. */
    'user-menu'?(): unknown
}>()

/** The current item's `value`. With route links, set it from the route. */
const model = defineModel<FwNavbarValue>()
/** Whether the menu is open: the item panel on a narrow bar, or the app's own menu (`menuControls`) without items. */
const menuOpen = defineModel<boolean>('menuOpen', { default: false })

const { hrefFor, navigate } = useRouterLink()

const listId = `fw-navbar-${useId()}-items`
const hasItems = computed(() => props.items.length > 0)
const hasUserMenu = computed(() => Boolean(slots['user-menu']))
const skeletonCount = computed(() => props.items.length || 3)

const root = useTemplateRef<HTMLElement>('root')
const toggle = useTemplateRef<HTMLButtonElement>('toggle')

function isLink(item: FwNavbarItem): boolean {
    return item.to !== undefined || item.href !== undefined
}

function hrefOf(item: FwNavbarItem): string | undefined {
    return hrefFor(item.to) ?? item.href
}

function onItemClick(item: FwNavbarItem, event: MouseEvent) {
    model.value = item.value
    menuOpen.value = false
    navigate(event, item.to)
}

// Escape closes the menu and puts focus back on the menu button.
function onKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !menuOpen.value) return
    menuOpen.value = false
    void nextTick(() => toggle.value?.focus())
}

// A click outside the bar closes the item panel.
function onDocumentClick(event: MouseEvent) {
    if (root.value && !root.value.contains(event.target as Node)) menuOpen.value = false
}

watch(
    () => menuOpen.value && hasItems.value,
    (open) => {
        if (open) document.addEventListener('click', onDocumentClick)
        else document.removeEventListener('click', onDocumentClick)
    },
    { immediate: true },
)

// The user menu: Bootstrap's Dropdown, kept in step with its events for the caret and aria-expanded.
const userToggle = useTemplateRef<HTMLElement>('userToggle')
const userMenuOpen = ref(false)
let dropdown: Dropdown | undefined
let dropdownElement: HTMLElement | undefined

const onShown = () => {
    userMenuOpen.value = true
}
const onHidden = () => {
    userMenuOpen.value = false
}

function disposeDropdown() {
    dropdownElement?.removeEventListener('shown.bs.dropdown', onShown)
    dropdownElement?.removeEventListener('hidden.bs.dropdown', onHidden)
    dropdown?.dispose()
    dropdown = undefined
    dropdownElement = undefined
    userMenuOpen.value = false
}

function syncDropdown() {
    const element = hasUserMenu.value ? userToggle.value ?? undefined : undefined
    if (element === dropdownElement) return
    disposeDropdown()
    if (!element) return
    dropdown = Dropdown.getOrCreateInstance(element)
    dropdownElement = element
    element.addEventListener('shown.bs.dropdown', onShown)
    element.addEventListener('hidden.bs.dropdown', onHidden)
}

watch(userToggle, syncDropdown, { flush: 'post' })

// The title stays in the centre of the bar: both side columns get the width of the wider side while the bar has room
// for that, so a long title truncates before it moves. The grid alone keeps it centred only while both sides fit.
const bar = useTemplateRef<HTMLElement>('bar')
const start = useTemplateRef<HTMLElement>('start')
const end = useTemplateRef<HTMLElement>('end')
const sideWidth = ref<number>()
let sideObserver: ResizeObserver | undefined

// The width of what a group holds, from its first to its last shown child: the group itself grows with sideWidth.
function contentWidth(group: HTMLElement | null): number {
    const rects = Array.from(group?.children ?? [], child => child.getBoundingClientRect()).filter(rect => rect.width > 0)
    if (!rects.length) {
        return 0
    }
    return Math.max(...rects.map(rect => rect.right)) - Math.min(...rects.map(rect => rect.left))
}

function measureSides() {
    if (!bar.value) {
        return
    }
    const style = getComputedStyle(bar.value)
    const inner = bar.value.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd)
    const room = (inner - 2 * parseFloat(style.columnGap)) / 2
    const side = Math.ceil(Math.max(contentWidth(start.value), contentWidth(end.value)))
    // Too narrow for two equal sides: each side keeps its own width and the title moves towards the shorter one.
    sideWidth.value = side > 0 && side <= room ? side : undefined
}

function observeSides() {
    if (!sideObserver) {
        return
    }
    sideObserver.disconnect()
    for (const element of [bar.value, ...(start.value?.children ?? []), ...(end.value?.children ?? [])]) {
        if (element) {
            sideObserver.observe(element)
        }
    }
}

onUpdated(observeSides)

onMounted(() => {
    syncDropdown()
    if (typeof ResizeObserver !== 'undefined') {
        sideObserver = new ResizeObserver(measureSides)
        observeSides()
    }
    if (isDev() && !props.ariaLabel) {
        console.warn('[FwNavbar] A navbar needs an aria-label for its nav landmark.')
    }
    if (isDev() && hasItems.value && !props.menuLabel) {
        console.warn('[FwNavbar] A navbar with items needs a menuLabel: the items fold behind the menu button on a narrow bar.')
    }
})

onBeforeUnmount(() => {
    sideObserver?.disconnect()
    document.removeEventListener('click', onDocumentClick)
    disposeDropdown()
})
</script>

<style lang="scss">
@use '../../tokens' as *;

// The bar is always dark (color-bg-inverse). Inside it the default text, icon, focus, hover and skeleton colours
// switch to their inverse values, so FwButton outline or text, FwAvatar and FwSkeleton in it read on the dark fill.
// The accent (orange, teal on Coperama) stays the theme's own.
.fw-navbar {
    --color-text-default: var(--color-text-default-on-inverse);
    --color-text-muted: var(--navbar-text-muted);
    --color-icon-default: var(--color-icon-default-on-inverse);
    --color-border-default-focus: var(--color-border-default-focus-on-inverse);
    --color-bg-default-hover: var(--navbar-bg-hover);
    --color-bg-skeleton: var(--navbar-skeleton);
    --color-bg-skeleton-shine: var(--navbar-skeleton-shine);

    position: relative;
    container: fw-navbar / inline-size;
    font-family: var(--font-sans);
    color: var(--color-text-default-on-inverse);
    background: var(--color-bg-inverse);
    box-shadow: var(--shadow-tooltip);
}

.fw-navbar-bar {
    // Three columns: the side columns share the free space equally (but never get narrower than what they hold), so the
    // title sits in the centre of the bar. When the bar is too narrow for that, the title moves and then truncates.
    display: grid;
    grid-template-columns: minmax(max-content, 1fr) minmax(0, max-content) minmax(max-content, 1fr);
    gap: var(--space-6);
    align-items: center;
    min-height: var(--navbar-height);
    padding-inline: var(--space-10);
}

.fw-navbar-start {
    display: flex;
    grid-column: 1;
    gap: var(--space-6);
    align-items: center;
    justify-self: start;
    min-width: var(--fw-navbar-side, 0);
}

.fw-navbar-logo {
    display: flex;
    flex: none;
    align-items: center;
}

.fw-navbar-nav {
    display: flex;
    flex: none;
    gap: var(--space-2);
    align-items: center;
    min-width: 0;
}

.fw-navbar-items {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    padding: 0;
    margin: 0;
    list-style: none;
}

.fw-navbar-items-entry {
    display: flex;
}

// The items, the menu button and the user button: white on the bar, cyan on hover, as in the app.
.fw-navbar-item,
.fw-navbar-toggle,
.fw-navbar-user-toggle {
    position: relative;
    display: inline-flex;
    gap: var(--space-2);
    align-items: center;
    min-height: var(--size-control-md);
    padding: 0 var(--space-3);
    margin: 0;
    font: var(--type-label-md);
    color: var(--color-text-default-on-inverse);
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;
    background: none;
    border: 0;
    border-radius: var(--radius-md);

    @include focus-ring($color: var(--color-border-default-focus-on-inverse));

    &:hover {
        color: var(--navbar-item-color-hover);
    }
}

// The current page: a 2px accent line under the label (orange, teal on Coperama), 7.6:1 and 4.7:1 on the bar.
.fw-navbar-item-current::after {
    position: absolute;
    inset: auto var(--space-3) 0;
    height: var(--border-width-2);
    content: '';
    background: var(--color-bg-accent);
}

.fw-navbar-skeleton-item {
    cursor: default;
}

// With items the menu button only shows on a narrow bar; without, it opens the app's own menu and always shows.
.fw-navbar-has-items .fw-navbar-toggle {
    display: none;
}

.fw-navbar-title {
    grid-column: 2;
    min-width: 0;
    margin: 0;
    overflow: hidden;
    font: var(--type-heading-sm);
    font-weight: var(--font-weight-medium);
    color: var(--navbar-title-color);
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.fw-navbar-title-skeleton {
    margin-inline: auto;
}

.fw-navbar-end {
    display: flex;
    grid-column: 3;
    gap: var(--space-4);
    align-items: center;
    justify-content: flex-end;
    justify-self: end;
    min-width: var(--fw-navbar-side, 0);
}

.fw-navbar-actions {
    display: flex;
    gap: var(--space-2);
    align-items: center;
}

// Page actions look like the app's: white text on the bar, cyan text and a 1px cyan outline on hover (the border is
// always there, transparent, so nothing shifts). Whatever FwButton variant the app passes, the bar decides the look.
.fw-navbar .fw-navbar-actions .btn.fw-button {
    --bs-btn-padding-x: var(--space-3);
    --bs-btn-bg: transparent;
    --bs-btn-color: var(--color-text-default-on-inverse);
    --bs-btn-border-color: transparent;
    --bs-btn-hover-bg: transparent;
    --bs-btn-hover-color: var(--navbar-item-color-hover);
    --bs-btn-hover-border-color: var(--navbar-item-color-hover);
    --bs-btn-active-bg: transparent;
    --bs-btn-active-color: var(--navbar-item-color-hover);
    --bs-btn-active-border-color: var(--navbar-item-color-hover);
    --bs-btn-disabled-bg: transparent;
    --bs-btn-disabled-color: var(--color-text-default-on-inverse);
    --bs-btn-disabled-border-color: transparent;

    @include focus-ring($color: var(--color-border-default-focus-on-inverse));

    .fw-button-label {
        text-decoration: none;
    }
}

.fw-navbar-user {
    position: relative;
    display: flex;
}

.fw-navbar-user-toggle {
    gap: var(--space-3);
    padding-inline: var(--space-1) var(--space-2);
    text-align: start;
    cursor: default;

    &:hover {
        color: var(--color-text-default-on-inverse);
    }

    // Only the button version (with a user menu) is interactive.
    &:is(button) {
        cursor: pointer;

        &:hover {
            color: var(--navbar-item-color-hover);
        }
    }
}

.fw-navbar-user-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
}

.fw-navbar-user-detail {
    font: var(--type-caption);
    color: var(--navbar-text-muted);
}

.fw-navbar-user-caret {
    flex: none;
}

[aria-expanded='true'] > .fw-navbar-user-caret {
    transform: rotate(180deg);
}

// The user menu: Bootstrap's dropdown, dark like the bar.
.dropdown-menu.fw-navbar-user-menu {
    --bs-dropdown-bg: var(--color-bg-inverse);
    --bs-dropdown-color: var(--color-text-default-on-inverse);
    --bs-dropdown-border-width: 0;
    --bs-dropdown-border-radius: var(--radius-md);
    --bs-dropdown-box-shadow: var(--shadow-card);
    --bs-dropdown-font-size: var(--type-body-md-size);
    --bs-dropdown-padding-y: var(--space-2);
    --bs-dropdown-spacer: var(--space-1);
    --bs-dropdown-item-padding-x: var(--space-4);
    --bs-dropdown-item-padding-y: var(--space-2-5);
    --bs-dropdown-link-color: var(--color-text-default-on-inverse);
    --bs-dropdown-link-hover-color: var(--color-text-default-on-inverse);
    --bs-dropdown-link-hover-bg: var(--navbar-bg-hover);
    --bs-dropdown-link-active-color: var(--color-text-default-on-inverse);
    --bs-dropdown-link-active-bg: var(--navbar-bg-hover);
    --bs-dropdown-divider-bg: var(--navbar-bg-hover);

    box-shadow: var(--bs-dropdown-box-shadow);

    .dropdown-item {
        font: var(--type-body-md);

        @include focus-ring($color: var(--color-border-default-focus-on-inverse), $offset: calc(var(--focus-ring-width) * -1));
    }
}

// Narrow bar (under 62rem of its own width, where the app's navbar-expand-lg collapses): less padding, the labels
// of the hamburger (with items) and the user button only for screen readers, and the items in a panel under the bar.
@container fw-navbar (width < 62rem) {
    .fw-navbar-bar,
    .fw-navbar-start {
        gap: var(--space-3);
    }

    .fw-navbar-bar {
        padding-inline: var(--space-4);
    }

    .fw-navbar-has-items .fw-navbar-toggle {
        display: inline-flex;
    }

    .fw-navbar-has-items .fw-navbar-toggle {
        padding-inline: var(--space-2);
    }

    // Only the hamburger of a bar with items drops its label; the app's menu button keeps "Menu" at every width.
    .fw-navbar-has-items .fw-navbar-toggle-label,
    .fw-navbar-user-text {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
    }

    .fw-navbar-nav > .fw-navbar-items {
        position: absolute;
        inset: 100% 0 auto;
        display: none;
        flex-direction: column;
        align-items: stretch;
        padding: var(--space-2) var(--space-4) var(--space-4);
        background: var(--color-bg-inverse);
        box-shadow: var(--shadow-tooltip);

        .fw-navbar-open & {
            display: flex;
        }
    }

    .fw-navbar-items .fw-navbar-item {
        flex: 1;
        min-height: var(--size-control-lg);
    }

    // In the panel the current page has the accent line at the start.
    .fw-navbar-items .fw-navbar-item-current::after {
        inset: var(--space-2) auto var(--space-2) 0;
        width: var(--border-width-2);
        height: auto;
    }

    // Loading: the item bars fold away like the items.
    .fw-navbar-skeleton .fw-navbar-items {
        display: none;
    }
}

@include motion {
    .fw-navbar-item,
    .fw-navbar-toggle,
    .fw-navbar-user-toggle {
        transition: color var(--motion-duration-fast) var(--motion-easing-standard);
    }

    .fw-navbar-user-caret {
        transition: transform var(--motion-duration-fast) var(--motion-easing-standard);
    }

    @container fw-navbar (width < 62rem) {
        .fw-navbar-open .fw-navbar-nav > .fw-navbar-items {
            animation: fw-navbar-panel-in var(--motion-duration-md) var(--motion-easing-enter);
        }
    }
}

@keyframes fw-navbar-panel-in {
    from {
        opacity: 0;
        transform: translateY(calc(var(--space-2) * -1));
    }
}

// High contrast drops the fill and the shadow: a line under the bar and the panel, and the current page in Highlight.
@media (forced-colors: active) {
    .fw-navbar,
    .fw-navbar-nav > .fw-navbar-items {
        border-bottom: var(--border-width-1) solid CanvasText;
    }

    .fw-navbar-item-current::after {
        forced-color-adjust: none;
        background: Highlight;
    }

    .fw-navbar-item-current .fw-navbar-item-label {
        text-decoration: underline;
    }
}
</style>
