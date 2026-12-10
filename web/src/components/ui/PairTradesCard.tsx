import { Table, Text } from '@chakra-ui/react'
import { ArrowLeftRight } from 'lucide-react'
import { fmPrice, gainColor, signed } from '@/lib/format'
import type { PairTrade } from '@/lib/types'
import { Card } from './Card'
import { DataTable } from './DataTable'

/** Libellé et couleur d'une ligne : ACHAT / VENTE pour un long, SHORT / RACHAT pour un short (le Bot IA n'a que des longs). */
function describe(t: PairTrade): { label: string; tone: 'ok' | 'ko'; closing: boolean } {
  const closing = t.kind ? t.kind === 'close' : t.side === 'SELL'
  if (t.dir === 'short') return closing ? { label: 'RACHAT', tone: 'ok', closing } : { label: 'SHORT', tone: 'ko', closing }
  return t.side === 'BUY' ? { label: 'ACHAT', tone: 'ok', closing } : { label: 'VENTE', tone: 'ko', closing }
}

/** Historique des trades d'un bot qui gère plusieurs paires (Bot IA, Trading manuel, backtest) ; `id` propre à chaque page pour mémoriser son repli. */
export function PairTradesCard({ id, trades }: { id: string; trades: PairTrade[] }) {
  return (
    <Card id={id} title="Trades" icon={ArrowLeftRight}>
      {trades.length === 0 ? (
        <Text color="fg.muted">Aucun trade dans ce mode.</Text>
      ) : (
        <DataTable maxH="340px" head={['Heure', 'Paire', '', 'Prix', 'PnL', 'Raison'].map((h, i) => <Table.ColumnHeader key={i}>{h}</Table.ColumnHeader>)}>
          {trades.map((t, i) => {
            const d = describe(t)
            return (
              <Table.Row key={`${t.time}-${i}`}>
                <Table.Cell>{t.time}</Table.Cell>
                <Table.Cell>{t.pair}</Table.Cell>
                <Table.Cell color={d.tone}>{d.label}</Table.Cell>
                <Table.Cell>{fmPrice(t.price)}</Table.Cell>
                <Table.Cell color={gainColor(t.pnl)}>{d.closing && signed(t.pnl)}</Table.Cell>
                <Table.Cell color="fg.muted">{t.why}</Table.Cell>
              </Table.Row>
            )
          })}
        </DataTable>
      )}
    </Card>
  )
}
