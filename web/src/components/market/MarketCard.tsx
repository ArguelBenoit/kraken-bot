import { Flex, Text } from '@chakra-ui/react'
import { ChartCandlestick, ChartColumn, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { PriceChart } from '@/components/chart/PriceChart'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Chip, Select } from '@/components/ui/Controls'
import { Tip } from '@/components/ui/Tip'
import type { ChartLevel } from '@/lib/chartTypes'
import { MARKET_TFS, pairLabel } from '@/lib/constants'
import { EMA_LINES } from '@/lib/ema'
import { useMarketStore } from '@/stores/marketStore'
import { ScanTable } from './ScanTable'

interface Props {
  /** Texte du bouton d'une ligne du tableau. */
  tradeLabel: string
  onTrade: (pair: string) => void
  onSelect?: (pair: string) => void
  /** Lignes horizontales tracées sur le graphique des prix. */
  levels?: ChartLevel[]
}

const EMA_KEY = 'chartEmas'

/** Périodes d'EMA affichées, mémorisées en local (aucune par défaut). */
function readEmas(): number[] {
  try { return JSON.parse(localStorage.getItem(EMA_KEY) ?? '[]') } catch { return [] }
}

/** Deux blocs : tableau du marché et graphique de la paire sélectionnée. Le sélecteur « Bougie » du premier pilote les deux. */
export function MarketCard({ tradeLabel, onTrade, onSelect, levels }: Props) {
  const tf = useMarketStore((s) => s.tf)
  const info = useMarketStore((s) => s.info)
  const chart = useMarketStore((s) => s.chart)
  const { setTf, loadScan } = useMarketStore.getState()
  const [emas, setEmas] = useState<number[]>(readEmas)
  const toggleEma = (n: number) => {
    const next = emas.includes(n) ? emas.filter((x) => x !== n) : [...emas, n]
    setEmas(next)
    try { localStorage.setItem(EMA_KEY, JSON.stringify(next)) } catch { /* stockage indisponible */ }
  }

  const actions = (
    <>
      <Text as="small" fontSize="xs" color="fg.muted">{info}</Text>
      <Text as="span" fontSize="xs" color="fg.muted">
        Bougie
        <Tip text="Durée d'une bougie, pour le tableau (RSI, volatilité) ET pour le graphique affiché. Changer la durée met les deux à jour." right />
      </Text>
      <Select width="100px" value={tf} onChange={(v) => setTf(Number(v))}>
        {MARKET_TFS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
      </Select>
      <Button variant="sec" size="xs" title="Rafraîchir" aria-label="Rafraîchir" onClick={() => void loadScan()}>
        <RefreshCw />
      </Button>
    </>
  )

  return (
    <>
      <Card id="manual-market" title="Marché — où trader ?" icon={ChartColumn} actions={actions}>
        <ScanTable tradeLabel={tradeLabel} onTrade={onTrade} onSelect={onSelect} />
      </Card>
      <Card id="manual-chart" title={chart ? `Graphique — ${pairLabel(chart.pair)} · ${chart.tf} min · RSI en bas` : 'Graphique'} icon={ChartCandlestick}>
        <Flex justify="flex-end" gap="1" mb="1.5">
          {EMA_LINES.map((e) => (
            <Chip key={e.n} {...(emas.includes(e.n) ? { color: e.color, borderColor: e.color } : {})} onClick={() => toggleEma(e.n)}>{e.label}</Chip>
          ))}
        </Flex>
        <PriceChart data={chart} levels={levels} emas={emas} />
      </Card>
    </>
  )
}
