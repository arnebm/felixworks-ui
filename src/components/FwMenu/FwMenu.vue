<template>
    <!-- Marks where the menu is used, so the teleported menu can take the theme (wall) of that place. -->
    <span
        v-if="!inline"
        ref="anchor"
        class="fw-menu-anchor"
        hidden
    ></span>
    <Teleport
        to="body"
        :disabled="inline"
    >
        <div
            v-bind="$attrs"
            ref="root"
            :class="inline ? 'fw-menu-inline' : 'modal fade fw-menu-modal'"
            :data-theme="inline ? undefined : theme"
            :tabindex="inline ? undefined : -1"
            :role="inline ? 'dialog' : undefined"
            :aria-labelledby="titleId"
        >
            <div :class="inline ? undefined : 'modal-dialog fw-menu-dialog'">
                <div
                    v-if="rendered"
                    class="fw-menu"
                    :class="{ 'modal-content': !inline }"
                >
                    <FwButton
                        class="fw-menu-close"
                        variant="tertiary"
                        size="sm"
                        icon-left="x"
                        :aria-label="closeLabel"
                        @click="close"
                    />
                    <h2
                        :id="titleId"
                        class="fw-menu-title"
                    >
                        {{ title }}
                    </h2>
                    <nav
                        class="fw-menu-nav"
                        :aria-labelledby="titleId"
                    >
                        <ul
                            v-if="tiles.length"
                            class="fw-menu-tiles"
                        >
                            <li
                                v-for="tile in tiles"
                                :key="tile.key"
                            >
                                <component
                                    :is="tagFor(tile)"
                                    v-bind="attrsFor(tile)"
                                    class="fw-menu-tile"
                                    :class="{ 'fw-menu-disabled': tile.disabled }"
                                    @click="onSelect($event, tile)"
                                >
                                    <FwIcon
                                        :name="tile.icon"
                                        size="md"
                                    />
                                    <span class="fw-menu-label">
                                        {{ tile.label }}
                                        <FwMenuBadge :item="tile" />
                                    </span>
                                </component>
                            </li>
                        </ul>
                        <div
                            v-if="placed.length"
                            class="fw-menu-groups"
                        >
                            <section
                                v-for="group in placed"
                                :key="group.title"
                                class="fw-menu-group"
                                :style="{ gridRow: group.row, gridColumn: group.column }"
                            >
                                <h3
                                    :id="group.id"
                                    class="fw-menu-group-title"
                                >
                                    {{ group.title }}
                                </h3>
                                <div
                                    v-if="group.languages"
                                    class="fw-menu-languages"
                                    role="radiogroup"
                                    :aria-labelledby="group.id"
                                >
                                    <FwRadio
                                        v-for="option in languages"
                                        :key="option.value"
                                        v-model="language"
                                        :name="radioName"
                                        :value="option.value"
                                        :label="option.label"
                                    />
                                </div>
                                <ul
                                    v-else
                                    class="fw-menu-links"
                                    :aria-labelledby="group.id"
                                >
                                    <li
                                        v-for="link in group.items"
                                        :key="link.key"
                                    >
                                        <component
                                            :is="tagFor(link)"
                                            v-bind="attrsFor(link)"
                                            class="fw-menu-link"
                                            :class="{ 'fw-menu-disabled': link.disabled }"
                                            @click="onSelect($event, link)"
                                        >
                                            <FwIcon
                                                :name="link.icon"
                                                :size="20"
                                            />
                                            <span class="fw-menu-label">
                                                {{ link.label }}
                                                <FwMenuBadge :item="link" />
                                            </span>
                                        </component>
                                    </li>
                                </ul>
                            </section>
                        </div>
                    </nav>
                </div>
            </div>
        </div>
    </Teleport>
</template>

<script lang="ts" setup>
import { Modal } from 'bootstrap'
import { computed, defineComponent, h, nextTick, onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from 'vue'
import FwButton from '../FwButton/FwButton.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwRadio from '../FwRadio/FwRadio.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { useRouterLink } from '../../utils/router'
import { isDev } from '../../utils/env'

import type { PropType } from 'vue'
import type { FwMenuGroup, FwMenuItem, FwMenuProps } from './FwMenu.types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<FwMenuProps>(), {
    groups: () => [],
    inline: false,
    languages: () => [],
    tiles: () => [],
})

/** Open or closed. The navbar's `menu-open` and this are the same ref. The menu sets it to `false` itself when it closes. */
const open = defineModel<boolean>('open', { default: false })

