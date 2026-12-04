export interface FwTime {
    hours: number
    minutes: number
}

const patterns = [
    /^(\d{1,2}):(\d{1,2})$/,
    /^(\d{1,2})()$/,
    /^(\d)(\d{2})$/,
    /^(\d{2})(\d{2})$/,
]

/** Reads a typed time: `12:34`, `12.34`, `1234`, `930`, `9`, `9:5`. Returns `null` for text that is not a time. */
export function parseTime(text: string): FwTime | null {
    const clean = text.trim().replace(/[.\s]+/g, ':')
    for (const pattern of patterns) {
        const match = pattern.exec(clean)
        if (!match) continue
        const hours = Number(match[1])
        const minutes = Number(match[2] || 0)
        return hours <= 23 && minutes <= 59 ? { hours, minutes } : null
    }
    return null
}

/** Two digits, with a leading zero. */
export function pad(value: number): string {
    return String(value).padStart(2, '0')
}

/** The 24-hour `"HH:mm"` string. */
export function formatTime(time: FwTime): string {
    return `${pad(time.hours)}:${pad(time.minutes)}`
}
