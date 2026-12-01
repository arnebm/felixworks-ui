import type { PhosphorIconName } from './phosphor-icons'

export type FwIconWeight = 'regular' | 'bold' | 'fill'
export type FwIconSize = 'sm' | 'md' | number

export interface FwIconProps {
    /** Accessible name (translated). Leave empty for a decorative icon, which is hidden from screen readers. */
    label?: string
    /** Phosphor 2.1 icon name without prefix, e.g. `magnifying-glass`. */
    name: PhosphorIconName
    /** `sm` = 16px, `md` = 24px, or a size in pixels. */
    size?: FwIconSize
    /** Phosphor weight. Regular is the Figma default. */
    weight?: FwIconWeight
}
