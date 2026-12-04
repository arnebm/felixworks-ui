<template>
    <fieldset
        class="fw-checkbox-group"
        :class="[
            `fw-checkbox-group-${orientation}`,
            `fw-checkbox-group-${variant}`,
            {
                'fw-checkbox-group-disabled': disabled,
                'fw-checkbox-group-loading': loading,
                'fw-checkbox-group-skeleton': skeleton,
            },
        ]"
        :aria-label="legend ? undefined : ariaLabel"
        :aria-busy="loading || skeleton ? 'true' : undefined"
        :disabled="disabled"
    >
        <legend
            v-if="legend"
            class="fw-checkbox-group-legend"
        >
            <FwSkeleton
                v-if="skeleton"
                type="body-sm"
                :width="skeletonWidth(legend)"
            />
            <span v-else>{{ legend }}</span>
            <span
                v-if="required && !skeleton"
                class="fw-checkbox-group-required"
                aria-hidden="true"
            >*</span>
            <span
                v-if="optionalLabel && !skeleton"
                class="fw-checkbox-group-optional"
            >{{ optionalLabel }}</span>
            <span
                v-if="loading"
                class="fw-checkbox-group-spinner"
                aria-hidden="true"
            ></span>
        </legend>
        <span
            v-if="loading && loadingLabel"
            class="visually-hidden"
            role="status"
        >{{ loadingLabel }}</span>
        <div
            v-if="showSelectAll && !skeleton"
            class="fw-checkbox-group-select-all"
            @mouseenter="hoveringSelectAll = true"
            @mouseleave="hoveringSelectAll = false"
        >
            <FwCheckbox
                :model-value="allChosen"
                :indeterminate="someChosen && !allChosen"
                :label="selectAllLabel"
                :preview="hoveringSelectAll"
                variant="default"
                @change="toggleAll"
            />
        </div>
        <div class="fw-checkbox-group-options">
            <slot>
                <template v-if="skeleton && !options?.length">
                    <FwCheckbox
                        v-for="n in 3"
                        :key="n"
                        skeleton
                    />
                </template>
                <FwCheckbox
                    v-for="option in options"
                    :key="option.value"
                    :value="option.value"
                    :label="option.label"
                    :description="option.description"
                    :disabled="option.disabled"
                    :locked="option.locked"
                />
            </slot>
        </div>
        <div
            v-if="helperText && !skeleton"
            :id="helperId"
            class="fw-checkbox-group-helper"
        >
            {{ helperText }}
        </div>
        <div
            v-if="error && errorText && !skeleton"
            :id="errorId"
            class="fw-checkbox-group-error"
        >
            <FwIcon
                class="fw-checkbox-group-error-icon"
                name="warning"
                weight="bold"
                size="sm"
            />
            <span>{{ errorText }}</span>
        </div>
    </fieldset>
</template>

<script lang="ts" setup>
import { computed, onMounted, provide, reactive, ref, useId, watchEffect } from 'vue'
import FwCheckbox from '../FwCheckbox/FwCheckbox.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { fwCheckboxGroupKey } from './context'
import { isDev } from '../../utils/env'
import { skeletonWidth } from '../../utils/skeleton'

import type { FwCheckboxGroupContext, FwCheckboxGroupOptionState } from './context'
import type { FwCheckboxGroupProps } from './FwCheckboxGroup.types'
import type { FwCheckboxValue } from '../FwCheckbox/FwCheckbox.types'

const props = withDefaults(defineProps<FwCheckboxGroupProps>(), {
    ariaLabel: undefined,
    disabled: false,
    error: false,
    errorText: '',
    helperText: '',
    legend: '',
    loading: false,
    loadingLabel: '',
    name: undefined,
    optionalLabel: '',
    options: undefined,
    orientation: 'vertical',
    required: false,
    selectAllLabel: '',
    skeleton: false,
    variant: 'default',
})

/** The chosen values. Locked options are always in it: the group adds them when they are missing. */
const model = defineModel<FwCheckboxValue[]>({ default: () => [] })

defineSlots<{
    /** FwCheckbox children, each with a `value`, instead of `options`. */
    'default'?(): unknown
}>()

const base = `fw-checkbox-group-${useId()}`
const helperId = `${base}-helper`
const errorId = `${base}-error`
const describedBy = computed(() => [props.helperText && helperId, props.error && props.errorText && errorId]
    .filter(Boolean)
    .join(' ') || undefined)

