import { Box, Text } from '@chakra-ui/react'
import { createChart, type IChartApi, type ISeriesApi, type Time } from 'lightweight-charts'
import { LineChart } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { CHART_OPTIONS, indicatorLine } from '@/components/chart/chartTheme'
import { Card } from '@/components/ui/Card'
import { themeColor } from '@/lib/theme'

interface Refs {
  chart: IChartApi
  bot: ISeriesApi<'Line'>
  hold: ISeriesApi<'Line'>
}

/** Courbe d'équité du Bot IA comparée à « buy & hold » (même capital réparti sur les paires, mêmes frais d'achat). */
export function EquityChart({ runId, equity }: { runId: string; equity: [number, number, number][] }) {
  const legend = <Text color="fg.muted" fontSize="xs"><Text as="span" color="primary">━</Text> Autopilot · ┅ buy & hold</Text>
  return (
    <Card id="bt-equity" title="Équité" icon={LineChart} actions={legend}>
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
    const bot = chart.addLineSeries({ color: themeColor('primary'), lineWidth: 2, priceLineVisible: false })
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

  return <Box ref={el} h="310px" />
}
