import { Progress, Table, Text } from '@chakra-ui/react'
import { Hourglass } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { Warn } from '@/components/ui/Text'
import { AGGR_LABEL, BT_LABEL, isActive, marketLabel } from '@/lib/backtest'
import type { BtRun } from '@/lib/types'
import { useBacktestStore } from '@/stores/backtestStore'

const EMPTY: never[] = []

/** Protections du capital actives d'un essai, séparés par des points ; « aucun » si rien n'est réglé. */
function stability(p: BtRun['params']): string {
  const on = [
    p.trend_filter && 'filtre de tendance',
    p.max_same_side != null && `${p.max_same_side} max par sens`,
    p.max_drawdown_pct != null && `disjoncteur ${p.max_drawdown_pct} %${p.drawdown_days == null ? "" : ` sur ${p.drawdown_days} j`}`,
    p.cooldown_hours != null && `délai après stop ${p.cooldown_hours} h`,
    p.temperature != null && `température ${p.temperature}`,
  ].filter(Boolean)
  return on.length ? on.join(' · ') : 'aucun'
}

/** État de l'essai affiché : barre de progression pendant le calcul, motif d'un arrêt anticipé ou d'une erreur. */
export function BacktestProgress({ run }: { run: BtRun }) {
  const { progress: p, status } = run
  const scenarios = useBacktestStore((s) => s.status?.options.scenarios)
  const active = isActive(status)
  const percent = p.steps ? Math.min(100, (p.step / p.steps) * 100) : 0
  return (
    <Card id="bt-progress" title={`Essai ${run.id} · ${BT_LABEL[status]}`} icon={Hourglass}>
      {active && (
        <>
          <Progress.Root value={percent} size="sm" mb="2">
            <Progress.Track><Progress.Range bgImage="var(--grad-text)" /></Progress.Track>
          </Progress.Root>
          <Text color="fg.muted" mb="2">
            {status === 'loading' ? 'Téléchargement des bougies…' : `${status === 'paused' ? 'En pause à l’analyse' : 'Analyse'} ${p.step} / ${p.steps} · date simulée ${p.at || '–'} · ${p.calls} appel(s) au modèle`}
          </Text>
        </>
      )}
      <DataTable>
        {[
          ['Modèle', run.params.model],
          ['Agressivité', AGGR_LABEL[run.params.aggressiveness]],
          ['Trades max · shorts', `${run.params.max_positions} · ${run.params.allow_short ? 'oui' : 'non'}`],
          ['Paires', run.params.pairs.length],
          ['Période', `${run.params.days} j en bougies de ${run.params.timeframe} min`],
          ['Marché', marketLabel(run.params.end, scenarios ?? EMPTY)],
          ['Protection', stability(run.params)],
          ['Lancé le', run.started + (run.seconds != null ? ` · ${run.seconds} s` : '')],
        ].map(([label, value]) => (
          <Table.Row key={label}>
            <Table.Cell width="1%" whiteSpace="nowrap" color="fg.muted" pr="6!">{label}</Table.Cell>
            <Table.Cell>{value}</Table.Cell>
          </Table.Row>
        ))}
      </DataTable>
      {status === 'stopped' && <Warn>Arrêt anticipé : {run.error}. Le résultat ci-dessous porte sur la période déjà rejouée.</Warn>}
      {status === 'error' && <Warn danger>Échec : {run.error}</Warn>}
      {status === 'cancelled' && <Warn>Annulé : le résultat ci-dessous porte sur la période déjà rejouée.</Warn>}
    </Card>
  )
}
