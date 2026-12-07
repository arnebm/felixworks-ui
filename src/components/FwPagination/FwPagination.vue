<template>
    <nav
        v-if="visible"
        class="fw-pagination"
        :class="{
            'fw-pagination-disabled': disabled,
            'fw-pagination-loading': loading,
            'fw-pagination-skeleton': skeleton,
        }"
        :aria-labelledby="label && !skeleton ? labelId : undefined"
        :aria-label="label ? (skeleton ? label : undefined) : ariaLabel"
        :aria-busy="loading || skeleton ? 'true' : undefined"
    >
        <template v-if="skeleton">
            <FwSkeleton
                v-if="label"
                class="fw-pagination-label"
                type="body-sm"
                :width="skeletonWidth(label)"
            />
            <div class="fw-pagination-row">
                <div class="fw-pagination-pages">
                    <FwSkeleton
                        v-for="n in skeletonCells"
                        :key="n"
                        class="fw-pagination-bone"
                        shape="rect"
                        radius="md"
                        width="var(--size-control-sm)"
                        height="var(--size-control-sm)"
                    />
                </div>
                <FwSkeleton
                    v-if="resultsLabel"
                    type="body-md"
                    width="14rem"
                />
            </div>
        </template>
        <template v-else>
            <span
                v-if="label"
                :id="labelId"
                class="fw-pagination-label"
            >{{ label }}</span>
            <div class="fw-pagination-row">
                <ul
                    v-if="showPages"
                    class="fw-pagination-pages"
                >
                    <li>
                        <component
                            :is="tag"
                            v-bind="cellAttrs(current - 1, current <= 1)"
                            class="fw-pagination-cell fw-pagination-step"
                            :aria-label="prevLabel"
                            @click="onClick($event, current - 1)"
                        >
                            <FwIcon
                                name="caret-left"
                                weight="bold"
                                size="sm"
                            />
                        </component>
                    </li>
                    <li
                        v-for="item in items"
                        :key="item.type === 'page' ? item.page : item.key"
                    >
                        <span
                            v-if="item.type === 'gap'"
                            class="fw-pagination-cell fw-pagination-gap"
                            aria-hidden="true"
                        >…</span>
                        <component
                            :is="tag"
                            v-else
                            v-bind="cellAttrs(item.page, false)"
                            class="fw-pagination-cell fw-pagination-page"
                            :class="{ 'fw-pagination-current': item.page === current }"
                            :aria-label="pageName(item.page)"
                            :aria-current="item.page === current ? 'page' : undefined"
                            @click="onClick($event, item.page)"
                        >
                            {{ item.page }}
                        </component>
                    </li>
                    <li>
                        <component
                            :is="tag"
                            v-bind="cellAttrs(current + 1, current >= pageCount)"
                            class="fw-pagination-cell fw-pagination-step"
                            :aria-label="nextLabel"
                            @click="onClick($event, current + 1)"
                        >
                            <FwIcon
                                name="caret-right"
                                weight="bold"
                                size="sm"
                            />
                        </component>
                    </li>
                </ul>
                <div
                    v-if="error"
                    class="fw-pagination-text fw-pagination-error"
                    role="alert"
                >
                    <FwIcon
                        class="fw-pagination-error-icon"
                        name="warning"
                        weight="bold"
                        size="sm"
                    />
                    <span><slot name="error">{{ errorLabel }}</slot></span>
                    <FwButton
                        v-if="retryLabel"
                        class="fw-pagination-retry"
                        variant="text"
                        size="sm"
                        :label="retryLabel"
                        @click="emit('retry')"
                    />
                </div>
                <div
                    v-else
                    class="fw-pagination-text"
                    role="status"
                >
                    <template v-if="loading">
                        <span
                            class="fw-pagination-spinner"
                            aria-hidden="true"
                        ></span>
                        <span>{{ loadingLabel }}</span>
                    </template>
                    <slot
                        v-else-if="isEmpty"
                        name="empty"
                    >
                        {{ emptyLabel }}
                    </slot>
                    <slot
                        v-else
                        name="results"
                        :text="resultsText"
                        :from="range.from"
                        :to="range.to"
                        :total="total"
                    >
                        {{ resultsText }}
                    </slot>
                </div>
            </div>
        </template>
    </nav>
