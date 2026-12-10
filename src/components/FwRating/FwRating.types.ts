/** The three faces. The app stores them as 1, 2 and 3; map them where the data comes in. */
export type FwRatingValue = 'happy' | 'neutral' | 'sad'

/** 2: sad and happy, for yes-or-no questions ("Op tijd"). 3: sad, neutral and happy. */
export type FwRatingCount = 2 | 3

/** md: 24px faces (forms, modals, tables). sm: 16px faces in a 24px target, only where a row has no room. */
export type FwRatingSize = 'md' | 'sm'

/** The name of each face (translated). `neutral` is needed with `count` 3. */
export interface FwRatingLabels {
    happy: string
    neutral?: string
    sad: string
}

export interface FwRatingProps {
    /** Accessible name of the rating (translated), e.g. "Verzorging". Only without a visible `legend`. */
    ariaLabel?: string
    /** Number of faces: 3 (default) or 2. */
    count?: FwRatingCount
    /** Locked: faded, skipped by Tab, nothing to click. The faces still show the value. */
    disabled?: boolean
    /** Read-only without a value: what is read out (translated), e.g. "Niet beoordeeld". A dash is shown. */
    emptyLabel?: string
    /** The name of each face (translated): read out for the radio, and for the read-only image. */
    labels: FwRatingLabels
    /** Question or title above the faces (translated): the fieldset's legend. */
    legend?: string
    /** Form field name of the radios. Generated when empty. */
    name?: string
    /** Display only: the chosen face alone, filled, as an image named by the legend and the face's label. */
    readonly?: boolean
    /** A face must be chosen: the radios are `required` and a click on the chosen face doesn't clear it. */
    required?: boolean
    /** sm or md (default). */
    size?: FwRatingSize
    /** Loading: a skeleton circle per face (one when read-only) and a skeleton line for the legend, nothing to click. */
    skeleton?: boolean
}
