import { Box, Portal, Tooltip } from '@chakra-ui/react'
import type { ReactElement, ReactNode } from 'react'
import { EDGE } from '@/theme/styles'

interface BubbleProps {
  content: ReactNode
  placement?: 'top' | 'bottom-start' | 'bottom-end' | 'right' | 'right-end'
  children: ReactElement
}

/** Infobulle du thème autour d'un élément quelconque (survol ou focus clavier), rendue hors de la carte. */
export function Bubble({ content, placement = 'bottom-start', children }: BubbleProps) {
  return (
    <Tooltip.Root openDelay={80} closeDelay={80} closeOnClick={false} positioning={{ placement }} lazyMount unmountOnExit>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Portal>
        <Tooltip.Positioner>
          <Tooltip.Content css={EDGE} maxW="320px" px="3" py="2" fontSize="xs" fontWeight="normal" lineHeight="1.5" whiteSpace="pre-line">
            {content}
          </Tooltip.Content>
        </Tooltip.Positioner>
      </Portal>
    </Tooltip.Root>
  )
}

/** Pastille « ? » avec infobulle. */
export function Tip({ text, right = false }: { text?: string; right?: boolean }) {
  if (!text) return null
  return (
    <Bubble content={text} placement={right ? 'bottom-end' : 'bottom-start'}>
      <Box
        as="span" tabIndex={0} display="inline-block" w="4" h="4" lineHeight="14px" textAlign="center" ml="1.5" verticalAlign="middle" flexShrink={0}
        borderWidth="1px" borderColor="border.emphasized" bg="rgba(255, 255, 255, 0.24)" borderRadius="l1" color="fg" fontSize="2xs" fontWeight="bold" letterSpacing="normal" cursor="help"
        textTransform="none" onClick={(e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation() }}
      >
        ?
      </Box>
    </Bubble>
  )
}
