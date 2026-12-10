import { themeColor } from '@/lib/theme'
import { Text } from '@chakra-ui/react'
import { useMemo } from 'react'
import { MarketCard } from '@/components/market/MarketCard'
import type { ChartLevel } from '@/lib/chartTypes'
import { Kpi, PageSummary } from '@/components/layout/PageSummary'
import { PageLayout } from '@/components/layout/PageLayout'
import { RegimeKpi } from '@/components/layout/RegimeKpi'
import { LogCard } from '@/components/ui/LogCard'
import { ModeSwitch } from '@/components/ui/ModeSwitch'
import { PairTradesCard } from '@/components/ui/PairTradesCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { ManualSettingsCard } from '@/components/trading/ManualSettingsCard'
import { OrderTicketCard } from '@/components/trading/OrderTicketCard'
import { ManualOpenTrades } from '@/components/trading/ManualOpenTrades'
import { PendingOrdersCard } from '@/components/trading/PendingOrdersCard'
import { useTradingSync } from '@/hooks/useTradingSync'
import { fm, gainColor, signed } from '@/lib/format'
import { previewFromTicket } from '@/lib/ticket'
import { useManualStore } from '@/stores/manualStore'
import { useMarketStore } from '@/stores/marketStore'
import { useProposalStore } from '@/stores/proposalStore'

/** Lignes du graphique : positions ouvertes + ordres limites + aperçu de l'ordre en cours de saisie. */
function useChartLevels(): ChartLevel[] {
  const status = useManualStore((s) => s.status)
  const t = useManualStore((s) => s.ticket)
  const chartPair = useMarketStore((s) => s.chart?.pair)
  return useMemo(() => {
    if (!chartPair || !status) return []
    const out: ChartLevel[] = []
    for (const p of status.positions.filter((x) => x.pair === chartPair)) {
      out.push({ price: p.entry, color: '#d3d8e8', title: p.side === 'short' ? 'short' : 'achat' })
      if (p.liq_price) out.push({ price: p.liq_price, color: '#ff6b8b', title: 'liquidation' })
      if (p.sl_price) out.push({ price: p.sl_price, color: '#ff6b8b', title: 'SL' })
      if (p.tp_price) out.push({ price: p.tp_price, color: '#4ade9f', title: 'TP' })
      if (p.trail_price) out.push({ price: p.trail_price, color: themeColor('primary'), title: 'suiveur' })
    }
    for (const o of status.pending.filter((x) => x.pair === chartPair)) out.push({ price: o.limit, color: '#4aa3ff', title: 'limite' })
    if (t.pair === chartPair && status.quote?.pair === chartPair) {
      const pv = previewFromTicket(t, status.config, status.quote.price)
      if (pv?.slPrice) out.push({ price: pv.slPrice, color: '#ff6b8b88', title: 'SL (ordre)' })
      if (pv?.tpPrice) out.push({ price: pv.tpPrice, color: '#4ade9f88', title: 'TP (ordre)' })
    }
    return out
  }, [status, t, chartPair])
}

/** Page d'accueil — trading manuel : ticket d'ordre (avec les propositions du modèle), positions ouvertes, ordres en attente, marché et graphique. */
export function TradingPage() {
  useTradingSync()
  const status = useManualStore((s) => s.status)
  const setMode = useManualStore((s) => s.setMode)
  const setTicket = useManualStore((s) => s.setTicket)
  const levels = useChartLevels()
  const analyzing = useProposalStore((s) => s.loading) || !!status?.analyzing
  const live = status?.config.mode === 'live'

  return (
    <PageLayout
      left={
        <>
          <PageSummary>
            <Kpi bare label="Analyse" hidden={!analyzing}>
              <StatusBadge running runningLabel="ANALYSE…" />
            </Kpi>
            <Kpi bare label="Mode" tip="Paper = simulation, aucun argent engagé. LIVE = ordres réels sur ton compte Kraken (jamais testé).">
              <ModeSwitch mode={status?.config.mode ?? 'paper'} onChange={(m) => void setMode(m)} />
            </Kpi>
            <RegimeKpi />
            <Kpi label="Positions" tip="Positions ouvertes. En paper, leurs stops sont simulés par ce programme ; en live, le stop loss est posé chez Kraken (objectif et stop suiveur restent surveillés ici).">
              <b>{status ? status.positions.length : '–'}</b>
            </Kpi>
            <Kpi label="PnL réalisé" tip="Gains/pertes cumulés des positions déjà vendues, frais inclus.">
              <Text as="b" color={gainColor(status?.pnl ?? 0)}>{fm(status?.pnl)}</Text>
            </Kpi>
            <Kpi label="PnL latent" tip="Gain ou perte des positions encore ouvertes, au prix actuel, frais de vente déduits.">
              <Text as="b" color={gainColor(status?.unrealized ?? 0)}>{status ? signed(status.unrealized) : '–'}</Text>
            </Kpi>
            <Kpi label="Cash" tip={live ? 'Non suivi en live : voir ton solde Kraken.' : 'Stablecoin disponible (hors ordres limites en attente).'}>
              <b>{live ? 'n/a' : fm(status?.cash)}</b>
            </Kpi>
            <Kpi label="Équité" tip="Cash + valeur des positions ouvertes au prix actuel.">
              <b>{live ? 'n/a' : fm(status?.equity)}</b>
            </Kpi>
          </PageSummary>
          <OrderTicketCard />
          <ManualSettingsCard />
          <PairTradesCard id="manual-trades" trades={status?.trades ?? []} />
          <LogCard id="manual-log" logs={status?.logs ?? []} />
        </>
      }
      right={
        <>
          <ManualOpenTrades positions={status?.positions ?? []} feePct={status?.config.fee_pct ?? 0.26} live={!!live} />
          <PendingOrdersCard pending={status?.pending ?? []} />
          <MarketCard tradeLabel="Acheter" levels={levels}
            onSelect={(pair) => setTicket({ pair })} onTrade={(pair) => { setTicket({ pair }); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
        </>
      }
    />
  )
}
