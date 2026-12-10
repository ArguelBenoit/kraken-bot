import { Table, Text } from '@chakra-ui/react'
import { Clock } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { Tip } from '@/components/ui/Tip'
import { fm, fmPrice } from '@/lib/format'
import type { ManualPending } from '@/lib/types'
import { useManualStore } from '@/stores/manualStore'

/** Ordres limites en attente (surveillés par ce programme, pas posés chez Kraken). Masqué s'il n'y en a pas. */
export function PendingOrdersCard({ pending }: { pending: ManualPending[] }) {
  const cancel = useManualStore((s) => s.cancelPending)
  if (!pending.length) return null
  return (
    <Card id="pending" title="Ordres en attente" icon={Clock}>
      <DataTable head={
        <>
          <Table.ColumnHeader>Paire</Table.ColumnHeader>
          <Table.ColumnHeader>Montant<Tip text="Montant réservé pour cet ordre (en paper, retiré du cash tant que l'ordre est en attente)." /></Table.ColumnHeader>
          <Table.ColumnHeader>Déclenche si prix<Tip text="Achat (long) : déclenché quand le prix descend à cette valeur ou en dessous (≤). Short : déclenché quand le prix monte à cette valeur ou au-dessus (≥)." /></Table.ColumnHeader>
          <Table.ColumnHeader>SL / TP<Tip text="Stop loss et take profit appliqués à la position une fois l'achat exécuté." right /></Table.ColumnHeader>
          <Table.ColumnHeader />
        </>
      }>
        {pending.map((o) => (
          <Table.Row key={o.id}>
            <Table.Cell><b>{o.label}</b>{o.side === 'short' && <Text as="b" color="ko"> SHORT ×{o.leverage}</Text>}<Text fontSize="2xs" color="fg.muted">{o.created}</Text></Table.Cell>
            <Table.Cell>{fm(o.size)}</Table.Cell>
            <Table.Cell>{o.side === 'short' ? '≥' : '≤'} {fmPrice(o.limit)}</Table.Cell>
            <Table.Cell>{o.sl ? `${o.side === 'short' ? '+' : '−'}${o.sl}%` : '–'} / {o.tp ? `${o.side === 'short' ? '−' : '+'}${o.tp}%` : '–'}</Table.Cell>
            <Table.Cell><Button size="xs" variant="ko" onClick={() => void cancel(o.id)}>Annuler</Button></Table.Cell>
          </Table.Row>
        ))}
      </DataTable>
    </Card>
  )
}
