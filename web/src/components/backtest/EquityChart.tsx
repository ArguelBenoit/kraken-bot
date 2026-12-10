import { themeColor } from '@/lib/theme'
import { createChart, type IChartApi, type ISeriesApi, type Time } from 'lightweight-charts'
import { LineChart } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { CHART_OPTIONS, chartBox, indicatorLine } from '@/components/chart/chartTheme'
import { Card } from '@/components/ui/Card'

interface Refs {
  chart: IChartApi
  bot: ISeriesApi<'Line'>
  hold: ISeriesApi<'Line'>
}

/** Courbe d'équité du Bot IA comparée à « buy & hold » (même capital réparti sur les paires, mêmes frais d'achat). */
export function EquityChart({ runId, equity }: { runId: string; equity: [number, number, number][] }) {
  return (
    <Card id="bt-equity" title="Équité" icon={LineChart} actions={<span className="t-mu"><span className="t-ac">━</span> Autopilot · <span>┅</span> buy & hold</span>}>
      <EquityPlot runId={runId} equity={equity} />
    </Card>
  )
}

/** Le graphique lui-même : monté dans la carte, donc recréé (et recadré) à chaque dépliage. */
function EquityPlot({ runId, equity }: { runId: string; equity: [number, number, number][] }) {
  const el = useRef<HTMLDivElement>(null)
  const refs = useRef<Refs | null>(null)
  const shown = useRef('')

  useEffect(() => {
    if (!el.current) return
    const chart = createChart(el.current, CHART_OPTIONS)
    const hold = chart.addLineSeries({ ...indicatorLine('#6a7595', true), lastValueVisible: true })
    const bot = chart.addLineSeries({ color: themeColor('--primary'), lineWidth: 2, priceLineVisible: false })
    refs.current = { chart, bot, hold }
    return () => {
      chart.remove()
      refs.current = null
      shown.current = ''
    }
  }, [])

  useEffect(() => {
    const r = refs.current
    if (!r) return
    r.bot.setData(equity.map(([t, v]) => ({ time: t as Time, value: v })))
    r.hold.setData(equity.map(([t, , h]) => ({ time: t as Time, value: h })))
    if (shown.current !== runId) {         // on cadre la courbe à l'ouverture d'un essai, pas à chaque mise à jour
      r.chart.timeScale().fitContent()
      shown.current = runId
    }
  }, [equity, runId])

  return <div ref={el} style={chartBox(280)} />
}
