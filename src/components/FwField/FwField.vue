<template>
    <div
        class="fw-field"
        :aria-busy="skeleton ? 'true' : undefined"
    >
        <!-- Loading: the label, the control and the helper line in their real sizes; nothing to read or focus. -->
        <template v-if="skeleton">
            <span
                v-if="label"
                class="fw-field-label"
            >
                <FwSkeleton
                    type="body-sm"
                    :width="skeletonWidth(label)"
                />
            </span>
            <slot name="skeleton" />
            <span
                v-if="helperText"
                class="fw-field-helper"
            >
                <FwSkeleton
                    type="body-sm"
                    width="60%"
                />
            </span>
        </template>
        <template v-else>
            <label
                v-if="label"
                :id="labelId"
                class="fw-field-label"
                :for="labelFor ? controlId : undefined"
                @click="emit('labelClick')"
            >
                {{ label }}<span
                    v-if="required"
                    class="fw-field-required"
                    aria-hidden="true"
                >*</span><span
                    v-if="optionalLabel"
                    class="fw-field-optional"
                >{{ optionalLabel }}</span>
            </label>
            <slot :described-by="describedBy" />
            <div
                v-if="helperText"
                :id="helperId"
                class="fw-field-helper"
            >
                {{ helperText }}
            </div>
            <div
                v-if="hasError"
                :id="errorId"
                class="fw-field-error"
            >
                <FwIcon
                    class="fw-field-error-icon"
                    name="warning"
                    weight="bold"
                    size="sm"
                />
                <span>{{ errorText }}</span>
            </div>
        </template>
    </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { skeletonWidth } from '../../utils/skeleton'

import type { FwFieldProps } from './FwField.types'

/**
 * The shell every form field shares: the label above the control, the helper and error text under it, and the
 * skeleton. Internal: FwSelect (and later FwInput, FwMultiSelect) put their control in the default slot, which gets
 * `describedBy` for the control's `aria-describedby`.
 */
const props = withDefaults(defineProps<FwFieldProps>(), {
    error: false,
    errorText: '',
    helperText: '',
    label: '',
    labelFor: true,
    optionalLabel: '',
    required: false,
    skeleton: false,
})

const emit = defineEmits<{
    /** The label was clicked. With `labelFor` off, the field focuses its control itself. */
    labelClick: []
}>()

defineSlots<{
    /** The control. */
    'default'?(props: { describedBy: string | undefined }): unknown
    /** The control's skeleton, in its real size. */
    'skeleton'?(): unknown
}>()

const labelId = computed(() => `${props.controlId}-label`)
const helperId = computed(() => `${props.controlId}-helper`)
const errorId = computed(() => `${props.controlId}-error`)
const hasError = computed(() => props.error && Boolean(props.errorText))
const describedBy = computed(() => [props.helperText && helperId.value, hasError.value && errorId.value]
    .filter(Boolean)
    .join(' ') || undefined)
</script>

<style lang="scss">
@use '../../tokens' as *;
@use './field-control';

.fw-field {
    display: flex;
    flex-direction: column;
    min-width: 0;
    color: var(--color-text-default);
}

.fw-field-label {
    display: block;
    margin: 0 0 var(--space-1);
    font: var(--type-body-sm);
    color: var(--color-text-default);
}

.fw-field-required {
    margin-inline-start: var(--space-0-5);
    color: var(--color-text-accent);
}

.fw-field-optional {
    margin-inline-start: var(--space-1);
    color: var(--color-text-muted);
}

.fw-field-helper {
    margin-top: var(--space-1);
    font: var(--type-body-sm);
    color: var(--color-text-muted);
}

.fw-field-error {
    display: flex;
    gap: var(--space-1);
    align-items: flex-start;
    margin-top: var(--space-1);
    font: var(--type-body-sm);
    color: var(--color-text-danger);
}

.fw-field-error-icon {
    flex: none;
    margin-top: calc((var(--type-body-sm-line-height) - var(--size-icon-sm)) / 2);
    color: var(--color-icon-danger);
}
</style>
