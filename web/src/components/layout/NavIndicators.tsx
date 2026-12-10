import { Box, Flex } from '@chakra-ui/react'
import { Play, Square, Zap } from 'lucide-react'
import type { ActivityView } from '@/lib/activity'

const TONES: Record<ActivityView['tone'], string> = { up: 'ok', down: 'ko', flat: 'warn', unknown: '#6b6b60' }

/** Pastilles de bout de ligne : ⚡ = au moins un ordre (vert / rouge / orange selon les gains et pertes) ; ▶ vert = le bot tourne, ■ gris = il est arrêté. */
export function NavIndicators({ view }: { view: ActivityView }) {
  return (
    <Flex as="span" ml="auto" align="center" gap="2" aria-hidden>
      {view.orders > 0 && <Box as="span" color={TONES[view.tone]} filter="drop-shadow(0 0 4px currentColor)"><Zap size={15} fill="currentColor" /></Box>}
      {view.running === true && <Box as="span" color="ok"><Play size={15} fill="currentColor" /></Box>}
      {view.running === false && <Box as="span" color="#5a5a50"><Square size={14} fill="currentColor" /></Box>}
    </Flex>
  )
}
