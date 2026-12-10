// The colours of a BackdropKit theme, as makeColors reads them: Sunfield's two looks, each for
// one mode. A light moment gets the light look, with pale-sky surfaces and deep-blue words; a
// dark moment gets the dark look, with night-sky surfaces and pale words. theme.js says which
// each moment is, and the tint and opacity of the frosted glass over it.
const NAME = 'Season Studio'

const ROLES = { accent: '#1b8ef8', danger: '#d2412f', success: '#4b8a24', warning: '#e89400', pro: '#7a52d1' }

export const COLORS = {
  label: NAME,
  only: 'light',
  roles: ROLES,
  light: {
    gray: {
      anchors: {
        'surface-0': '#dbeaf8',
        'surface-1': '#e7f2fc',
        'surface-2': '#f3f9fe',
        'text-primary': '#061428',
        'text-secondary': '#0f2644',
        'text-muted': '#1f3556',
      },
    },
  },
}

export const NIGHT_COLORS = {
  label: NAME + ' night',
  only: 'dark',
  roles: ROLES,
  dark: {
    gray: {
      anchors: {
        'surface-0': '#111834',
        'surface-1': '#151d3c',
        'surface-2': '#1a2245',
        'surface-3': '#1d264b',
        'text-primary': '#ffffff',
        'text-secondary': '#e6e9f6',
        'text-muted': '#cdd2e8',
      },
    },
  },
}

// How far the desktop blurs the scene behind its panels.
export const BLUR = 8
