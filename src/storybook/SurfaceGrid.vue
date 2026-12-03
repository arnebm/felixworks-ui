<template>
    <div class="sb-surface-grid">
        <div
            v-for="theme in themeIds"
            :key="theme ?? 'default'"
            :data-theme="theme"
            class="sb-surface-page"
        >
            <p class="sb-surface-label">
                {{ title(theme) }} · page
            </p>
            <div class="sb-surface-content">
                <slot
                    surface="page"
                    :theme="theme"
                />
            </div>
            <div class="sb-surface-card">
                <p class="sb-surface-label">
                    {{ title(theme) }} · card
                </p>
                <div class="sb-surface-content">
                    <slot
                        surface="card"
                        :theme="theme"
                    />
                </div>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
/**
 * Storybook only. Renders the slot on every surface a component can sit on: the page (wall) and a card on it,
 * for every theme in src/tokens. The slot gets `surface` ('page' or 'card') and `theme`.
 */
import { themes } from '../tokens'

defineSlots<{ default(props: { surface: 'card' | 'page', theme?: string }): unknown }>()

const ids = Object.keys(themes)
// One column without a data-theme while the design system has no themes.
const themeIds: (string | undefined)[] = ids.length ? ids : [undefined]

const title = (theme?: string) => (theme ? theme[0].toUpperCase() + theme.slice(1) : 'Default')
</script>