</template>

<script lang="ts" setup>
import { computed, useId, watch } from 'vue'
import FwButton from '../FwButton/FwButton.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { isDev } from '../../utils/env'
import { useRouterLink } from '../../utils/router'
import { skeletonWidth } from '../../utils/skeleton'

import type { FwPaginationItem, FwPaginationProps } from './FwPagination.types'

const props = withDefaults(defineProps<FwPaginationProps>(), {
    ariaLabel: undefined,
    disabled: false,
    emptyLabel: '',
    error: false,
    errorLabel: '',
    hideSinglePage: false,
    label: '',
    loading: false,
    loadingLabel: '',
    pageLabel: '',
    pageSize: 25,
    pageTo: undefined,
    resultsLabel: '',
    retryLabel: '',
    siblings: 1,
    skeleton: false,
    total: 0,
})

const emit = defineEmits<{
    /** The user went to a page: its number. Not when the owner sets the page or it is moved back to the last page. */
    change: [page: number]
    /** The retry button next to the error. */
    retry: []
}>()

/** The page, from 1. */
const page = defineModel<number>({ default: 1 })

const slots = defineSlots<{
    /** Replaces the results text. */
    'results'?(props: { from: number, text: string, to: number, total: number }): unknown
    /** Replaces `emptyLabel`. */
    'empty'?(): unknown
    /** Replaces `errorLabel`. */
    'error'?(): unknown
}>()

const labelId = `fw-pagination-${useId()}-label`
const { hrefFor, navigate } = useRouterLink()

const pageCount = computed(() => Math.max(1, Math.ceil(props.total / Math.max(1, props.pageSize))))
const isEmpty = computed(() => props.total <= 0)
const current = computed(() => Math.min(Math.max(1, Math.round(page.value) || 1), pageCount.value))
const siblingCount = computed(() => Math.max(0, Math.floor(props.siblings)))
const cellCount = computed(() => siblingCount.value * 2 + 5)

// A total that shrinks (a filter, a delete on the last page) must not leave the page past the end.
// Not while there is no total yet: the page may come from the URL before the data does.
watch([pageCount, page, isEmpty], () => {
    if (!isEmpty.value && page.value !== current.value) page.value = current.value
}, { immediate: true })

/** 1 … 4 5 6 … 20: always `cellCount` cells, so the row keeps its width while you page. */
const items = computed<FwPaginationItem[]>(() => {
    const count = pageCount.value
    const sib = siblingCount.value
    const at = (n: number): FwPaginationItem => ({ type: 'page', page: n })
    const span = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => at(from + i))
    if (count <= cellCount.value) return span(1, count)
    const edge = sib * 2 + 3
    const left = Math.max(current.value - sib, 2)
    const right = Math.min(current.value + sib, count - 1)
    const gapLeft = left > 3
    const gapRight = right < count - 2
    if (!gapLeft) return [...span(1, edge), { type: 'gap', key: 'end' }, at(count)]
    if (!gapRight) return [at(1), { type: 'gap', key: 'start' }, ...span(count - edge + 1, count)]
    return [at(1), { type: 'gap', key: 'start' }, ...span(left, right), { type: 'gap', key: 'end' }, at(count)]
})

const range = computed(() => ({
    from: isEmpty.value ? 0 : (current.value - 1) * props.pageSize + 1,
    to: Math.min(current.value * props.pageSize, props.total),
}))

const resultsText = computed(() => (!props.resultsLabel || isEmpty.value
    ? ''
    : props.resultsLabel
        .replace('{from}', String(range.value.from))
        .replace('{to}', String(range.value.to))
        .replace('{total}', String(props.total))))

const showPages = computed(() => !isEmpty.value && !(props.hideSinglePage && pageCount.value === 1))
const visible = computed(() => props.skeleton || !isEmpty.value || Boolean(props.emptyLabel) || Boolean(slots.empty) || props.error)
const skeletonCells = computed(() => (isEmpty.value ? cellCount.value : items.value.length) + 2)

const tag = computed(() => (props.pageTo ? 'a' : 'button'))

function pageName(n: number) {
    return props.pageLabel ? props.pageLabel.replace('{page}', String(n)) : undefined
}

