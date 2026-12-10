import { Table } from '@chakra-ui/react'
import type { ReactNode, Ref } from 'react'

interface Props {
  /** Cellules d'en-tête (`Table.ColumnHeader`) ; absent : tableau sans en-tête. */
  head?: ReactNode
  /** Hauteur au-delà de laquelle le tableau défile, en-tête collé. */
  maxH?: string
  ref?: Ref<HTMLDivElement>
  /** Lignes (`Table.Row`). */
  children: ReactNode
}

/** Tableau compact du thème, sur fond transparent. */
export function DataTable({ head, maxH, ref, children }: Props) {
  return (
    <Table.ScrollArea ref={ref} maxH={maxH} overflowY={maxH ? 'auto' : undefined}>
      <Table.Root size="sm" stickyHeader={!!maxH} fontSize="xs" css={{ '& tr': { bg: 'transparent' }, '& tbody tr:hover': { bg: 'hover' } }}>
        {head && (
          <Table.Header>
            <Table.Row css={{ '& th': { bg: maxH ? 'bg.panel' : 'transparent', color: 'fg.muted', fontWeight: 500, textTransform: 'uppercase', fontSize: '2xs', letterSpacing: '0.05em', px: '1.5' } }}>
              {head}
            </Table.Row>
          </Table.Header>
        )}
        <Table.Body css={{ '& td': { px: '1.5', py: '1.5' } }}>{children}</Table.Body>
      </Table.Root>
    </Table.ScrollArea>
  )
}
