/** sm 32px, md 48px, lg 64px, xl 96px. */
export type FwAvatarSize = 'lg' | 'md' | 'sm' | 'xl'

export interface FwAvatarProps {
    /** Overrides the initials from `name` (at most two characters). */
    initials?: string
    /** Accessible name (translated). Only when no name is printed next to the avatar; without it the avatar is decorative. */
    label?: string
    /** The person's or company's name, for the initials: "Jan de Vries" becomes JV. */
    name?: string
    /** sm 32px (buttons, shift lists), md 48px (rows, tables), lg 64px (cards), xl 96px (the employee form). */
    size?: FwAvatarSize
    /** Loading: a skeleton in the avatar's size and corners instead of the photo or initials. */
    skeleton?: boolean
    /** Photo URL. Without one, or when it fails to load, the initials show on the accent fill. */
    src?: string
}
