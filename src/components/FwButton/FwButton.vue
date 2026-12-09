<template>
    <component
        :is="isLink ? 'a' : 'button'"
        class="btn fw-button"
        :class="[
            `fw-button-${variant}`,
            `fw-button-${size}`,
            {
                'active': pressed && !isIconToggle,
                'disabled': isLink && disabled,
                'fw-button-block': block,
                'fw-button-icon-only': !hasLabel,
                'fw-button-icon-toggle': isIconToggle,
                [`fw-button-pressed-${pressedTone}`]: isIconToggle && pressedTone,
                'fw-button-loading': loading,
            },
        ]"
        :type="isLink ? undefined : type"
        :href="isLink && !inert ? linkHref : undefined"
        :target="isLink ? target : undefined"
        :rel="isLink ? rel : undefined"
        :role="isLink && inert ? 'link' : undefined"
        :tabindex="linkTabindex"
        :disabled="isLink ? undefined : disabled"
        :aria-disabled="inert && !(disabled && !isLink) ? 'true' : undefined"
        :aria-busy="loading ? 'true' : undefined"
        :aria-pressed="pressed === undefined ? undefined : String(pressed)"
        :aria-label="ariaLabel"
        @click="onClick"
    >
        <span
            v-if="loading"
            class="fw-button-spinner"
            aria-hidden="true"
        ></span>
        <slot name="icon-left">
            <span
                v-if="iconLeft && indicator"
                class="fw-button-icon"
            >
                <FwIcon
                    :name="iconLeft"
                    :size="iconSize"
                    weight="fill"
                />
                <span
                    class="fw-button-indicator"
                    aria-hidden="true"
                ></span>
            </span>
            <FwIcon
                v-else-if="iconLeft"
                :name="iconLeft"
                :size="iconSize"
                :weight="iconWeight"
            />
        </slot>
        <span
            v-if="hasLabel"
            class="fw-button-label"
        ><slot>{{ label }}</slot></span>
        <slot name="icon-right">
            <FwIcon
                v-if="iconRight"
                :name="iconRight"
                :size="iconSize"
                :weight="iconWeight"
            />
        </slot>
        <span
            v-if="indicator && indicatorLabel"
            class="visually-hidden"
        >, {{ indicatorLabel }}</span>
        <span
            v-if="loading && loadingLabel"
            class="visually-hidden"
        >{{ loadingLabel }}</span>
    </component>
</template>

<script lang="ts" setup>
import { computed, onMounted } from 'vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import { isDev } from '../../utils/env'
import { useRouterLink } from '../../utils/router'

import type { FwButtonProps } from './FwButton.types'

const props = withDefaults(defineProps<FwButtonProps>(), {
    ariaLabel: undefined,
    block: false,
    disabled: false,
    href: undefined,
    iconLeft: undefined,
    iconRight: undefined,
    indicator: false,
    indicatorLabel: '',
    label: '',
    loading: false,
    loadingLabel: '',
    pressed: undefined,
    pressedTone: undefined,
    rel: undefined,
    size: 'md',
    target: undefined,
    to: undefined,
    type: 'button',
    variant: 'primary',
})

const emit = defineEmits<{
    /** Activated. Not emitted while disabled or loading. */
    click: [event: MouseEvent]
}>()

const slots = defineSlots<{
    /** The label. Replaces `label`. */
    'default'?(): unknown
    /** Replaces the left icon, e.g. an icon in another weight. */
    'icon-left'?(): unknown
    /** Replaces the right icon. */
    'icon-right'?(): unknown
}>()

const { hasRouter, hrefFor, navigate } = useRouterLink()

const linkHref = computed(() => hrefFor(props.to) ?? props.href)
const isLink = computed(() => Boolean(linkHref.value))
const hasLabel = computed(() => Boolean(props.label) || Boolean(slots.default))
const inert = computed(() => props.disabled || props.loading)
const iconSize = computed(() => (props.size === 'sm' ? 'sm' : 'md'))
// An icon-only toggle (a favourite heart, a note) shows its state in the icon, not in a fill.
const isIconToggle = computed(() => !hasLabel.value && props.pressed !== undefined)
const iconWeight = computed(() => (isIconToggle.value && props.pressed ? 'fill' : undefined))
// A link without href drops out of the tab order: a disabled one should, a loading one keeps its focus.
const linkTabindex = computed(() => {
    if (!isLink.value || !inert.value) return undefined
    return props.disabled ? -1 : 0
})

