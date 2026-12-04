/** text: lines of text; rect: an image, a block or a control; circle: a round icon. */
export type FwSkeletonShape = 'circle' | 'rect' | 'text'

/** A type style from the tokens: a text skeleton takes its line-height and font size. */
export type FwSkeletonType = 'body-md' | 'body-sm' | 'heading-lg' | 'heading-md' | 'heading-sm' | 'label-md' | 'label-sm'

/** none, sm, md or pill. A circle is always round. */
export type FwSkeletonRadius = 'md' | 'none' | 'pill' | 'sm'

export interface FwSkeletonProps {
    /** rect: the height. A number is px, a string any CSS length. Default 40px (`size-control-md`). */
    height?: number | string
    /** text: the number of lines. The last of several is 60% wide. */
    lines?: number
    /** Corner radius. Default `sm` for text, `md` for rect; a circle is always round. */
    radius?: FwSkeletonRadius
    /** text, rect or circle. */
    shape?: FwSkeletonShape
    /** circle: the diameter. A number is px, a string any CSS length. Default 40px (`size-control-md`). */
    size?: number | string
    /** text: the type style it stands in for. The line is that style's line-height, the bar its font size. */
    type?: FwSkeletonType
    /** text and rect: the width. A number is px, a string any CSS length ("40%", "8rem"). Default: the full width. */
    width?: number | string
}
