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
                [`fw-button-tone-${tone}`]: isToneable && tone,
                [`fw-button-hover-tone-${hoverTone}`]: isToneable && hoverTone && !tone,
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
            <FwIcon
                v-if="iconLeft"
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
    hoverTone: undefined,
    iconLeft: undefined,
    iconRight: undefined,
    label: '',
    loading: false,
    loadingLabel: '',
    pressed: undefined,
    pressedTone: undefined,
    rel: undefined,
    size: 'md',
    target: undefined,
    to: undefined,
    tone: undefined,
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
// Tones colour a lone icon. A label keeps its text colour, and a filled variant has its own.
const isToneable = computed(() => !hasLabel.value && (props.variant === 'text' || props.variant === 'clear'))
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
    if (isDev() && (props.tone || props.hoverTone) && !isToneable.value) {
        console.warn('[FwButton] `tone` and `hoverTone` only work on an icon-only button with variant `text` or `clear`.')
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

    &.fw-button-outline {
        @include transparent(var(--color-text-default));

        --bs-btn-border-color: currentcolor;
        --bs-btn-hover-border-color: currentcolor;
        --bs-btn-active-border-color: currentcolor;
        --bs-btn-disabled-border-color: currentcolor;
    }

    // On a dark surface only (color-bg-inverse, the navbar): white text, no fill; on hover cyan text and a 1px cyan
    // frame, no fill. The border is always there, transparent at rest, so nothing shifts. The app's btn-outline-light.
    &.fw-button-outline-inverse {
        --bs-btn-bg: transparent;
        --bs-btn-color: var(--color-text-default-on-inverse);
        --bs-btn-hover-bg: transparent;
        --bs-btn-hover-color: var(--color-text-default-hover-on-inverse);
        --bs-btn-hover-border-color: var(--color-text-default-hover-on-inverse);
        --bs-btn-active-bg: transparent;
        --bs-btn-active-color: var(--color-text-default-hover-on-inverse);
        --bs-btn-active-border-color: var(--color-text-default-hover-on-inverse);
        --bs-btn-disabled-bg: transparent;
        --bs-btn-disabled-color: var(--color-text-default-on-inverse);

        @include focus-ring($color: var(--color-border-default-focus-on-inverse));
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

    // Tones: a coloured icon in a button without a fill. On the tinted hover fill the icon takes the darker text colour,
    // which keeps it above 3:1. `hover-tone` only colours the hover and the press.

    @each $tone in danger, success {
        &.fw-button-tone-#{$tone} {
            --bs-btn-color: var(--color-icon-#{$tone});
        }

        &.fw-button-tone-#{$tone},
        &.fw-button-hover-tone-#{$tone} {
            --bs-btn-hover-bg: var(--color-bg-#{$tone}-subtle);
            --bs-btn-hover-color: var(--color-text-#{$tone});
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

    // Loading: only the spinner shows, the whole button at the strength of a disabled one. The content stays in place,
    // invisible, so the width and the name don't change.

    &.fw-button-loading {
        --bs-btn-hover-bg: var(--bs-btn-bg);
        --bs-btn-hover-color: var(--bs-btn-color);

        cursor: progress;
        opacity: var(--opacity-disabled);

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
