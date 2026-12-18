import { reactive, ref } from 'vue'
import { useArgs } from 'storybook/preview-api'
import FwInput from '../FwInput/FwInput.vue'
import FwPopover from '../FwPopover/FwPopover.vue'
import FwTimePicker from '../FwTimePicker/FwTimePicker.vue'
import FwRepeater from './FwRepeater.vue'
import SurfaceGrid from '../../storybook/SurfaceGrid.vue'

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import type { ConcreteComponent } from 'vue'
import type { FwRepeaterProps } from './FwRepeater.types'

interface Rule { id: number, max: string, rate: string, type: string }
interface BreakRule { after: string, id: number, pause: string }

let nextId = 100

const columns = [
    { key: 'type', label: 'Type', width: '2fr' },
    { key: 'rate', label: 'Tarief per' },
    { key: 'max', label: 'Maximum aantal' },
]

const rules: Rule[] = [
    { id: 1, type: 'Kilometers', rate: '0,23', max: '60' },
    { id: 2, type: 'Parkeerkosten', rate: '', max: '1' },
]

const ruleRow = `
    <template #row="{ row, index, disabled }">
        <span class="story-type">{{ row.type }}</span>
        <FwInput :surface="surface" :model-value="row.rate" prefix="€" :aria-label="'Tarief per, ' + row.type" :disabled="disabled" :error="!!args.rowErrors?.[index]" @update:model-value="v => patch(index, { rate: v })" />
        <FwInput :surface="surface" :model-value="row.max" :aria-label="'Maximum aantal, ' + row.type" :disabled="disabled" @update:model-value="v => patch(index, { max: v })" />
    </template>`

const style = '<component is="style">.story-type{font:var(--type-body-md)}</component>'

const meta = {
    title: 'Form fields/FwRepeater',
    // A generic component: Storybook's types can't infer its props, so they are given below.
    component: FwRepeater as unknown as ConcreteComponent<FwRepeaterProps<Rule>>,
    tags: ['autodocs'],
    globals: { surface: 'card' },
    args: {
        addLabel: 'Reiskosten type toevoegen',
        columns,
        createRow: () => ({ id: nextId++, type: 'Openbaar vervoer', rate: '', max: '' }),
        density: 'default',
        disabled: false,
        errorText: '',
        label: 'Reiskostenregels',
        max: undefined,
        min: 0,
        modelValue: rules,
        removeLabel: (i: number) => `Regel ${i + 1} verwijderen`,
        rowErrors: undefined,
        rowLabel: (i: number) => `Regel ${i + 1}`,
        skeleton: false,
        skeletonRows: 2,
    },
    render: args => {
        const [, updateArgs] = useArgs()
        return {
            components: { FwInput, FwRepeater },
            setup: () => ({
                args,
                surface: 'card',
                update: (rows: Rule[]) => updateArgs({ modelValue: rows }),
                patch: (index: number, change: Partial<Rule>) => updateArgs({
                    modelValue: (args.modelValue as Rule[]).map((row, i) => i === index ? { ...row, ...change } : row),
                }),
            }),
            template: `${style}<div style="max-width: 640px"><FwRepeater v-bind="args" @update:model-value="update">${ruleRow}</FwRepeater></div>`,
        }
    },
} satisfies Meta<FwRepeaterProps<Rule>>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const RowError: Story = {
    args: { rowErrors: [undefined, 'Vul een tarief in'] },
}

export const MinAndMax: Story = {
    args: { min: 1, max: 3, modelValue: [rules[0]] },
}

export const Disabled: Story = {
    args: { disabled: true },
}

export const Empty: Story = {
    args: { modelValue: [] },
}

// The default break ladder: at least one rule, a fixed last row and an error for the whole list.
export const BreakLadder: Story = {
    render: () => ({
        components: { FwInput, FwRepeater },
        setup: () => ({
            ladder: ref<BreakRule[]>([{ id: 1, after: '4,5', pause: '15' }, { id: 2, after: '6', pause: '30' }]),
            createRow: () => ({ id: nextId++, after: '', pause: '' }),
        }),
        template: `${style}
            <div style="max-width: 520px">
                <FwRepeater
                    v-model="ladder"
                    label="Standaard pauzes"
                    :columns="[{ key: 'after', label: 'Dienst langer dan' }, { key: 'pause', label: 'Pauze' }]"
                    :create-row="createRow"
                    add-label="Pauzeregel toevoegen"
                    :row-label="i => 'Pauzeregel ' + (i + 1)"
                    :remove-label="i => 'Pauzeregel ' + (i + 1) + ' verwijderen'"
                    :min="1"
                    error-text="Pauzes overlappen elkaar"
                    fixed-label="Diensten langer dan 9 uur"
                >
                    <template #row="{ row }">
                        <FwInput v-model="row.after" surface="card" suffix="uur" aria-label="Dienst langer dan" />
                        <FwInput v-model="row.pause" surface="card" suffix="min" aria-label="Pauze" />
                    </template>
                    <template #fixed>
                        <span class="story-type">Diensten langer dan 9 uur</span>
                        <FwInput model-value="60" surface="card" suffix="min" aria-label="Pauze, diensten langer dan 9 uur" />
                    </template>
                </FwRepeater>
            </div>`,
    }),
}

