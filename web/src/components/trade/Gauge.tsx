import { Box } from '@chakra-ui/react'
import type { ReactNode } from 'react'
import { Tip } from '@/components/ui/Tip'
import type { OpenTradeView } from '@/lib/trade'

/** Position d'une étiquette au-dessus ou au-dessous de la barre : centrée sur le repère, ou collée à un bord aux extrémités. */
const labelAt = (pos: number) => (pos < 12 ? { left: '0' } : pos > 88 ? { right: '0' } : { left: `${pos}%`, transform: 'translateX(-50%)' })

interface Props {
  v: OpenTradeView
  /** Texte au-dessus du repère du prix actuel. */
  price: ReactNode
  /** Texte sous le repère de l'entrée, et son explication. */
  entry: ReactNode
  entryTip: string
}

/** Barre stop → objectif, avec les repères de l'entrée et du prix actuel. */
export function Gauge({ v, price, entry, entryTip }: Props) {
  const { gauge: g } = v
  return (
    <Box position="relative" mt="2" mb="1.5" pt="5" pb="6" fontSize="xs" fontWeight="bold">
      <Box position="absolute" top="0" color="primary" whiteSpace="nowrap" {...labelAt(g.pos)}>{price}</Box>
      <Box position="relative" h="3.5" borderWidth="1px" borderColor="border" borderRadius="l1" bgImage="linear-gradient(90deg, #3a1414, var(--chakra-colors-bg-inset) 50%, #133a22)">
        <Box position="absolute" top="0" bottom="0" left={`${g.fillLeft}%`} w={`${g.fillWidth}%`} bg={g.positive ? '#4ade9f66' : '#ff6b8b66'} />
        <Box position="absolute" top="-3px" bottom="-3px" w="2px" bg="fg" left={`${g.entry}%`} />
        <Box position="absolute" top="-4px" bottom="-4px" w="4px" ml="-2px" bg="primary" borderRadius="full" left={`${g.pos}%`} />
      </Box>
      <Box position="absolute" bottom="0" whiteSpace="nowrap" {...labelAt(g.entry)}>{entry}<Tip text={entryTip} /></Box>
    </Box>
  )
}
