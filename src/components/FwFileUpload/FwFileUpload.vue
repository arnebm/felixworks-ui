<template>
    <FwField
        class="fw-file-upload"
        :class="{
            'fw-field-control-lg': size === 'lg',
            'fw-field-control-card': surface === 'card',
            'fw-field-control-invalid': error,
        }"
        :control-id="controlId"
        :label="label"
        :label-for="false"
        :required="required"
        :optional-label="optionalLabel"
        :helper-text="helperText"
        :error="error"
        :error-text="errorText"
        :skeleton="skeleton"
        @label-click="focus"
    >
        <template #skeleton>
            <FwSkeleton
                class="fw-field-control-skeleton"
                shape="rect"
                :height="size === 'lg' ? 'var(--size-control-lg)' : 'var(--size-control-md)'"
            />
        </template>
        <template #default="{ describedBy }">
            <div
                class="fw-file-upload-field fw-field-control"
                :class="{ 'fw-field-control-disabled': disabled }"
            >
                <button
                    :id="controlId"
                    ref="trigger"
                    class="fw-file-upload-trigger fw-field-control-input"
                    type="button"
                    aria-haspopup="dialog"
                    :aria-labelledby="label ? `${labelId} ${controlId}` : undefined"
                    :aria-label="label ? undefined : [ariaLabel, shown && `${shown.name}, ${formatSize(shown.size)}`].filter(Boolean).join(', ')"
                    :aria-describedby="describedBy"
                    :aria-required="required ? 'true' : undefined"
                    :aria-invalid="error ? 'true' : undefined"
                    :disabled="disabled"
                    @click="openPicker"
                >
                    <FwIcon
                        class="fw-file-upload-icon"
                        :name="shown ? 'file' : 'upload-simple'"
                        size="sm"
                    />
                    <span
                        v-if="shown"
                        class="fw-file-upload-name"
                    >{{ shown.name }}</span>
                    <span
                        v-if="shown"
                        class="fw-file-upload-size"
                    >{{ formatSize(shown.size) }}</span>
                    <span
                        v-else
                        class="fw-file-upload-placeholder"
                    >{{ placeholder }}</span>
                </button>
                <button
                    v-if="shown && !disabled"
                    class="fw-file-upload-remove fw-field-control-button"
                    type="button"
                    :aria-label="removeName(shown)"
                    @click="remove(0)"
                >
                    <FwIcon
                        name="x"
                        size="sm"
                    />
                </button>
            </div>
            <input
                ref="input"
                class="fw-file-upload-input"
                type="file"
                tabindex="-1"
                aria-hidden="true"
                :accept="accept"
                :multiple="multiple"
                :disabled="disabled"
                @change="onChange"
            >
            <span
                class="fw-file-upload-status"
                role="status"
            >{{ announced }}</span>
            <ul
                v-if="multiple && model.length"
                ref="list"
                class="fw-file-upload-list"
                :aria-labelledby="label ? labelId : undefined"
                :aria-label="label ? undefined : ariaLabel"
            >
                <li
                    v-for="(file, index) in model"
                    :key="fileKey(file)"
                    class="fw-file-upload-item"
                >
                    <FwIcon
                        class="fw-file-upload-icon"
                        name="file"
                        size="sm"
                    />
                    <span class="fw-file-upload-name">{{ file.name }}</span>
                    <span class="fw-file-upload-size">{{ formatSize(file.size) }}</span>
                    <button
                        v-if="!disabled"
                        class="fw-file-upload-remove fw-field-control-button"
                        type="button"
                        :aria-label="removeName(file)"
                        @click="remove(index)"
                    >
                        <FwIcon
                            name="x"
                            size="sm"
                        />
                    </button>
                </li>
            </ul>
        </template>
    </FwField>
</template>

<script lang="ts" setup>
import { computed, nextTick, ref, useId, useTemplateRef } from 'vue'
import FwField from '../FwField/FwField.vue'
import FwIcon from '../FwIcon/FwIcon.vue'
import FwSkeleton from '../FwSkeleton/FwSkeleton.vue'

import type { FwFileUploadProps, FwFileUploadReject } from './FwFileUpload.types'

const props = withDefaults(defineProps<FwFileUploadProps>(), {
    disabled: false,
    error: false,
    errorText: '',
    helperText: '',
    label: '',
    multiple: false,
    optionalLabel: '',
    required: false,
    size: 'md',
    skeleton: false,
    surface: 'page',
})

