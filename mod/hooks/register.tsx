// Season Studio: a pixel-art studio window behind the conversation. Korean time picks the scene:
// Seoul's sunrise and sunset choose dawn, day, dusk or night, and the month chooses what falls
// outside (spring petals, summer rain, autumn leaves, winter snow). On a wide window the picture
// sits to the right of the app's sidebar (the `sidebar` setting), so the sidebar doesn't hide it.
//
// /season-studio-time and /season-studio-season preview another moment or season;
// /season-studio-off and /season-studio-on take the theme off and put it back.
import type { EngineInterface, Register, ThemeSetArgs, ThemeStyle } from 'claude-code'

import { BLUR, COLORS, NIGHT_COLORS } from './colors.js'
import { makeColors } from './make-colors.js'
import { clock, kst, momentAt, seasonAt, sunTimes } from './schedule'
import { sceneOf } from './theme.js'
import type { MomentId, Season } from './theme.js'

const SCENE_ID = 'season-studio'
const LIGHT = makeColors(COLORS)
const DARK = makeColors(NIGHT_COLORS)
const MOMENT_NAMES: Record<MomentId, string> = { day: '낮', evening: '노을(새벽·저녁)', night: '밤' }
const SEASON_NAMES: Record<Season, string> = { spring: '봄(벚꽃잎)', summer: '여름(비)', autumn: '가을(단풍·은행잎)', winter: '겨울(눈)' }
const SEASONS: readonly Season[] = ['spring', 'summer', 'autumn', 'winter']

// Day: white frosted glass. Dusk and night: the dark glass the scene came with.
const GLASS: Record<MomentId, { tint: string; opacity: number }> = {
  day: { tint: '#ffffff', opacity: 0.5 },
  evening: { tint: '#33192b', opacity: 0.55 },
  night: { tint: '#271a21', opacity: 0.55 },
}

// Bolder words, so they read over the lighter glass.
const STYLE: ThemeStyle = { Text: { fontWeight: 'semibold' }, Heading: { fontWeight: 'bold' } }

// A glass opacity the person picked with /season-studio-glass, kept across sessions.
let glassOpacity: number | undefined

function lookOf(m: MomentId): ThemeSetArgs {
  const isDark = m !== 'day'
  const glass = { blur: BLUR, tint: GLASS[m].tint, opacity: glassOpacity ?? GLASS[m].opacity }
  return {
    colors: (isDark ? DARK : LIGHT).theme,
    overrideColorScheme: isDark ? 'dark' : 'light',
    backdrop: { scene: SCENE_ID, glass },
  }
}

async function applyLook($: EngineInterface, look: ThemeSetArgs) {
  try {
    return await $.theme.set({ ...look, style: STYLE })
  } catch {
    return await $.theme.set(look)
  }
}

// Motion counts from the scene's --m: writing the seconds since a fixed day there lets a redraw
// (a resize, the five-minute check) carry on where the motion was instead of starting over.
const MOTION_MARK = '--m:0s'
const MOTION_EPOCH = Date.UTC(2026, 0, 1)
const SCENE_LIMIT = 131072
function withClock(svg: string, ms: number): string {
  const at = svg.indexOf(MOTION_MARK)
  if (at < 0) return svg
  const s = Math.max(0, Math.round(((ms - MOTION_EPOCH) / 1000 + 0.2) * 20) / 20)
  const out = svg.slice(0, at) + '--m:-' + s + 's' + svg.slice(at + MOTION_MARK.length)
  return out.length <= SCENE_LIMIT ? out : svg
}

const RESYNC_MS = 5 * 60 * 1000

// The time, read from the engine's clock now and then and carried on in between. `shift` moves
// it for /season-studio-time; `seasonPick` holds a season chosen with /season-studio-season.
let clockAt = Date.now()
let perfAt = performance.now()
let shift = 0
let seasonPick: Season | undefined
const now = () => clockAt + (performance.now() - perfAt) + shift
const realNow = () => clockAt + (performance.now() - perfAt)

