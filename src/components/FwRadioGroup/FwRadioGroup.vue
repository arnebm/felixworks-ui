<template>
    <fieldset
        class="fw-radio-group"
        :class="[
            `fw-radio-group-${orientation}`,
            `fw-radio-group-${variant}`,
            {
                'fw-radio-group-disabled': disabled,
                'fw-radio-group-loading': loading,
                'fw-radio-group-skeleton': skeleton,
            },
        ]"
        role="radiogroup"
        :aria-labelledby="legend && !skeleton ? legendId : undefined"
        :aria-label="legend ? (skeleton ? legend : undefined) : ariaLabel"
        :aria-required="required && !skeleton ? 'true' : undefined"
        :aria-invalid="error && !skeleton ? 'true' : undefined"
        :aria-busy="loading || skeleton ? 'true' : undefined"
        :disabled="disabled"
    >
        <legend
            v-if="legend"
            :id="legendId"
            class="fw-radio-group-legend"
        >
            <FwSkeleton
                v-if="skeleton"
                type="body-sm"
                :width="skeletonWidth(legend)"
            />
            <span v-else>{{ legend }}</span>
            <span
                v-if="required && !skeleton"
                class="fw-radio-group-required"
                aria-hidden="true"
            >*</span>
            <span
                v-if="optionalLabel && !skeleton"
                class="fw-radio-group-optional"
            >{{ optionalLabel }}</span>
            <span
                v-if="loading && !skeleton"
                class="fw-radio-group-spinner"
                aria-hidden="true"
            ></span>
        </legend>
        <span
            v-if="loading && loadingLabel && !skeleton"
            class="visually-hidden"
            role="status"
        >{{ loadingLabel }}</span>
        <div class="fw-radio-group-options">
            <slot>
                <template v-if="skeleton && !options?.length">
                    <FwRadio
                        v-for="n in 3"
                        :key="n"
                        :value="n"
                    />
                </template>
                <FwRadio
                    v-for="option in options"
                    :key="option.value"
                    :value="option.value"
                    :label="option.label"
                    :description="option.description"
                    :disabled="option.disabled"
                />
            </slot>
        </div>
        <div
            v-if="helperText && !skeleton"
            :id="helperId"
            class="fw-radio-group-helper"
        >
            {{ helperText }}
        </div>
        <div
            v-if="error && errorText && !skeleton"
            :id="errorId"
            class="fw-radio-group-error"
        >
            <FwIcon
                class="fw-radio-group-error-icon"
                name="warning"
                weight="bold"
                size="sm"
            />
            <span>{{ errorText }}</span>
        </div>
    </fieldset>
</template>

<script lang="ts" setup>
import { computed, onMounted, provide, useId } from 'vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwRadio from '../FwRadio/FwRadio.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { fwRadioGroupKey } from './context'
import { isDev } from '../../utils/env'
import { skeletonWidth } from '../../utils/skeleton'

import type { FwRadioGroupContext } from './context'
import type { FwRadioGroupProps } from './FwRadioGroup.types'
import type { FwRadioValue } from '../FwRadio/FwRadio.types'

const props = withDefaults(defineProps<FwRadioGroupProps>(), {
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
    skeleton: false,
    variant: 'default',
})

const emit = defineEmits<{
    /** The user chose an option: its value. Not when the owner sets the value. */
    change: [value: FwRadioValue]
}>()

/** The chosen option's value; `null` until the user has answered. */
const model = defineModel<FwRadioValue | null>({ default: null })

defineSlots<{
    /** FwRadio children, each with a `value`, instead of `options`. */
    'default'?(): unknown
}>()

const base = `fw-radio-group-${useId()}`
const legendId = `${base}-legend`
const helperId = `${base}-helper`
const errorId = `${base}-error`
const describedBy = computed(() => [props.helperText && helperId, props.error && props.errorText && errorId]
    .filter(Boolean)
    .join(' ') || undefined)

// Each radio registers how to put its input back in step with the value: a click or an arrow key while loading
// moves the native checked state, which the value then has to win back.
const syncs = new Map<symbol, () => void>()

function choose(value: FwRadioValue) {
    if (props.loading) {
        syncs.forEach(sync => sync())
        return
    }
    if (value === model.value) return
    model.value = value
    emit('change', value)
}

const context: FwRadioGroupContext = {
    choose,
    get describedBy() { return describedBy.value },
    get disabled() { return props.disabled },
    get invalid() { return props.error },
    get loading() { return props.loading },
    get name() { return props.name ?? base },
    register: (key, sync) => syncs.set(key, sync),
    get required() { return props.required },
    get skeleton() { return props.skeleton },
    unregister: key => syncs.delete(key),
    get value() { return model.value },
    get variant() { return props.variant },
}
provide(fwRadioGroupKey, context)

onMounted(() => {
    if (isDev() && !props.legend && !props.ariaLabel) {
        console.warn('[FwRadioGroup] A group without a legend needs an aria-label.')
    }
})
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-radio-group {
    min-width: 0;
    margin: 0;
    padding: 0;
    color: var(--color-text-default);
    border: 0;
}

// Bootstrap floats a legend and sets it large; here it is the field label above the options.
.fw-radio-group-legend {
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

.fw-radio-group-required {
    color: var(--color-text-accent);
}

.fw-radio-group-optional {
    color: var(--color-text-muted);
}

.fw-radio-group-options {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
}

.fw-radio-group-horizontal .fw-radio-group-options {
    flex-flow: row wrap;
    column-gap: var(--space-6);
}

// Cards: a gap between them; in a row they share the width.
.fw-radio-group-card .fw-radio-group-options {
    gap: var(--space-3);
    align-items: stretch;
    padding-block: var(--space-1);
}

.fw-radio-group-card.fw-radio-group-horizontal .fw-radio-group-options > * {
    flex: 1 1 12.5rem;
}

.fw-radio-group-loading .fw-radio-group-options {
    pointer-events: none;
    opacity: var(--opacity-disabled);
}

.fw-radio-group-helper {
    margin-top: var(--space-1);
    font: var(--type-body-sm);
    color: var(--color-text-muted);
}

.fw-radio-group-error {
    display: flex;
    gap: var(--space-1);
    align-items: flex-start;
    margin-top: var(--space-1);
    font: var(--type-body-sm);
    color: var(--color-text-danger);
}

.fw-radio-group-error-icon {
    flex: none;
    margin-top: calc((var(--type-body-sm-line-height) - var(--size-icon-sm)) / 2);
    color: var(--color-icon-danger);
}

.fw-radio-group-spinner {
    box-sizing: border-box;
    width: var(--size-icon-sm);
    height: var(--size-icon-sm);
    border: var(--border-width-2) solid currentcolor;
    border-top-color: transparent;
    border-radius: var(--radius-circle);

    @include motion {
        animation: fw-radio-group-spin calc(var(--motion-duration-slow) * 1.5) linear infinite;
    }
}

@keyframes fw-radio-group-spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
