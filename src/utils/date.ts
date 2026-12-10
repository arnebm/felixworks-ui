// Calendar dates, always at local midnight. Shared by FwCalendar and FwEventCalendar.

const DAY = 86_400_000

export const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

export const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

/** The same day `months` later, clamped to the last day of a shorter month. */
export function addMonths(date: Date, months: number) {
    const first = new Date(date.getFullYear(), date.getMonth() + months, 1)
    const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
    return new Date(first.getFullYear(), first.getMonth(), Math.min(date.getDate(), last))
}

export const firstOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1)

export const mondayOf = (date: Date) => addDays(startOfDay(date), -((date.getDay() + 6) % 7))

export const sameDay = (a: Date | null | undefined, b: Date) => !!a && startOfDay(a).getTime() === startOfDay(b).getTime()

export const sameMonth = (a: Date | null | undefined, b: Date) => !!a && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()

/** A stable key for a day, e.g. `2026-10-30`. */
export const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`

export const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

export function isoWeek(date: Date) {
    const thursday = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    thursday.setUTCDate(thursday.getUTCDate() + 4 - (thursday.getUTCDay() || 7))
    const yearStart = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 1))
    return Math.ceil(((thursday.getTime() - yearStart.getTime()) / DAY + 1) / 7)
}

/** The weeks of a month, Monday first: 4 to 6 rows of 7 days, with the days of the months around it. */
export function monthWeeks(month: Date) {
    const start = mondayOf(firstOfMonth(month))
    const end = new Date(month.getFullYear(), month.getMonth() + 1, 0)
    const count = Math.ceil((Math.round((end.getTime() - start.getTime()) / DAY) + 1) / 7)
    return Array.from({ length: count }, (_, r) => {
        const monday = addDays(start, r * 7)
        return { days: Array.from({ length: 7 }, (_, i) => addDays(monday, i)), monday, week: isoWeek(monday) }
    })
}

/** The weekday names from Monday, `short` cut to two letters ("ma") and `long` ("maandag"). */
export function weekdayNames(locale: string) {
    const short = new Intl.DateTimeFormat(locale, { weekday: 'short' })
    const long = new Intl.DateTimeFormat(locale, { weekday: 'long' })
    // 1 January 2024 is a Monday.
    return Array.from({ length: 7 }, (_, i) => {
        const date = new Date(2024, 0, 1 + i)
        return { long: long.format(date), short: short.format(date).replace('.', '').slice(0, 2) }
    })
}
