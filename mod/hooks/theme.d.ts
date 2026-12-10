// theme.js, written by rainy-tools/build2.py: the picture of each moment and what falls outside.
export type MomentId = 'day' | 'evening' | 'night'
export type Season = 'spring' | 'summer' | 'autumn' | 'winter'
/** One scene: moment `m`'s picture with season `s` outside, right of a sidebar `side` points wide. */
export declare function sceneOf(m: MomentId, s: Season, side: number): string
