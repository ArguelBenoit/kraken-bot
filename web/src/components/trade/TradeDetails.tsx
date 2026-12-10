import { Flex, HoverCard, IconButton, Portal, Separator, Text } from '@chakra-ui/react'
import { Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { EDGE } from '@/theme/styles'

/** Une ligne de détail : libellé et valeur ; `null` = ligne absente ; `'-'` comme libellé = séparateur. */
export type DetailRow = [label: string, value: ReactNode] | null

/** Icône « i » en haut à droite d'un trade en cours : au survol (ou au focus clavier), toutes les valeurs de la position en détail. */
export function TradeDetails({ rows }: { rows: DetailRow[] }) {
  return (
    <HoverCard.Root openDelay={80} closeDelay={150} positioning={{ placement: 'bottom-end' }} lazyMount unmountOnExit>
      <HoverCard.Trigger asChild>
        <IconButton type="button" size="2xs" variant="ghost" color="fg.muted" cursor="help" aria-label="Détails du trade"><Info /></IconButton>
      </HoverCard.Trigger>
      <Portal>
        <HoverCard.Positioner>
          <HoverCard.Content css={EDGE} w="380px" px="3" py="2.5" fontSize="xs">
            {rows.map((r, i) =>
              r == null ? null : r[0] === '-' ? <Separator key={i} my="1.5" /> : (
                <Flex key={i} justify="space-between" gap="3.5" py="0.5">
                  <Text as="span" color="fg.muted">{r[0]}</Text>
                  <Text as="b" textAlign="right">{r[1]}</Text>
                </Flex>
              ))}
          </HoverCard.Content>
        </HoverCard.Positioner>
      </Portal>
    </HoverCard.Root>
  )
}
