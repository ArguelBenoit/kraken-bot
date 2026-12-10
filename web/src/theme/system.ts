import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react'

const mono = "ui-monospace, 'DejaVu Sans Mono', 'Courier New', monospace"
const mix = (color: string, pct: number, with_ = 'transparent') => `color-mix(in srgb, var(--chakra-colors-${color}) ${pct}%, ${with_})`

/** Jeton de couleur d'une palette complète (`colorPalette="…"` des composants Chakra). */
const palette = (main: string, contrast: string, fg = main) => ({
  DEFAULT: { value: main },
  solid: { value: main },
  contrast: { value: contrast },
  fg: { value: fg },
  subtle: { value: `color-mix(in srgb, ${main} 12%, transparent)` },
  muted: { value: `color-mix(in srgb, ${main} 24%, transparent)` },
  emphasized: { value: `color-mix(in srgb, ${main} 38%, transparent)` },
  focusRing: { value: main },
  border: { value: `color-mix(in srgb, ${main} 55%, transparent)` },
})

const config = defineConfig({
  globalCss: {
    ':root': {
      // dégradés dérivés des deux couleurs d'accent : changer `primary.500` et `secondary.500` change le thème
      '--grad': `linear-gradient(100deg, ${mix('primary-500', 72, '#000')}, ${mix('secondary-500', 62, '#000')})`,
      '--grad-text': 'linear-gradient(90deg, var(--chakra-colors-primary-500), var(--chakra-colors-secondary-500))',
      '--highlight': `linear-gradient(135deg, ${mix('primary-500', 38)}, ${mix('secondary-500', 24)} 55%, ${mix('secondary-500', 18)})`,
      colorScheme: 'dark',
    },
    body: {
      minWidth: '1300px',
      minHeight: '100vh',
      fontFamily: 'body',
      fontSize: 'sm',
      color: 'fg',
      bg: 'bg',
      backgroundImage: `radial-gradient(900px 600px at 12% -5%, ${mix('primary-500', 26)}, transparent 70%), radial-gradient(1000px 700px at 95% 20%, ${mix('secondary-500', 22)}, transparent 70%), radial-gradient(900px 700px at 45% 105%, ${mix('secondary-500', 14)}, transparent 70%)`,
      backgroundAttachment: 'fixed',
    },
    'option, optgroup': { bg: 'bg.panel' },
  },
  theme: {
    tokens: {
      fonts: { body: { value: mono }, heading: { value: mono }, mono: { value: mono } },
      colors: { primary: { 500: { value: '#5566f6' } }, secondary: { 500: { value: '#3b9eff' } } },
    },
    semanticTokens: {
      radii: { l1: { value: '4px' }, l2: { value: '6px' }, l3: { value: '8px' } },
      colors: {
        primary: palette('{colors.primary.500}', 'white'),
        secondary: palette('{colors.secondary.500}', 'white'),
        ok: palette('#4ade9f', '#000'),
        ko: palette('#ff6b8b', '#000'),
        warn: palette('#ff8a00', '#000'),
        bg: {
          DEFAULT: { value: '#05060b' },
          panel: { value: '#0c0e1a' },
          card: { value: 'rgba(19, 23, 42, 0.42)' },
          inset: { value: 'rgba(2, 3, 10, 0.6)' },
          subtle: { value: mix('primary-500', 8) },
          muted: { value: mix('primary-500', 14) },
        },
        fg: { DEFAULT: { value: '#d3d8e8' }, muted: { value: '#6a7595' }, subtle: { value: '#6a7595' } },
        border: { DEFAULT: { value: mix('primary-500', 14) }, muted: { value: mix('primary-500', 14) }, emphasized: { value: mix('primary-500', 38) } },
        hover: { value: mix('primary-500', 12) },
        selected: { value: mix('primary-500', 24) },
      },
    },
  },
})

/** Système de style Chakra de l'application (thème sombre « nébuleuse »). */
export const system = createSystem(defaultConfig, config)