// Every option registers itself, from `options` or from the slot, so "select all" knows them all.
const registered = reactive(new Map<symbol, () => FwCheckboxGroupOptionState>())
const states = computed(() => [...registered.values()].map(read => read()))
const changeable = computed(() => props.disabled ? [] : states.value.filter(state => !state.disabled && !state.locked).map(state => state.value))
const allChosen = computed(() => changeable.value.length > 0 && changeable.value.every(value => model.value.includes(value)))
const someChosen = computed(() => changeable.value.some(value => model.value.includes(value)))
const showSelectAll = computed(() => Boolean(props.selectAllLabel) && registered.size >= 2)

const hoveringSelectAll = ref(false)
const preview = computed(() => {
    if (!hoveringSelectAll.value || props.loading) return undefined
    return allChosen.value ? 'deselect' : 'select'
})

function toggle(value: FwCheckboxValue, checked: boolean) {
    const rest = model.value.filter(item => item !== value)
    model.value = checked ? [...rest, value] : rest
}

// Chooses every option the user can change, or clears them when all are chosen. Disabled options keep their state.
function toggleAll() {
    const rest = model.value.filter(value => !changeable.value.includes(value))
    model.value = allChosen.value ? rest : [...rest, ...changeable.value]
    // The preview has come true; it shows again when the pointer comes back.
    hoveringSelectAll.value = false
}

// Locked options are always chosen.
watchEffect(() => {
    const missing = states.value.filter(state => state.locked && !model.value.includes(state.value)).map(state => state.value)
    if (missing.length) model.value = [...model.value, ...missing]
})

const context: FwCheckboxGroupContext = {
    get describedBy() { return describedBy.value },
    get disabled() { return props.disabled },
    get invalid() { return props.error },
    get loading() { return props.loading },
    get skeleton() { return props.skeleton },
    get name() { return props.name ?? base },
    get preview() { return preview.value },
    get value() { return model.value },
    get variant() { return props.variant },
    register: (key, option) => registered.set(key, option),
    toggle,
    unregister: key => registered.delete(key),
}
provide(fwCheckboxGroupKey, context)

onMounted(() => {
    if (isDev() && !props.legend && !props.ariaLabel) {
        console.warn('[FwCheckboxGroup] A group without a legend needs an aria-label.')
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-checkbox-group {
    min-width: 0;
    margin: 0;
    padding: 0;
    color: var(--color-text-default);
    border: 0;
}

// Bootstrap floats a legend and sets it large; here it is the field label above the options.
.fw-checkbox-group-legend {
    display: flex;
    gap: var(--space-1);
    align-items: center;
    float: none;
    width: auto;
    margin: 0 0 var(--space-1);
    padding: 0;
    font: var(--type-body-sm);
    color: var(--color-text-default);
}

.fw-checkbox-group-required {
    color: var(--color-text-accent);
}

.fw-checkbox-group-optional {
    color: var(--color-text-muted);
}

.fw-checkbox-group-select-all {
    display: flex;
    border-bottom: var(--border-width-1) solid var(--color-border-default);
}

.fw-checkbox-group-options {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
}

.fw-checkbox-group-horizontal .fw-checkbox-group-options {
    flex-flow: row wrap;
    column-gap: var(--space-6);
}

// Cards: a gap between them; in a row they share the width.
.fw-checkbox-group-card .fw-checkbox-group-options {
    gap: var(--space-3);
    align-items: stretch;
    padding-block: var(--space-1);
}

.fw-checkbox-group-card.fw-checkbox-group-horizontal .fw-checkbox-group-options > * {
    flex: 1 1 12.5rem;
}

.fw-checkbox-group-loading .fw-checkbox-group-options,
.fw-checkbox-group-loading .fw-checkbox-group-select-all {
    pointer-events: none;
    opacity: var(--opacity-disabled);
}

.fw-checkbox-group-helper {
    margin-top: var(--space-1);
    font: var(--type-body-sm);
    color: var(--color-text-muted);
}

.fw-checkbox-group-error {
    display: flex;
    gap: var(--space-1);
    align-items: flex-start;
    margin-top: var(--space-1);
    font: var(--type-body-sm);
    color: var(--color-text-danger);
}

.fw-checkbox-group-error-icon {
    flex: none;
    margin-top: calc((var(--type-body-sm-line-height) - var(--size-icon-sm)) / 2);
    color: var(--color-icon-danger);
}

.fw-checkbox-group-spinner {
    box-sizing: border-box;
    width: var(--size-icon-sm);
    height: var(--size-icon-sm);
    border: var(--border-width-2) solid currentcolor;
    border-top-color: transparent;
    border-radius: var(--radius-circle);

    @include motion {
        animation: fw-checkbox-group-spin calc(var(--motion-duration-slow) * 1.5) linear infinite;
    }
}

@keyframes fw-checkbox-group-spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