/** The chosen language, e.g. `nl`. */
const language = defineModel<string>('language')

const emit = defineEmits<{
    /** A tile or link was chosen. Links with `to` or `href` also navigate; the menu closes either way. */
    select: [item: FwMenuItem]
}>()

const id = useId()
const titleId = `fw-menu-${id}-title`
const radioName = `fw-menu-${id}-language`

const { hrefFor, navigate } = useRouterLink()

// The count dot after a label: a number or mark, or a skeleton dot while it loads.
const FwMenuBadge = defineComponent({
    props: { item: { type: Object as PropType<FwMenuItem>, required: true } },
    setup(badgeProps) {
        return () => {
            const { badge, badgeLabel } = badgeProps.item
            if (badge === undefined || badge === '' || badge === 0) return null
            if (badge === 'loading') {
                return h('span', { class: 'fw-menu-badge fw-menu-badge-loading', 'aria-hidden': 'true' }, [
                    h(FwSkeleton, { shape: 'circle', size: 16 }),
                ])
            }
            return [
                h('span', { class: 'fw-menu-badge', 'aria-hidden': badgeLabel ? 'true' : undefined }, String(badge)),
                badgeLabel ? h('span', { class: 'visually-hidden' }, `, ${badgeLabel}`) : null,
            ]
        }
    },
})

function tagFor(item: FwMenuItem) {
    return item.to !== undefined || item.href ? 'a' : 'button'
}

function attrsFor(item: FwMenuItem) {
    if (tagFor(item) === 'button') return { type: 'button', disabled: item.disabled || undefined }
    return {
        href: item.disabled ? undefined : hrefFor(item.to) ?? item.href,
        role: item.disabled ? 'link' : undefined,
        'aria-disabled': item.disabled ? 'true' : undefined,
    }
}

function onSelect(event: MouseEvent, item: FwMenuItem) {
    if (item.disabled) {
        event.preventDefault()
        return
    }
    emit('select', item)
    navigate(event, item.to)
    close()
}

// Row by row: a group takes the next cell; `column` picks the cell and starts a new row when that cell is taken.
const placed = computed(() => {
    let row = 1
    let next = 0
    return props.groups.map((group: FwMenuGroup, index) => {
        const cell = group.column === 'end' ? 1 : group.column === 'start' ? 0 : next
        if (cell < next) row += 1
        const place = { ...group, id: `fw-menu-${id}-group-${index}`, row, column: cell + 1 }
        next = cell + 1
        if (next > 1) {
            row += 1
            next = 0
        }
        return place
    })
})

// Bootstrap's modal: it opens and closes the panel, draws the backdrop, locks the page scroll and traps focus.

const root = useTemplateRef<HTMLElement>('root')
const anchor = useTemplateRef<HTMLElement>('anchor')
/** The content is only mounted while the menu is open or closing. */
const rendered = ref(props.inline || open.value)
const theme = ref<string>()

let instance: Modal | undefined
let unmounting = false
let shown = false
let opener: HTMLElement | null = null

function close() {
    if (props.inline) return
    open.value = false
}

async function show() {
    if (!instance) return
    opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    // Teleported to the body, the menu leaves the wall it was used on: it takes that wall's theme (its accent) along.
    theme.value = anchor.value?.closest<HTMLElement>('[data-theme]')?.dataset.theme
    rendered.value = true
    await nextTick()
    instance.show()
}

function onShow() {
    shown = true
}

function onShown() {
    root.value?.querySelector<HTMLElement>('.fw-menu-tile, .fw-menu-link')?.focus()
    if (!open.value) instance?.hide()
}

// Escape, the backdrop and a `data-bs-dismiss` close through Bootstrap: keep v-model in step.
function onHide() {
    if (!unmounting && open.value) open.value = false
}

function onHidden() {
    shown = false
    rendered.value = false
    if (unmounting) return
    if (opener?.isConnected) opener.focus()
    opener = null
    if (open.value) void show()
}

watch(open, (value) => {
    if (props.inline) return
    if (value) void show()
    else instance?.hide()
})

const listeners: [string, () => void][] = [
    ['show.bs.modal', onShow],
    ['shown.bs.modal', onShown],
    ['hide.bs.modal', onHide],
    ['hidden.bs.modal', onHidden],
]

