// When each scene plays, always on Korean time (UTC+9, no daylight saving), whatever the
// computer's own time zone: the moment from Seoul's sunrise and sunset that day, the season from
// the month.
import type { MomentId, Season } from './theme.js'

const KST_MS = 9 * 3600 * 1000
const LAT = 37.5665
const LON = 126.978

/** Korean calendar date and minutes past midnight at `ms`. */
export function kst(ms: number): { year: number; month: number; day: number; minutes: number } {
  const d = new Date(ms + KST_MS)
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    minutes: d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60,
  }
}

/** Seoul's sunrise and sunset that day, in minutes past midnight KST (NOAA's approximation). */
export function sunTimes(year: number, month: number, day: number): { rise: number; set: number } {
  const n = Math.round((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / 86400000) + 1
  const g = ((2 * Math.PI) / 365) * (n - 1)
  const eqt =
    229.18 *
    (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g))
  const decl =
    0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g)
  const rad = Math.PI / 180
  const ha =
    Math.acos(Math.cos(90.833 * rad) / (Math.cos(LAT * rad) * Math.cos(decl)) - Math.tan(LAT * rad) * Math.tan(decl)) / rad
  return { rise: 720 - 4 * (LON + ha) - eqt + 540, set: 720 - 4 * (LON - ha) - eqt + 540 }
}

/** Dawn glow from 30 minutes before sunrise to 30 after, day until an hour before sunset, dusk until 40 minutes after it, night otherwise. */
export function momentAt(ms: number): MomentId {
  const t = kst(ms)
  const { rise, set } = sunTimes(t.year, t.month, t.day)
  if (t.minutes >= rise - 30 && t.minutes < rise + 30) return 'evening'
  if (t.minutes >= rise + 30 && t.minutes < set - 60) return 'day'
  if (t.minutes >= set - 60 && t.minutes < set + 40) return 'evening'
  return 'night'
}

/** Spring March to May, summer June to August, autumn September to November, winter otherwise. */
export function seasonAt(ms: number): Season {
  const m = kst(ms).month
  if (m >= 3 && m <= 5) return 'spring'
  if (m >= 6 && m <= 8) return 'summer'
  if (m >= 9 && m <= 11) return 'autumn'
  return 'winter'
}

/** "HH:MM" for minutes past midnight. */
export function clock(minutes: number): string {
  const t = ((Math.round(minutes) % 1440) + 1440) % 1440
  return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0')
}