let off = false
let shown: MomentId | undefined

function changedLook(force = false): ThemeSetArgs | undefined {
  if (off) return undefined
  const m = momentAt(now())
  if (!force && m === shown) return undefined
  shown = m
  return lookOf(m)
}

function schedule(): string {
  const t = kst(realNow())
  const { rise, set } = sunTimes(t.year, t.month, t.day)
  return (
    `오늘 서울 해돋이 ${clock(rise)}, 해넘이 ${clock(set)}. ` +
    `노을 ${clock(rise - 30)}~${clock(rise + 30)}, 낮 ~${clock(set - 60)}, 노을 ~${clock(set + 40)}, 그 뒤 밤. ` +
    `지금 계절: ${SEASON_NAMES[seasonPick ?? seasonAt(realNow())]}${seasonPick ? ' (미리보기)' : ''}.`
  )
}

export const register: Register = (on, options) => {
  const side = Math.max(0, Math.min(600, Number(options.sidebar ?? 0) || 0))

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'season-studio-off', description: 'Season Studio 테마 끄기' })
    await $.command.register({ name: 'season-studio-on', description: 'Season Studio 테마 다시 켜기' })
    await $.command.register({
      name: 'season-studio-time',
      description: '오늘 장면이 바뀌는 시각 보기, 또는 다른 시간대 미리보기',
      argumentHint: '[day|evening|night|HH:MM|now]',
    })
    await $.command.register({
      name: 'season-studio-glass',
      description: '반투명 유리(사이드바·패널)의 불투명도 바꾸기: 낮을수록 배경이 더 비쳐요',
      argumentHint: '[0.1~0.9|reset]',
    })
    await $.command.register({
      name: 'season-studio-season',
      description: '다른 계절 미리보기',
      argumentHint: '[spring|summer|autumn|winter|now]',
    })
    try {
      clockAt = await $.clock.now()
      perfAt = performance.now()
    } catch {
      // keep the time read when the module loaded
    }
    try {
      off = (await $.store.get('off')) === true
      const g = await $.store.get('glassOpacity')
      glassOpacity = typeof g === 'number' && g >= 0 && g <= 1 ? g : undefined
    } catch {
      off = false
    }
    $.clock.every(RESYNC_MS, () => {
      $.clock
        .now()
        .then(ms => {
          clockAt = ms
          perfAt = performance.now()
        })
        .catch(() => undefined)
        .then(() => {
          const look = changedLook()
          return look === undefined ? undefined : applyLook($, look)
        })
        .catch(() => undefined)
        .finally(() => $.ui.invalidate('ui.render'))
    })
    if (!off) {
      const unpainted = [...LIGHT.problems, ...DARK.problems].find(line => line.startsWith("Desktop won't paint"))
      if (unpainted !== undefined) $.ui.toast(unpainted)
      const look = changedLook(true)
      if (look !== undefined) await applyLook($, look)
    }
    $.ui.status(undefined)
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.props.plugin !== $.plugin.name || e.props.scene !== SCENE_ID) return next(e)
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    const { Svg } = $.ui.resolve(e)
    const t = now()
    const m = shown ?? momentAt(t)
    const s = seasonPick ?? seasonAt(t)
    // On a phone there is no sidebar to make room for.
    const svg = sceneOf(m, s, e.surface === 'desktop' ? side : 0)
    return (
      <Svg
        source={withClock(svg, t)}
        alt={`창가 작업실, ${MOMENT_NAMES[m]}. 창밖에 ${SEASON_NAMES[s]}이(가) 내려요.`}
        isInteractive
      />
    )
  })

  on('command.run', { command: 'season-studio-time' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    const note = off ? ' 테마가 꺼져 있어요: /season-studio-on 으로 켜세요.' : ''
    if (arg === '' || arg === 'now') {
      if (shift !== 0) {
        shift = 0
        const look = changedLook()
        if (look !== undefined) await applyLook($, look)
        $.ui.invalidate('ui.render')
      }
      return { text: schedule() + ' 미리보기: /season-studio-time day|evening|night 또는 18:30 같은 시각.' + note }
    }
    const t = kst(realNow())
    const { rise, set } = sunTimes(t.year, t.month, t.day)
    let target: number | undefined
    if (arg === 'day') target = (rise + set) / 2
    if (arg === 'evening') target = set - 20
    if (arg === 'night') target = 23 * 60
    const hm = /^(\d{1,2}):(\d{2})$/.exec(arg)
    if (hm !== null) {
      const h = Number(hm[1] ?? '')
      const mm = Number(hm[2] ?? '')
      if (h < 24 && mm < 60) target = h * 60 + mm
    }
    if (target === undefined) return { text: `"${arg}" 은(는) 모르는 값이에요. day, evening, night, 18:30 같은 시각, now 중에서 골라 주세요.` }
    shift = (target - t.minutes) * 60 * 1000
    const look = changedLook()
    if (look !== undefined) await applyLook($, look)
    $.ui.invalidate('ui.render')
    return { text: `${clock(target)}(한국 시간) 장면인 ${MOMENT_NAMES[momentAt(now())]}을(를) 보여 줘요. /season-studio-time now 로 돌아가요.` + note }
  })

  on('command.run', { command: 'season-studio-season' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    if (arg === '' || arg === 'now') {
      seasonPick = undefined
      $.ui.invalidate('ui.render')
      return { text: `지금 계절(${SEASON_NAMES[seasonAt(realNow())]})로 돌아왔어요.` }
    }
    const pick = SEASONS.find(s => s === arg)
    if (pick === undefined) return { text: `"${arg}" 은(는) 모르는 계절이에요. spring, summer, autumn, winter, now 중에서 골라 주세요.` }
    seasonPick = pick
    $.ui.invalidate('ui.render')
    return { text: `${SEASON_NAMES[pick]} 장면을 보여 줘요. /season-studio-season now 로 돌아가요.` }
  })

  on('command.run', { command: 'season-studio-glass' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    if (arg === '' ) {
      const cur = glassOpacity ?? GLASS[shown ?? momentAt(now())].opacity
      return { text: `지금 유리 불투명도는 ${cur}이에요. /season-studio-glass 0.3 처럼 0.1~0.9 사이 값을 주면 바로 바뀌어요. reset 은 원래대로(낮 0.5, 저녁·밤 0.55).` }
    }
    if (arg === 'reset') {
      glassOpacity = undefined
      await $.store.delete('glassOpacity').catch(() => undefined)
    } else {
      const v = Number(arg)
      if (!Number.isFinite(v) || v < 0.1 || v > 0.9) return { text: '0.1에서 0.9 사이 숫자나 reset 을 주세요.' }
      glassOpacity = Math.round(v * 100) / 100
      await $.store.set('glassOpacity', glassOpacity).catch(() => undefined)
    }
    if (!off) await applyLook($, lookOf(shown ?? momentAt(now())))
    return { text: glassOpacity === undefined ? '유리 불투명도를 원래대로 돌렸어요.' : `유리 불투명도를 ${glassOpacity}(으)로 바꿨어요. 새 세션에서도 유지돼요.` }
  })

  on('command.run', { command: 'season-studio-off' }, async $ => {
    let kept = true
    try {
      await $.store.set('off', true)
    } catch {
      kept = false
    }
    off = true
    shown = undefined
    await $.theme.clear()
    return { text: kept ? 'Season Studio를 껐어요(새 세션에서도). /season-studio-on 으로 다시 켜요.' : '이 세션에서만 껐어요.' }
  })

  on('command.run', { command: 'season-studio-on' }, async $ => {
    try {
      await $.store.delete('off')
    } catch {
      // nothing stored: it was on already
    }
    off = false
    const set = await applyLook($, changedLook(true) ?? lookOf(momentAt(now())))
    return { text: set.isDrawn ? 'Season Studio를 켰어요.' : 'Season Studio를 설정했지만 여기서는 그려지지 않아요: ' + set.reason }
  })
}
