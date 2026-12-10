import { Text } from '@chakra-ui/react'
import { Info } from 'lucide-react'
import { useEffect } from 'react'
import { BacktestForm } from '@/components/backtest/BacktestForm'
import { BacktestQueue } from '@/components/backtest/BacktestQueue'
import { BacktestTabs } from '@/components/backtest/BacktestTabs'
import { BacktestProgress } from '@/components/backtest/BacktestProgress'
import { BacktestStatsCard } from '@/components/backtest/BacktestStats'
import { EquityChart } from '@/components/backtest/EquityChart'
import { DecisionsCard } from '@/components/ai/DecisionsCard'
import { PageLayout } from '@/components/layout/PageLayout'
import { Kpi, PageSummary } from '@/components/layout/PageSummary'
import { Card } from '@/components/ui/Card'
import { PairTradesCard } from '@/components/ui/PairTradesCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { usePolling } from '@/hooks/usePolling'
import { hasStats, isActive } from '@/lib/backtest'
import { fm, gainColor, signed } from '@/lib/format'
import { useBacktestStore } from '@/stores/backtestStore'

const BT_POLL_MS = 2000

/** Page annexe du Bot IA : rejoue le modèle et ses garde-fous sur des bougies passées, sans ordre réel. Accessible depuis la section « Trading IA » du menu ; un onglet par essai. */
export function BacktestPage() {
  const refresh = useBacktestStore((s) => s.refresh)
  const status = useBacktestStore((s) => s.status)
  const viewing = useBacktestStore((s) => s.viewing)
  usePolling(refresh, BT_POLL_MS)

  const current = status?.current ?? null
  const loaded = !!status
  const latestId = status?.history[0]?.id          // l'essai le plus récent (l'historique est du plus récent au plus ancien)
  // sans essai courant (serveur redémarré), on ouvre directement le dernier essai gardé
  useEffect(() => {
    if (loaded && !current && !viewing && latestId) void useBacktestStore.getState().open(latestId)
  }, [loaded, current, viewing, latestId])
  const run = viewing ?? current
  const busy = !!current && isActive(current.status)
  const stats = run && hasStats(run.stats) ? run.stats : null

  return (
    <PageLayout
      left={
        <>
          <PageSummary>
            <Kpi bare label="Statut">
              <StatusBadge running={busy} paused={current?.status === 'paused'} />
            </Kpi>
            <Kpi label="Étapes" tip="Analyses du modèle faites sur le total prévu pour l'essai affiché.">
              <b>{run && run.progress.steps ? `${run.progress.step}/${run.progress.steps}` : '–'}</b>
            </Kpi>
            <Kpi label="Rendement" tip="Variation de l'équité de l’Autopilot sur la période rejouée.">
              <Text as="b" color={stats ? gainColor(stats.return_pct) : undefined}>{stats ? `${signed(stats.return_pct)} %` : '–'}</Text>
            </Kpi>
            <Kpi label="Buy & hold" tip="Rendement d'un simple achat conservé, sur les mêmes paires et la même période.">
              <Text as="b" color={stats ? gainColor(stats.hold_pct) : undefined}>{stats ? `${signed(stats.hold_pct)} %` : '–'}</Text>
            </Kpi>
            <Kpi label="Trades" tip="Positions clos pendant la période."><b>{stats ? stats.trades : '–'}</b></Kpi>
            <Kpi label="Drawdown" tip="Pire baisse de l'équité depuis un sommet."><b>{stats ? `${fm(stats.max_drawdown_pct)} %` : '–'}</b></Kpi>
          </PageSummary>
          <BacktestForm busy={busy} paused={current?.status === 'paused'} />
          <BacktestQueue />
          <BacktestTabs />
        </>
      }
      right={
        <>
          {!run && <Card id="bt-empty" title="Aucun backtest" icon={Info}>Aucun backtest pour le moment : règle les paramètres à gauche puis lance un backtest. Le modèle choisi rejoue la période, bougie après bougie, avec les vrais garde-fous de l’Autopilot.</Card>}
          {run && <BacktestProgress run={run} />}
          {stats && run && <BacktestStatsCard s={stats} maxPositions={run.params.max_positions} />}
          {run && run.equity.length > 0 && <EquityChart runId={run.id} equity={run.equity} />}
          {run && <PairTradesCard id="bt-trades" trades={[...run.trades].reverse().slice(0, 100)} />}
          {run && <DecisionsCard id="bt-decisions" decisions={[...run.decisions].reverse().slice(0, 40)} exchangeUrl={(d) => (d.exchange != null ? `/api/backtest/${run.id}/exchange/${d.exchange}` : null)} />}
        </>
      }
    />
  )
}
