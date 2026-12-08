/** Apparence commune des graphiques (lightweight-charts) : fond, grilles, couleurs des bougies, lignes de niveau. */
import type { ChartLevel } from '@/lib/chartTypes'

/** Options communes de tous les graphiques : fond sombre, grilles discrètes, taille automatique. */
export const CHART_OPTIONS = {
  layout: { background: { color: 'transparent' }, textColor: '#6a7595', fontFamily: 'ui-monospace,DejaVu Sans Mono,monospace' },
  grid: { vertLines: { color: '#4a5cb014' }, horzLines: { color: '#4a5cb014' } },
  timeScale: { timeVisible: true, borderColor: '#4a5cb029' },
  rightPriceScale: { borderColor: '#4a5cb029' },
  autoSize: true,
} as const

/** Style d'un conteneur de graphique : annule le zoom de l'interface (`html { zoom }`), sinon lightweight-charts mélange pixels
 *  écran (souris) et pixels CSS (dessin) et le curseur est décalé. La hauteur est multipliée par le zoom pour garder la même taille visuelle. */
export const chartBox = (height: number, extra: Record<string, string | number> = {}) =>
  ({ zoom: 'calc(1 / var(--zoom))', height: `calc(${height}px * var(--zoom))`, ...extra }) as const

/** Couleurs des bougies : vert à la hausse, rouge à la baisse. */
export const CANDLE_STYLE = {
  upColor: '#4ade9f', downColor: '#ff6b8b', borderVisible: false, wickUpColor: '#4ade9f', wickDownColor: '#ff6b8b',
} as const

/** Options d'une ligne de niveau en pointillés, avec son étiquette sur l'axe des prix. */
export const levelLineOptions = (l: ChartLevel) =>
  ({ price: l.price, color: l.color, lineStyle: 2, lineWidth: 1, axisLabelVisible: true, title: l.title }) as const

/** Options d'une courbe d'indicateur fine, sans étiquette de dernière valeur. */
export const indicatorLine = (color: string, dashed = false) =>
  ({ color, lineWidth: 1, lineStyle: dashed ? 2 : 0, priceLineVisible: false, lastValueVisible: false }) as const