// Compact: break times (van–tot) in a 380px popover form. One row has no remove column; a second row adds it to
// every row. The last popover shows a row error and a list error.
export const CompactInAPopover: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwPopover, FwRepeater, FwTimePicker },
        setup: () => ({
            lists: reactive({
                one: [{ id: 1, start: '12:00', end: '12:30' }],
                two: [{ id: 1, start: '12:00', end: '12:30' }, { id: 2, start: '18:00', end: '' }],
                errors: [{ id: 1, start: '12:00', end: '12:30' }, { id: 2, start: '12:15', end: '12:45' }],
            }),
            columns: [{ key: 'start', label: 'Van' }, { key: 'end', label: 'Tot' }],
            createRow: () => ({ id: nextId++, start: '', end: '' }),
        }),
        template: `
            <div style="display: flex; flex-wrap: wrap; gap: var(--space-6); align-items: flex-start">
                <FwPopover v-for="name in ['one', 'two', 'errors']" :key="name" inline title="Pauzes" description="Anne de Vries, vrijdag 30 oktober" :items="[]" style="width: 380px">
                    <FwRepeater
                        v-model="lists[name]"
                        density="compact"
                        label="Pauzes"
                        :columns="columns"
                        :create-row="createRow"
                        add-label="Pauze toevoegen"
                        :row-label="i => 'Pauze ' + (i + 1)"
                        :remove-label="i => 'Pauze ' + (i + 1) + ' verwijderen'"
                        :min="1"
                        :max="4"
                        :row-errors="name === 'errors' ? [undefined, 'Valt binnen pauze 1'] : undefined"
                        :error-text="name === 'errors' ? 'Pauzes overlappen elkaar' : ''"
                    >
                        <template #row="{ row, index }">
                            <FwTimePicker v-model="row.start" surface="card" :aria-label="'Van, pauze ' + (index + 1)" hours-label="Uren" minutes-label="Minuten" open-label="Kies een tijd" :error="name === 'errors' && index === 1" />
                            <FwTimePicker v-model="row.end" surface="card" :aria-label="'Tot, pauze ' + (index + 1)" hours-label="Uren" minutes-label="Minuten" open-label="Kies een tijd" />
                        </template>
                    </FwRepeater>
                </FwPopover>
            </div>
        `,
    }),
}

export const Skeleton: Story = {
    args: { skeleton: true },
}

// Every theme in src/tokens side by side, each on the page (wall) and on a card. The slot gets `surface` and `theme`.
export const Themes: Story = {
    parameters: { surface: false },
    render: () => ({
        components: { FwInput, FwRepeater, SurfaceGrid },
        setup: () => ({
            args: { rowErrors: [undefined, 'Vul een tarief in'] },
            columns,
            rules,
            createRow: () => ({ id: nextId++, type: 'Openbaar vervoer', rate: '', max: '' }),
            patch: () => undefined,
        }),
        template: `
            ${style}
            <SurfaceGrid>
                <template #default="{ surface }">
                <div style="display: flex; flex-direction: column; gap: var(--space-6)">
                    <FwRepeater :model-value="rules" label="Reiskostenregels" :columns="columns" :create-row="createRow" add-label="Reiskosten type toevoegen" :remove-label="i => 'Regel ' + (i + 1) + ' verwijderen'" :row-errors="args.rowErrors" error-text="Twee regels hebben hetzelfde type">${ruleRow}</FwRepeater>
                    <FwRepeater :model-value="rules" label="Reiskostenregels" :columns="columns" :create-row="createRow" add-label="Reiskosten type toevoegen" :remove-label="i => 'Regel ' + (i + 1) + ' verwijderen'" disabled>${ruleRow}</FwRepeater>
                    <FwRepeater :model-value="[]" label="Reiskostenregels" :columns="columns" :create-row="createRow" add-label="Reiskosten type toevoegen" :remove-label="i => ''" skeleton />
                    <FwRepeater :model-value="rules.slice(0, 1)" density="compact" :min="1" label="Reiskostenregels" :columns="columns" :create-row="createRow" add-label="Reiskosten type toevoegen" :remove-label="i => 'Regel ' + (i + 1) + ' verwijderen'">${ruleRow}</FwRepeater>
                    <FwRepeater :model-value="rules" density="compact" :min="1" label="Reiskostenregels" :columns="columns" :create-row="createRow" add-label="Reiskosten type toevoegen" :remove-label="i => 'Regel ' + (i + 1) + ' verwijderen'" :row-errors="args.rowErrors">${ruleRow}</FwRepeater>
                    <FwRepeater :model-value="[]" density="compact" label="Reiskostenregels" :columns="columns" :create-row="createRow" add-label="Reiskosten type toevoegen" :remove-label="i => ''" skeleton />
                </div>
                </template>
            </SurfaceGrid>
        `,
    }),
}