function onClick(event: MouseEvent) {
    // Also stops a submit button inside a form while it is loading.
    if (inert.value) {
        event.preventDefault()
        event.stopImmediatePropagation()
        return
    }
    emit('click', event)
    // A plain left click on a `to` link goes through the router; a modified click (new tab) is left to the browser.
    navigate(event, props.to, props.target)
}

onMounted(() => {
    if (isDev() && !hasLabel.value && !props.ariaLabel) {
        console.warn('[FwButton] An icon-only button needs an aria-label.')
    }
    if (isDev() && props.indicator && !props.iconLeft && !slots['icon-left']) {
        console.warn('[FwButton] `indicator` puts a dot on the left icon: it needs `iconLeft`.')
    }
    if (isDev() && props.to !== undefined && !hasRouter && typeof props.to !== 'string') {
        console.warn('[FwButton] `to` needs vue-router in the app for a route object; it renders a button now.')
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

// Filled variants: a fill, its hover fill and a text colour, all per wall.
@mixin filled($role) {
    --bs-btn-bg: var(--color-bg-action-#{$role});
    --bs-btn-color: var(--color-text-action-#{$role});
    --bs-btn-hover-bg: var(--color-bg-action-#{$role}-hover);
    --bs-btn-hover-color: var(--color-text-action-#{$role});
}

// Transparent variants: no fill, the plain hover fill of the surface.
@mixin transparent($color) {
    --bs-btn-bg: transparent;
    --bs-btn-color: #{$color};
    --bs-btn-hover-bg: var(--color-bg-default-hover);
    --bs-btn-hover-color: #{$color};
}

// `.btn.fw-button`: Bootstrap's .btn sets the same variables, so this has to win whatever the CSS order.
.btn.fw-button {
    --bs-btn-padding-x: var(--space-4);
    --bs-btn-padding-y: 0;
    --bs-btn-font-family: var(--font-sans);
    --bs-btn-font-size: var(--type-label-md-size);
    --bs-btn-font-weight: var(--type-label-md-weight);
    --bs-btn-line-height: var(--type-label-md-line-height);
    --bs-btn-border-width: var(--border-width-1);
    --bs-btn-border-color: transparent;
    --bs-btn-hover-border-color: transparent;
    --bs-btn-active-border-color: transparent;
    --bs-btn-disabled-border-color: transparent;
    --bs-btn-border-radius: var(--radius-md);
    --bs-btn-box-shadow: none;
    --bs-btn-focus-box-shadow: none;
    --bs-btn-disabled-opacity: var(--opacity-disabled);

    // The pressed fill is the hover fill; the button also moves 1px down.
    --bs-btn-active-bg: var(--bs-btn-hover-bg);
    --bs-btn-active-color: var(--bs-btn-hover-color);
    --bs-btn-disabled-bg: var(--bs-btn-bg);
    --bs-btn-disabled-color: var(--bs-btn-color);
    --fw-button-icon-size: var(--size-icon-md);

    position: relative;
    display: inline-flex;
    gap: var(--space-2);
    align-items: center;
    justify-content: center;
    min-height: var(--size-control-md);
    white-space: nowrap;
    text-decoration: none;
    transition: none;

    @include focus-ring;

    @include motion {
        transition:
            color var(--motion-duration-fast) var(--motion-easing-standard),
            background-color var(--motion-duration-fast) var(--motion-easing-standard),
            border-color var(--motion-duration-fast) var(--motion-easing-standard);
    }

    &:active:not(:disabled, [aria-disabled='true']) {
        transform: translateY(1px);
    }

    &[aria-disabled='true'] {
        cursor: not-allowed;
    }

    // Sizes

    &.fw-button-sm {
        --bs-btn-padding-x: var(--space-3);
        --bs-btn-font-size: var(--type-label-sm-size);
        --bs-btn-font-weight: var(--type-label-sm-weight);
        --bs-btn-line-height: var(--type-label-sm-line-height);
        --fw-button-icon-size: var(--size-icon-sm);

        min-height: var(--size-control-sm);
    }

    &.fw-button-block {
        width: 100%;
    }

    // Variants

    @each $role in primary, secondary, tertiary, dark, accent, danger, success {
        &.fw-button-#{$role} {
            @include filled($role);
        }
    }

    &.fw-button-clear {
        @include transparent(var(--color-text-accent));
    }

    // On a card: a beige fill at rest, the primary colours on hover and pressed.
    &.fw-button-subtle {
        --bs-btn-bg: var(--button-subtle-bg);
        --bs-btn-color: var(--color-text-default);
        --bs-btn-hover-bg: var(--color-bg-action-primary);
        --bs-btn-hover-color: var(--color-text-action-primary);
    }

    &.fw-button-outline {
        @include transparent(var(--color-text-default));

        --bs-btn-border-color: currentcolor;
        --bs-btn-hover-border-color: currentcolor;
        --bs-btn-active-border-color: currentcolor;
        --bs-btn-disabled-border-color: currentcolor;
    }

    &.fw-button-text {
        @include transparent(var(--color-text-default));

        --bs-btn-padding-x: var(--space-1);
        --fw-button-icon-size: var(--size-icon-sm);

        .fw-button-label {
            text-decoration: underline;
            text-underline-offset: var(--space-0-5);
        }

        // With a label it sits in a line of copy; icon-only it keeps the square size of a button.
        &:not(.fw-button-icon-only) {
            min-height: 0;
        }
    }

    // Icon-only: square, after the variants so it wins over the text variant's padding.

    &.fw-button-icon-only {
        --bs-btn-padding-x: 0;

        min-width: var(--size-control-md);

        &.fw-button-sm {
            min-width: var(--size-control-sm);
        }
    }

    // Icon-only toggle: no pressed fill (hover keeps its fill); the icon turns to the fill weight while pressed.

    &.fw-button-icon-toggle {
        --bs-btn-active-bg: var(--bs-btn-bg);

        &.fw-button-pressed-danger[aria-pressed='true'] {
            --bs-btn-color: var(--color-icon-danger);
            --bs-btn-hover-color: var(--color-icon-danger);
            --bs-btn-active-color: var(--color-icon-danger);
        }
    }

    // Loading: only the spinner shows. The content stays in place, invisible, so the width and the name don't change.

    &.fw-button-loading {
        --bs-btn-hover-bg: var(--bs-btn-bg);
        --bs-btn-hover-color: var(--bs-btn-color);

        cursor: progress;

        > :not(.fw-button-spinner, .visually-hidden) {
            visibility: hidden;
        }
    }

    @media (forced-colors: active) {
        // Bootstrap's border is transparent; in high contrast a button keeps its outline.
        --bs-btn-border-color: ButtonText;
        --bs-btn-hover-border-color: ButtonText;
        --bs-btn-active-border-color: ButtonText;

        &[aria-pressed='true'] {
            color: HighlightText;
            background: Highlight;
        }
    }
}

// Indicator: an accent dot on the left icon's top-end corner, ringed in the button's fill so it stands off the icon.
.fw-button-icon {
    position: relative;
    display: inline-flex;
}

.fw-button-indicator {
    position: absolute;
    top: calc(var(--button-indicator-size) / -4);
    right: calc(var(--button-indicator-size) / -3);
    width: var(--button-indicator-size);
    height: var(--button-indicator-size);
    background: var(--color-bg-accent);
    border-radius: var(--radius-pill);
    box-shadow: 0 0 0 var(--border-width-2) var(--bs-btn-bg);

    .fw-button:hover &,
    .fw-button:active &,
    .fw-button.active & {
        box-shadow: 0 0 0 var(--border-width-2) var(--bs-btn-hover-bg);
    }

    [dir='rtl'] & {
        right: auto;
        left: calc(var(--button-indicator-size) / -3);
    }

    @media (forced-colors: active) {
        background: Highlight;
        forced-color-adjust: none;
    }
}

.fw-button-spinner {
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    width: var(--fw-button-icon-size);
    height: var(--fw-button-icon-size);
    margin: auto;
    border: var(--border-width-2) solid currentcolor;
    border-top-color: transparent;
    border-radius: var(--radius-circle);

    // Without motion the spinner stands still: aria-busy and the cursor still say the button is busy.
    @include motion {
        animation: fw-button-spin calc(var(--motion-duration-slow) * 1.5) linear infinite;
    }
}

@keyframes fw-button-spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
