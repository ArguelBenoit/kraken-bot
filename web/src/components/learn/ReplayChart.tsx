import {
  createChart, type IChartApi, type IPriceLine, type ISeriesApi, type SeriesMarker, type Time,
} from 'lightweight-charts'
import { Box, Text } from '@chakra-ui/react'
import { useEffect, useMemo, useRef } from 'react'
import { CANDLE_STYLE, CHART_OPTIONS, indicatorLine, levelLineOptions } from '@/components/chart/chartTheme'
import type { ChartLevel, ChartMarker } from '@/lib/chartTypes'
import type { Candle, LineSpec, SubSpec } from '@/lib/learn/methods'

interface Props {
  /** Bougies visibles (le futur n'est jamais passé au graphique). */
  candles: Candle[]
  /** Indicateurs tracés sur les prix ; leurs données couvrent tout l'historique et sont coupées à `candles.length`. */
  lines?: LineSpec[]
  sub?: SubSpec
  markers?: ChartMarker[]
  levels?: ChartLevel[]
  /** Nombre de bougies affichées d'un coup (0 = tout ajuster). */
  window?: number
  onHover?: (index: number | null) => void
  height?: number
}

const pts = (spec: (number | null)[], candles: Candle[]) => {
  const out: { time: Time; value: number }[] = []
  for (let i = 0; i < candles.length; i++) {
    const v = spec[i]
    if (v != null) out.push({ time: candles[i].time as Time, value: v })
  }
  return out
}

/** Graphique de bougies + indicateurs + (option) un second panneau synchronisé (RSI, MACD…). À remonter (`key`) quand la méthode change. */
export function ReplayChart({ candles, lines = [], sub, markers = [], levels = [], window: win = 110, onHover, height = 380 }: Props) {
  const mainEl = useRef<HTMLDivElement>(null)
  const subEl = useRef<HTMLDivElement>(null)
  const refs = useRef<{
    main: IChartApi; sub: IChartApi | null; candles: ISeriesApi<'Candlestick'>
    lines: Map<string, ISeriesApi<'Line'>>; subLines: Map<string, ISeriesApi<'Line'>>; hist: ISeriesApi<'Histogram'> | null
    levels: IPriceLine[]; subLevels: IPriceLine[]
  } | null>(null)
  const hover = useRef(onHover)
  hover.current = onHover
  const timeIndex = useRef(new Map<number, number>())

  useEffect(() => {
    if (!mainEl.current) return
    const main = createChart(mainEl.current, CHART_OPTIONS)
    const cs = main.addCandlestickSeries(CANDLE_STYLE)
    const lineMap = new Map<string, ISeriesApi<'Line'>>()
    for (const l of lines) lineMap.set(l.id, main.addLineSeries(indicatorLine(l.color, l.dashed)))

    let subChart: IChartApi | null = null
    const subLines = new Map<string, ISeriesApi<'Line'>>()
    let hist: ISeriesApi<'Histogram'> | null = null
    const subLevels: IPriceLine[] = []
    if (sub && subEl.current) {
      subChart = createChart(subEl.current, CHART_OPTIONS)
      if (sub.histogram) hist = subChart.addHistogramSeries({ priceLineVisible: false, lastValueVisible: false })
      for (const l of sub.lines) subLines.set(l.id, subChart.addLineSeries({ color: l.color, lineWidth: 2, priceLineVisible: false, lastValueVisible: false }))
      const anchor = subLines.values().next().value ?? hist
      if (anchor) for (const lv of sub.levels) subLevels.push(anchor.createPriceLine(levelLineOptions({ price: lv.value, color: lv.color, title: lv.label })))
      main.timeScale().subscribeVisibleLogicalRangeChange((r) => r && subChart?.timeScale().setVisibleLogicalRange(r))
      subChart.timeScale().subscribeVisibleLogicalRangeChange((r) => r && main.timeScale().setVisibleLogicalRange(r))
    }
    main.subscribeCrosshairMove((p) => hover.current?.(p.time == null ? null : (timeIndex.current.get(p.time as number) ?? null)))
    refs.current = { main, sub: subChart, candles: cs, lines: lineMap, subLines, hist, levels: [], subLevels }
    return () => {
      main.remove()
      subChart?.remove()
      refs.current = null
    }
    // la structure (séries) ne change qu'avec le remontage du composant
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const n = candles.length
  const lastTime = n ? candles[n - 1].time : 0
  const markerKey = useMemo(() => JSON.stringify(markers), [markers])
  const levelKey = useMemo(() => JSON.stringify(levels), [levels])

  useEffect(() => {
    const r = refs.current
    if (!r || !n) return
    timeIndex.current = new Map(candles.map((c, i) => [c.time, i]))
    r.candles.setData(candles.map((c) => ({ ...c, time: c.time as Time })))
    for (const l of lines) r.lines.get(l.id)?.setData(pts(l.data, candles))
    if (sub) {
      for (const l of sub.lines) r.subLines.get(l.id)?.setData(pts(l.data, candles))
      if (r.hist && sub.histogram) r.hist.setData(pts(sub.histogram, candles).map((p) => ({ ...p, color: p.value >= 0 ? '#4ade9f99' : '#ff6b8b99' })))
    }
    if (win > 0) r.main.timeScale().setVisibleLogicalRange({ from: Math.max(0, n - 1 - win), to: n - 1 + 6 })
    else r.main.timeScale().fitContent()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, lastTime])

  useEffect(() => {
    const r = refs.current
    if (!r) return
    const ms: SeriesMarker<Time>[] = [...markers].sort((a, b) => a.time - b.time).map((m) => ({ ...m, time: m.time as Time }))
    r.candles.setMarkers(ms)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markerKey, n])

  useEffect(() => {
    const r = refs.current
    if (!r) return
    r.levels.forEach((l) => r.candles.removePriceLine(l))
    r.levels = levels.map((l) => r.candles.createPriceLine(levelLineOptions(l)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelKey])

  return (
    <div>
      <Box ref={mainEl} h={`${height}px`} />
      {sub && (
        <>
          <Text mt="1.5" mb="0.5" fontSize="xs" color="fg.muted">{sub.title}</Text>
          <Box ref={subEl} h="165px" />
        </>
      )}
    </div>
  )
}
