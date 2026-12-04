import type { PhosphorIconName } from '../FwIcon/phosphor-icons'

export interface FwStatsBarStat {
    /** Phosphor icon before the value, such as `clock` or `users`. */
    icon: PhosphorIconName
    /** What the value is (translated), such as "Totaal uren": the icon's accessible name and its tooltip. */
    label: string
    /** The value, formatted by the app, such as "128:30" or 7. */
    value: number | string
}

export interface FwStatsBarProps {
    /** Loading: a skeleton line per stat (3 without `stats`) and one for the title when it is set, instead of the content. */
    skeleton?: boolean
    /** The stats in order. Optional while `skeleton` is on. */
    stats?: FwStatsBarStat[]
    /** Text before the stats (translated), such as "Week totalen: € 76,50". */
    title?: string
}
