/** Width of a skeleton line that stands in for `text`: as many `ch` as it has characters (4 to 40), else 8rem. */
export function skeletonWidth(text?: string): string {
    if (!text) return '8rem'
    return `${Math.min(Math.max(text.length, 4), 40)}ch`
}