/** The chosen files; at most one without `multiple`. */
const model = defineModel<File[]>({ default: () => [] })

const emit = defineEmits<{
    /** Files that were not added. Show your own message (translated) with `error` and `errorText`. */
    reject: [items: FwFileUploadReject[]]
}>()

const generatedId = `fw-file-upload-${useId()}`
const controlId = computed(() => props.id ?? generatedId)
const labelId = computed(() => `${controlId.value}-label`)

const trigger = useTemplateRef<HTMLButtonElement>('trigger')
const input = useTemplateRef<HTMLInputElement>('input')
const list = useTemplateRef<HTMLUListElement>('list')

/** Names of the files just added, for the status region; empty after a removal. */
const announced = ref('')

/** The file shown in the field: the one file without `multiple`. */
const shown = computed(() => (props.multiple ? undefined : model.value[0]))

const fileKey = (file: File) => `${file.name}|${file.size}|${file.lastModified}`
const removeName = (file: File) => props.removeLabel.replace('{name}', file.name)

/** "1,2 MB" in the locale's number format. */
function formatSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`
    const units = ['kB', 'MB', 'GB']
    let value = bytes / 1024
    let unit = 0
    while (value >= 1024 && unit < units.length - 1) {
        value /= 1024
        unit += 1
    }
    const number = new Intl.NumberFormat(props.locale, { maximumFractionDigits: value < 10 ? 1 : 0 }).format(value)
    return `${number} ${units[unit]}`
}

function accepts(file: File) {
    const tokens = (props.accept ?? '').split(',').map(token => token.trim().toLowerCase()).filter(Boolean)
    if (!tokens.length) return true
    const name = file.name.toLowerCase()
    const type = file.type.toLowerCase()
    return tokens.some((token) => {
        if (token.startsWith('.')) return name.endsWith(token)
        if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1))
        return type === token
    })
}

function add(picked: File[]) {
    const rejected: FwFileUploadReject[] = []
    const ok: File[] = []
    for (const file of picked) {
        if (!accepts(file)) rejected.push({ file, reason: 'type' })
        else if (props.maxSize !== undefined && file.size > props.maxSize) rejected.push({ file, reason: 'size' })
        else ok.push(file)
    }
    if (rejected.length) emit('reject', rejected)
    // When every file is rejected the current choice stays.
    if (!ok.length) return
    if (!props.multiple) {
        model.value = [ok[0]]
        announced.value = ok[0].name
        return
    }
    const seen = new Set(model.value.map(fileKey))
    const added = ok.filter(file => !seen.has(fileKey(file)))
    if (!added.length) return
    model.value = [...model.value, ...added]
    announced.value = added.map(file => file.name).join(', ')
}

function onChange(event: Event) {
    const element = event.target as HTMLInputElement
    const picked = Array.from(element.files ?? [])
    // Reset, so choosing the same file again (after removing it) still fires `change`.
    element.value = ''
    add(picked)
}

async function remove(index: number) {
    model.value = model.value.filter((_, i) => i !== index)
    announced.value = ''
    await nextTick()
    // Focus is never lost: the next remove button, else the one before, else the field.
    const buttons = list.value?.querySelectorAll<HTMLButtonElement>('.fw-file-upload-remove')
    const next = buttons?.length ? buttons[Math.min(index, buttons.length - 1)] : undefined
    ;(next ?? trigger.value)?.focus()
}

/** Opens the file dialog. */
function openPicker() {
    if (!props.disabled) input.value?.click()
}

/** Focuses the field. */
function focus() {
    trigger.value?.focus()
}

defineExpose({ focus, openPicker })
</script>

<style lang="scss">
@use '../../tokens' as *;

.fw-file-upload-trigger {
    gap: var(--space-2);
    padding-inline-end: var(--space-1);
}

.fw-file-upload-icon {
    flex: none;
    color: var(--color-icon-default);
}

.fw-file-upload-name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.fw-file-upload-placeholder {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    color: var(--color-text-muted);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.fw-file-upload-size {
    flex: none;
    color: var(--color-text-muted);
}

// The native input and the status region are there for the browser and screen readers only.
.fw-file-upload-input,
.fw-file-upload-status {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
}

.fw-file-upload-list {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    margin: var(--space-1) 0 0;
    padding: 0;
    list-style: none;
}

.fw-file-upload-item {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    min-height: var(--size-control-sm);
    padding-inline: var(--space-3);
    font: var(--type-body-md);
}

.fw-file-upload {
    position: relative;
}
</style>