onMounted(() => {
    if (isDev() && props.tiles.length > 4) {
        console.warn('[FwMenu] At most four tiles fit the row.')
    }
    if (isDev() && props.groups.some(group => group.languages) && !props.languages.length) {
        console.warn('[FwMenu] A language group needs `languages`.')
    }
    if (props.inline || !root.value) return
    instance = Modal.getOrCreateInstance(root.value, { backdrop: true, focus: true, keyboard: true })
    for (const [name, listener] of listeners) root.value.addEventListener(name, listener)
    if (open.value) void show()
})

onBeforeUnmount(() => {
    const el = root.value
    const modal = instance
    if (!el || !modal) return
    unmounting = true
    for (const [name, listener] of listeners) {
        if (name !== 'hidden.bs.modal') el.removeEventListener(name, listener)
    }
    // Unmounted while open (a route change): let Bootstrap hide it first, so the backdrop goes and the page scrolls again.
    if (shown) {
        el.addEventListener('hidden.bs.modal', () => modal.dispose(), { once: true })
        modal.hide()
    }
    else {
        modal.dispose()
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

// The dialog: under the navbar, lined up with its menu button (the bar's space-10 padding); a sheet from the bottom on a
// phone. Bootstrap's modal draws the backdrop.
.fw-menu-modal {
    --bs-modal-width: var(--menu-width);
    --bs-modal-margin: var(--space-4);
    --bs-modal-bg: transparent;
    --bs-modal-border-width: 0;
    --bs-modal-border-radius: var(--radius-md);
    --bs-modal-box-shadow: none;

    .fw-menu-dialog {
        margin: var(--space-12) var(--space-4) var(--space-6) var(--space-10);

        @include media-down(sm) {
            align-items: flex-end;
            max-width: none;
            min-height: 75vh;
            margin: 25vh 0 0;
        }
    }

    @include motion {
        &.fade .fw-menu-dialog {
            transition: transform var(--motion-duration-md) var(--motion-easing-enter);
            transform: translateY(calc(var(--space-2) * -1));

            @include media-down(sm) {
                transform: translateY(var(--space-12));
            }
        }

        &.show .fw-menu-dialog {
            transform: none;
        }
    }
}

// The panel: dark on every wall, so it uses the on-inverse tokens and not the wall's own. Only the accent follows the
// theme.
.fw-menu {
    position: relative;
    box-sizing: border-box;
    width: 100%;
    max-width: var(--menu-width);
    padding: var(--space-6);
    overflow: hidden;
    color: var(--color-text-default-on-inverse);
    background: var(--color-bg-inverse);
    border: 0;
    border-radius: var(--radius-md);

    // The cap: a circle in the accent of which space-8 shows on the top edge.
    &::before {
        position: absolute;
        top: calc(var(--space-8) - var(--menu-cap-size));
        left: 50%;
        width: var(--menu-cap-size);
        height: var(--menu-cap-size);
        content: '';
        background: var(--color-bg-accent);
        border-radius: var(--radius-circle);
        transform: translateX(-50%);
    }

    @include media-down(sm) {
        padding-bottom: var(--space-12);
        border-end-start-radius: 0;
        border-end-end-radius: 0;
    }
}

// The close button: FwButton tertiary, white on the panel, cyan on hover, the cyan focus ring.
.fw-menu .btn.fw-menu-close {
    --bs-btn-color: var(--color-text-default-on-inverse);
    --bs-btn-hover-color: var(--menu-item-color-hover);
    --bs-btn-active-color: var(--menu-item-color-hover);
    --bs-btn-bg: transparent;
    --bs-btn-hover-bg: transparent;
    --bs-btn-active-bg: transparent;
    --bs-btn-border-color: transparent;
    --bs-btn-hover-border-color: transparent;
    --bs-btn-active-border-color: transparent;

    position: absolute;
    z-index: 1;
    top: var(--space-2);
    inset-inline-end: var(--space-2);

    @include focus-ring($color: var(--color-border-default-focus-on-inverse));
}

.fw-menu-title {
    position: relative;
    margin: 0 0 var(--space-6);
    padding-top: var(--space-6);
    font: var(--type-body-md);
    color: inherit;
    text-align: center;
}

.fw-menu-tiles {
    display: grid;
    grid-auto-columns: 1fr;
    grid-auto-flow: column;
    gap: var(--space-2);
    margin: 0 0 var(--space-6);
    padding: 0;
    list-style: none;

    @include media-down(sm) {
        grid-auto-flow: row;
        grid-template-columns: 1fr 1fr;
    }
}

// Tiles and links share the reset: a link or a button with no look of its own.
.fw-menu-tile,
.fw-menu-link {
    position: relative;
    margin: 0;
    color: var(--color-text-default-on-inverse);
    text-decoration: none;
    cursor: pointer;
    background: none;
    border: 0;

    @include focus-ring($color: var(--color-border-default-focus-on-inverse));

    &.fw-menu-disabled {
        cursor: not-allowed;
        opacity: var(--opacity-disabled);
    }
}

.fw-menu-tile {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    min-height: var(--menu-tile-height);
    padding: var(--space-5) var(--space-1);
    font: var(--type-body-sm);
    text-align: center;
    background: var(--color-bg-inverse);
    border: var(--border-width-2) solid var(--menu-line);
    border-radius: var(--radius-md);

    &:not(.fw-menu-disabled):hover {
        background: var(--menu-tile-bg-hover);
        border-color: var(--menu-tile-border-hover);
    }

    &:not(.fw-menu-disabled):active {
        background: var(--menu-tile-bg-pressed);
        border-color: var(--menu-tile-border-hover);
    }
}

// The groups fill a two-column grid row by row, as the app's rows; a row is as high as its taller group.
.fw-menu-groups {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: var(--space-8) var(--space-6);
    align-items: start;

    @include media-down(sm) {
        grid-template-columns: minmax(0, 1fr);

        // On a phone the groups stack in their order.
        .fw-menu-group {
            grid-row: auto !important;
            grid-column: auto !important;
        }
    }
}

.fw-menu-group-title {
    margin: 0 0 var(--space-4);
    padding-bottom: var(--space-2);
    font: var(--type-body-md);
    color: inherit;
    border-bottom: var(--border-width-2) solid var(--menu-line);
}

.fw-menu-links {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
}

.fw-menu-link {
    display: inline-flex;
    gap: var(--space-2);
    align-items: center;
    min-height: var(--size-icon-md);
    padding: 0;
    font: var(--type-body-sm);
    text-align: start;
    border-radius: var(--radius-sm);

    .fw-icon {
        font-size: var(--menu-link-icon-size);
    }

    &:not(.fw-menu-disabled):hover,
    &:not(.fw-menu-disabled):active {
        color: var(--menu-item-color-hover);
    }
}

.fw-menu-label {
    display: inline-flex;
    gap: var(--space-1);
    align-items: flex-start;
}

// The count dot: raised to the top of the text, the number navy on the accent (white would be 2:1).
.fw-menu-badge {
    position: relative;
    top: calc(var(--space-1) * -1);
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--size-icon-sm);
    height: var(--size-icon-sm);
    padding: 0 var(--space-1);
    font: var(--type-caption);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-action-accent);
    background: var(--color-bg-accent);
    border-radius: var(--radius-pill);
}

// Loading: FwSkeleton in the dark panel's skeleton colours.
.fw-menu-badge.fw-menu-badge-loading {
    --color-bg-skeleton: var(--menu-skeleton);
    --color-bg-skeleton-shine: var(--menu-skeleton-shine);

    padding: 0;
    background: none;
}

// The languages: FwRadio in the panel's colours, side by side.
.fw-menu-languages {
    display: flex;
    flex-wrap: wrap;
    gap: 0 var(--space-6);

    .form-check.fw-radio {
        --fw-radio-ring: var(--color-text-default-on-inverse);
        --fw-radio-ring-hover: var(--menu-item-color-hover);
        --fw-radio-fill: var(--color-bg-accent);
        --fw-radio-halo: var(--menu-tile-bg-hover);
        --fw-radio-text: var(--color-text-default-on-inverse);

        font: var(--type-body-sm);

        &:not(.fw-radio-disabled):hover {
            --fw-radio-text: var(--menu-item-color-hover);
        }
    }

    .fw-radio-input {
        @include focus-ring($color: var(--color-border-default-focus-on-inverse));
    }
}

@include motion {
    .fw-menu-tile {
        transition:
            background-color var(--motion-duration-fast) var(--motion-easing-standard),
            border-color var(--motion-duration-fast) var(--motion-easing-standard);
    }

    .fw-menu-link {
        transition: color var(--motion-duration-fast) var(--motion-easing-standard);
    }
}

@media (forced-colors: active) {
    .fw-menu {
        border: var(--border-width-1) solid CanvasText;
    }

    .fw-menu-tile {
        border-color: CanvasText;
    }

    .fw-menu-badge {
        border: var(--border-width-1) solid CanvasText;
    }
}
</style>
