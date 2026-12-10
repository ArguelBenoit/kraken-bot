import { Table } from '@chakra-ui/react'
import { useMemo, useRef } from 'react'
import { Button } from '@/components/ui/Button'
import { DataTable } from '@/components/ui/DataTable'
import { Tip } from '@/components/ui/Tip'
import { useMaxRowsHeight } from '@/hooks/useMaxRowsHeight'
import { MARKET_VISIBLE_ROWS } from '@/lib/constants'
import { fm, fmPrice, gainColor, signed } from '@/lib/format'
import { bollingerTone, rsiTone, sortScan } from '@/lib/scan'
import { MARKET_TIPS } from '@/lib/tips'
import type { ScanRow } from '@/lib/types'
import { useMarketStore } from '@/stores/marketStore'

const COLUMNS = ['Paire', 'Prix', '24h', 'Volume 24h', 'Volatilité', 'RSI', 'Tendance', 'Bollinger'] as const

/** Couleur d'un signal (`ok` / `ko`), neutre sinon. */
const toneColor = (tone: unknown) => (tone === 'ok' || tone === 'ko' ? tone : undefined)

/** Cellule « Tendance » : flèche et écart EMA20 / EMA50, « croisement » mis en avant. */
function TrendCell({ row }: { row: ScanRow }) {
  if (row.trend_gap == null) return <Table.Cell color="fg.muted">–</Table.Cell>
  const up = row.trend_gap > 0
  return (
    <Table.Cell color={up ? 'ok' : 'ko'}>
      {up ? '↑' : '↓'} {signed(row.trend_gap)}%{row.trend_cross && <b> croisement</b>}
    </Table.Cell>
  )
}

interface Props {
  tradeLabel: string
  onTrade: (pair: string) => void
  onSelect?: (pair: string) => void
}

/** Tableau du marché : une ligne par paire, triée par RSI croissant ; cliquer une ligne affiche son graphique. Les 8 premières lignes sont visibles, le reste défile. */
export function ScanTable({ tradeLabel, onTrade, onSelect }: Props) {
  const rows = useMarketStore((s) => s.rows)
  const selected = useMarketStore((s) => s.chart?.pair)
  const { selectPair } = useMarketStore.getState()
  const sorted = useMemo(() => sortScan(rows), [rows])
  const wrap = useRef<HTMLDivElement>(null)
  const maxHeight = useMaxRowsHeight(wrap, MARKET_VISIBLE_ROWS, sorted)

  const pick = (pair: string) => {
    selectPair(pair)
    onSelect?.(pair)
  }

  const head = (
    <>
      {COLUMNS.map((c) => <Table.ColumnHeader key={c}>{c}<Tip text={MARKET_TIPS[c]} right={c === 'Bollinger'} /></Table.ColumnHeader>)}
      <Table.ColumnHeader />
    </>
  )
  return (
    <DataTable ref={wrap} maxH={maxHeight ? `${maxHeight}px` : undefined} head={head}>
      {sorted.length === 0 && (
        <Table.Row><Table.Cell colSpan={9} color="fg.muted">Chargement…</Table.Cell></Table.Row>
      )}
      {sorted.map((x) =>
        x.error ? (
          <Table.Row key={x.pair}><Table.Cell>{x.label}</Table.Cell><Table.Cell colSpan={8} color="fg.muted">indisponible</Table.Cell></Table.Row>
        ) : (
          <Table.Row key={x.pair} cursor="pointer" onClick={() => pick(x.pair)}
            css={selected === x.pair ? { '& td': { bg: 'selected' }, '& td:first-of-type': { boxShadow: 'inset 3px 0 0 var(--chakra-colors-primary-500)' } } : undefined}>
            <Table.Cell><b>{x.label}</b></Table.Cell>
            <Table.Cell>{fmPrice(x.price)}</Table.Cell>
            <Table.Cell color={gainColor(x.chg24 ?? 0)}>{signed(x.chg24 ?? 0)}%</Table.Cell>
            <Table.Cell>{fm(x.vol24, 0)}</Table.Cell>
            <Table.Cell>{fm(x.volat)}%</Table.Cell>
            <Table.Cell color={toneColor(rsiTone(x))}>{fm(x.rsi, 1)}</Table.Cell>
            <TrendCell row={x} />
            <Table.Cell color={toneColor(bollingerTone(x))}>{fm(x.pctb)}</Table.Cell>
            <Table.Cell>
              <Button variant="sec" size="xs" onClick={(e) => { e.stopPropagation(); onTrade(x.pair) }}>{tradeLabel}</Button>
            </Table.Cell>
          </Table.Row>
        ),
      )}
    </DataTable>
  )
}
