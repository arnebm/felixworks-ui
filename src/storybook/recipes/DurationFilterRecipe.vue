<template>
    <FwFilterDropdown
        v-model:open="open"
        label="Duur"
        active-label="Filter actief"
        :active="active"
    >
        <template #default="{ close }">
            <div class="duration-filter">
                <div class="duration-filter-inputs">
                    <div
                        role="group"
                        aria-label="Van"
                        class="duration-filter-group"
                    >
                        <FwInput
                            v-model="fields.fromH"
                            class="duration-filter-field"
                            type="number"
                            :min="0"
                            :max="24"
                            suffix="u"
                            aria-label="Van, uren"
                            surface="card"
                            @change="commit"
                        />
                        <FwInput
                            v-model="fields.fromM"
                            class="duration-filter-field"
                            type="number"
                            :min="0"
                            :max="59"
                            suffix="m"
                            aria-label="Van, minuten"
                            surface="card"
                            @change="commit"
                        />
                    </div>
                    <span aria-hidden="true">–</span>
                    <div
                        role="group"
                        aria-label="Tot"
                        class="duration-filter-group"
                    >
                        <FwInput
                            v-model="fields.toH"
                            class="duration-filter-field"
                            type="number"
                            :min="0"
                            :max="24"
                            suffix="u"
                            aria-label="Tot, uren"
                            surface="card"
                            @change="commit"
                        />
                        <FwInput
                            v-model="fields.toM"
                            class="duration-filter-field"
                            type="number"
                            :min="0"
                            :max="59"
                            suffix="m"
                            aria-label="Tot, minuten"
                            surface="card"
                            @change="commit"
                        />
                    </div>
                </div>
                <p
                    role="status"
                    class="duration-filter-summary"
                >
                    {{ summary }}
                </p>
                <div class="duration-filter-actions">
                    <FwButton
                        variant="text"
                        size="sm"
                        label="Wissen"
                        :disabled="!active"
                        @click="clear"
                    />
                    <FwButton
                        size="sm"
                        label="Klaar"
                        @click="close"
                    />
                </div>
            </div>
        </template>
    </FwFilterDropdown>
</template>

<script lang="ts" setup>
// Recipe, not a library component: a duration filter (the length of a shift or a break) from FwFilterDropdown and
// four FwInputs. Copy it into the app and take the texts from i18n. From and to are minutes, or null while empty.
import { computed, ref } from 'vue'
import FwButton from '../../components/FwButton/FwButton.vue'
import FwFilterDropdown from '../../components/FwFilterDropdown/FwFilterDropdown.vue'
import FwInput from '../../components/FwInput/FwInput.vue'

const props = defineProps<{ startOpen?: boolean }>()

/** Lower and upper limit in minutes, null while empty. */
const from = defineModel<number | null>('from', { default: 90 })
const to = defineModel<number | null>('to', { default: null })
const open = ref(props.startOpen)

const split = (total: number | null) => (total === null ? ['', ''] : [Math.floor(total / 60), total % 60])
const [fromH, fromM] = split(from.value)
const [toH, toM] = split(to.value)
const fields = ref<Record<'fromH' | 'fromM' | 'toH' | 'toM', number | string>>({ fromH, fromM, toH, toM })

const join = (h: number | string, m: number | string) => (h === '' && m === '' ? null : Number(h || 0) * 60 + Number(m || 0))

// FwInput applies min and max on change (blur or Enter); the filter follows then, not on every keystroke.
function commit() {
    from.value = join(fields.value.fromH, fields.value.fromM)
    to.value = join(fields.value.toH, fields.value.toM)
}

function clear() {
    fields.value = { fromH: '', fromM: '', toH: '', toM: '' }
    commit()
}

const active = computed(() => from.value !== null || to.value !== null)

const format = (total: number) => `${Math.floor(total / 60)} u ${total % 60} m`
const summary = computed(() => {
    if (from.value !== null && to.value !== null) return `Tussen ${format(from.value)} en ${format(to.value)}`
    if (from.value !== null) return `Vanaf ${format(from.value)}`
    if (to.value !== null) return `Tot ${format(to.value)}`
    return ''
})
</script>

<style lang="scss">
.duration-filter {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
}

.duration-filter-inputs,
.duration-filter-group,
.duration-filter-actions {
    display: flex;
    gap: var(--space-2);
    align-items: center;
}

.duration-filter-field {
    width: var(--space-20);
}

.duration-filter-summary {
    min-height: var(--type-body-sm-line-height);
    margin: 0;
    font: var(--type-body-sm);
    color: var(--color-text-muted);
}

.duration-filter-actions {
    justify-content: flex-end;
}
</style>
