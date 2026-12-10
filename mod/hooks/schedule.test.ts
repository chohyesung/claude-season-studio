// Korean time, Seoul's sun and the seasons: claude plugin test season-studio
import { expect, test } from 'claude-code/testing'

import { clock, momentAt, seasonAt, sunTimes } from './schedule'

// A moment given in Korean time, as epoch milliseconds.
const at = (y: number, mo: number, d: number, h: number, mi = 0) => Date.UTC(y, mo - 1, d, h - 9, mi)

test('Seoul sunrise and sunset match published times within a few minutes', () => {
  const june = sunTimes(2026, 6, 21)
  expect(Math.abs(june.rise - (5 * 60 + 11))).toBeLessThan(4)
  expect(Math.abs(june.set - (19 * 60 + 57))).toBeLessThan(4)
  const dec = sunTimes(2026, 12, 21)
  expect(clock(dec.rise) >= '07:38' && clock(dec.rise) <= '07:47').toBe(true)
  expect(clock(dec.set) >= '17:12' && clock(dec.set) <= '17:21').toBe(true)
})

test('past midnight in Korea is night, whatever the UTC hour', () => {
  expect(momentAt(at(2026, 12, 3, 0, 3))).toBe('night')
  expect(momentAt(at(2026, 12, 3, 13, 0))).toBe('day')
  expect(momentAt(at(2026, 12, 3, 17, 0))).toBe('evening')
  expect(momentAt(at(2026, 12, 3, 7, 20))).toBe('evening')
  expect(momentAt(at(2026, 6, 21, 19, 30))).toBe('evening')
  expect(momentAt(at(2026, 6, 21, 18, 0))).toBe('day')
})

test('the month picks the season in Korean time', () => {
  expect(seasonAt(at(2026, 3, 1, 0, 30))).toBe('spring')
  expect(seasonAt(at(2026, 2, 28, 23, 0))).toBe('winter')
  expect(seasonAt(at(2026, 7, 15, 12))).toBe('summer')
  expect(seasonAt(at(2026, 10, 15, 12))).toBe('autumn')
  expect(seasonAt(at(2026, 12, 3, 0, 3))).toBe('winter')
})
