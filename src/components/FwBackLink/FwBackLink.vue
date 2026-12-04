<template>
    <span
        v-if="skeleton"
        class="fw-back-link-skeleton"
        aria-busy="true"
    >
        <FwSkeleton
            shape="rect"
            :width="24"
            :height="24"
            radius="sm"
        />
        <FwSkeleton
            type="label-md"
            :width="skeletonWidth(label)"
        />
    </span>
    <FwButton
        v-else
        class="fw-back-link"
        variant="clear"
        :label="label"
        :to="to"
        :href="href"
        @click="emit('click', $event)"
    >
        <template #icon-left>
            <FwIcon
                name="arrow-left"
                weight="bold"
            />
        </template>
    </FwButton>
</template>

<script lang="ts" setup>
import FwButton from '../FwButton/FwButton.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'
import { skeletonWidth } from '../../utils/skeleton'

import type { FwBackLinkProps } from './FwBackLink.types'

withDefaults(defineProps<FwBackLinkProps>(), {
    href: undefined,
    skeleton: false,
    to: undefined,
})

const emit = defineEmits<{
    /** Activated. Use it when there is no `to` or `href`; with `to` the router navigates after it. */
    click: [event: MouseEvent]
}>()
</script>

<style lang="scss">
@use '../../tokens' as *;

// FwButton clear with tight padding: the negative start margin puts the arrow exactly on the content edge, and the
// hover tint reaches into the page gutter. `.btn.fw-button.fw-back-link` wins over the variant whatever the CSS order.
.btn.fw-button.fw-back-link {
    --bs-btn-padding-x: var(--space-1);
    --bs-btn-color: var(--back-link-color);
    --bs-btn-hover-color: var(--back-link-color);

    // The padding plus FwButton's 1px (transparent) border.
    margin-inline-start: calc((var(--space-1) + var(--bs-btn-border-width)) * -1);

    .fw-button-label {
        text-decoration: underline;
        text-underline-offset: var(--space-0-5);
    }

    @media (forced-colors: active) {
        color: LinkText;
    }
}

// Loading (`skeleton`): the arrow and the label as skeletons in the same box as the link: 40px high, the padding and border width of FwButton taken back at the start.
.fw-back-link-skeleton {
    display: inline-flex;
    gap: var(--space-2);
    align-items: center;
    min-height: var(--size-control-md);
    padding-inline: calc(var(--space-1) + var(--border-width-1));
    margin-inline-start: calc((var(--space-1) + var(--border-width-1)) * -1);
    vertical-align: middle;
}
</style>
