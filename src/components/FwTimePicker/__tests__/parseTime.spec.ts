import { describe, expect, it } from 'vitest'
import { formatTime, parseTime } from '../parseTime'

describe('parseTime', () => {
    it.each([
        ['12:34', '12:34'],
        ['12.34', '12:34'],
        ['12 34', '12:34'],
        ['1234', '12:34'],
        ['930', '09:30'],
        ['0930', '09:30'],
        ['9', '09:00'],
        ['09', '09:00'],
        ['0', '00:00'],
        ['9:5', '09:05'],
        ['23:59', '23:59'],
        [' 7:45 ', '07:45'],
    ])('reads %j as %s', (text, expected) => {
        const time = parseTime(text)

        expect(time && formatTime(time)).toBe(expected)
    })

    it.each(['', 'ab', '24:00', '2560', '12:60', '12345', '1:2:3', '-1', '12:', ':30', '9a'])('rejects %j', (text) => {
        expect(parseTime(text)).toBeNull()
    })
})