// The ends and loading use aria-disabled, so the button you just pressed keeps focus.
// `disabled` takes the whole row out of the Tab order.
function cellAttrs(n: number, atEnd: boolean) {
    const unavailable = atEnd || props.loading
    if (props.pageTo) {
        const href = props.disabled || atEnd ? undefined : hrefFor(props.pageTo(n))
        return {
            href: href,
            role: href ? undefined : 'link',
            tabindex: props.disabled ? -1 : href ? undefined : 0,
            'aria-disabled': props.disabled || unavailable ? 'true' : undefined,
        }
    }
    return {
        type: 'button',
        disabled: props.disabled || undefined,
        'aria-disabled': unavailable ? 'true' : undefined,
    }
}

function onClick(event: MouseEvent, n: number) {
    if (props.disabled || props.loading || n < 1 || n > pageCount.value || n === current.value) {
        event.preventDefault()
        return
    }
    page.value = n
    emit('change', n)
    if (props.pageTo) navigate(event, props.pageTo(n))
}

if (isDev() && !props.label && !props.ariaLabel) {
    console.warn('[FwPagination] A pagination without a label needs an aria-label.')
}
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-pagination {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    color: var(--color-text-default);

    &.fw-pagination-disabled {
        opacity: var(--opacity-disabled);
    }
}

.fw-pagination-label {
    font: var(--type-body-sm);
}

.fw-pagination-row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
    align-items: center;
    justify-content: space-between;
}

.fw-pagination-pages {
    display: flex;
    gap: var(--space-1);
    align-items: center;
    margin: 0;
    padding: 0;
    list-style: none;
}

// FwCalendar's day: 32px square, wider for three digits; the number is tabular so it does not jump.
.fw-pagination-cell {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    min-width: var(--size-control-sm);
    height: var(--size-control-sm);
    padding: 0 var(--space-1);
    font: var(--type-body-md);
    font-variant-numeric: tabular-nums;
    color: var(--color-text-default);
    text-decoration: none;
    background: transparent;
    border: 0;
    border-radius: var(--radius-md);
}

a.fw-pagination-cell,
button.fw-pagination-cell {
    cursor: pointer;

    @include focus-ring;

    &:hover:not([aria-disabled='true'], :disabled, .fw-pagination-current) {
        color: var(--color-text-default);
        background: var(--color-bg-default-hover);
    }

    &[aria-disabled='true'],
    &:disabled {
        cursor: default;
    }
}

.fw-pagination-step[aria-disabled='true']:not(.fw-pagination-loading *) {
    cursor: not-allowed;
    opacity: var(--opacity-disabled);
}

.fw-pagination-current {
    font-weight: var(--font-weight-medium);
    color: var(--color-text-default-selected);
    background: var(--color-bg-accent-selected);

    &:hover {
        color: var(--color-text-default-selected);
    }
}

.fw-pagination-gap {
    color: var(--color-text-muted);
    user-select: none;
}

.fw-pagination-text {
    display: inline-flex;
    gap: var(--space-2);
    align-items: center;
    font: var(--type-body-md);
    color: var(--color-text-muted);

    &:empty {
        display: none;
    }
}

.fw-pagination-error {
    color: var(--color-text-default);
}

.fw-pagination-error-icon {
    flex: none;
    color: var(--color-icon-danger);
}

.fw-pagination-spinner {
    box-sizing: border-box;
    flex: none;
    width: var(--size-icon-sm);
    height: var(--size-icon-sm);
    border: var(--border-width-2) solid currentcolor;
    border-top-color: transparent;
    border-radius: var(--radius-circle);

    @include motion {
        animation: fw-pagination-spin calc(var(--motion-duration-slow) * 1.5) linear infinite;
    }
}

@keyframes fw-pagination-spin {
    to {
        transform: rotate(360deg);
    }
}

@include motion {
    .fw-pagination-cell {
        transition: background-color var(--motion-duration-fast) var(--motion-easing-standard);
    }
}

@media (forced-colors: active) {
    .fw-pagination-current {
        forced-color-adjust: none;
        color: HighlightText;
        background: Highlight;

        &:hover {
            color: HighlightText;
        }
    }
}
</style>
