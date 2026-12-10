import { Text } from '@chakra-ui/react'
import { AiActiveConfig } from '@/components/ai/AiActiveConfig'
import { AiControls } from '@/components/ai/AiControls'
import { AiSettingsCard } from '@/components/ai/AiSettingsCard'
import { DecisionsCard } from '@/components/ai/DecisionsCard'
import { AiOpenTrades } from '@/components/ai/AiOpenTrades'
import { Kpi, KpiRow, PageSummary } from '@/components/layout/PageSummary'
import { PageLayout } from '@/components/layout/PageLayout'
import { RegimeKpi } from '@/components/layout/RegimeKpi'
import { LogCard } from '@/components/ui/LogCard'
import { PairTradesCard } from '@/components/ui/PairTradesCard'
import { ModeSwitch } from '@/components/ui/ModeSwitch'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { usePolling } from '@/hooks/usePolling'
import { POLL_MS } from '@/lib/constants'
import { fm, gainColor, signed } from '@/lib/format'
import { AI_KPI_TIPS } from '@/lib/tips'
import { useAiStore } from '@/stores/aiStore'

const Pnl = ({ v }: { v: number | undefined }) => <Text as="b" color={gainColor(v ?? 0)}>{fm(v)}</Text>

/** Page Autopilot (Bot IA) : Le modèle analyse le marché et gère jusqu'à 10 positions en parallèle. */
export function AutopilotPage() {
  const refresh = useAiStore((s) => s.refresh)
  const status = useAiStore((s) => s.status)
  const setMode = useAiStore((s) => s.setMode)
  usePolling(refresh, POLL_MS)
  const c = status?.config
  const winRate = status?.closed ? (status.wins / status.closed) * 100 : null
  const gainPct = status && c?.budget ? ((status.equity - c.budget) / c.budget) * 100 : null

  return (
    <PageLayout
      left={
        <>
          <PageSummary>
            <KpiRow>
              <Kpi bare label="Statut">
                <StatusBadge running={!!status?.running} runningLabel={status?.reviewing ? 'ANALYSE…' : 'EN COURS'} />
              </Kpi>
              <Kpi bare label="Mode" tip={AI_KPI_TIPS['Mode']}>
                <ModeSwitch mode={c?.mode ?? 'paper'} onChange={(m) => void setMode(m)} />
              </Kpi>
            </KpiRow>
            <RegimeKpi />
            <Kpi label="Positions" tip={AI_KPI_TIPS['Positions']}>
              <b>{status ? `${status.positions.length} / ${c?.max_positions}` : '–'}</b>
            </Kpi>
            <Kpi label="PnL réalisé" tip={AI_KPI_TIPS['PnL réalisé']}><Pnl v={status?.pnl} /></Kpi>
            <Kpi label="PnL du jour" tip={AI_KPI_TIPS['PnL du jour']}><Pnl v={status?.day_pnl} /></Kpi>
            <Kpi label="Trades" tip={AI_KPI_TIPS['Trades']}><b>{status?.closed ?? '–'}</b></Kpi>
            <Kpi label="Réussite" tip={AI_KPI_TIPS['Réussite']}>
              {status?.closed ? <Text as="b" color={gainColor(winRate! - 50)}>{status.wins} / {status.closed} · {fm(winRate, 0)} %</Text> : <b>–</b>}
            </Kpi>
            <Kpi label="Gain total" tip={AI_KPI_TIPS['Gain total']}>{gainPct !== null ? <Text as="b" color={gainColor(gainPct)}>{signed(gainPct)} %</Text> : <b>–</b>}</Kpi>
            <Kpi label="Équité" tip={AI_KPI_TIPS['Équité']}><b>{fm(status?.equity)}</b></Kpi>
            <Kpi label="Appels IA" tip={AI_KPI_TIPS['Appels IA']}>
              <b>{status ? `${status.usage.calls} / ${c?.max_calls_per_day ?? '∞'}` : '–'}</b>
            </Kpi>
            {status && <AiActiveConfig status={status} />}
          </PageSummary>
          {status && <AiControls status={status} />}
          <AiSettingsCard />
        </>
      }
      right={
        <>
          <AiOpenTrades positions={status?.positions ?? []} feePct={c?.fee_pct ?? 0.26} shortFeePct={c?.short_fee_pct ?? 0.26} />
          <PairTradesCard id="ai-trades" trades={status?.trades ?? []} />
          <DecisionsCard id="ai-decisions" decisions={status?.decisions ?? []} exchangeUrl={(d) => (d.exchange ? `/api/exchanges/${d.exchange}` : null)} />
          <LogCard id="ai-log" logs={status?.logs ?? []} />
        </>
      }
    />
  )
}
