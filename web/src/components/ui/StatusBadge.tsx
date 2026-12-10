import { Badge } from '@chakra-ui/react'
import { Circle, Pause, Square } from 'lucide-react'

interface Props {
  running: boolean
  /** Texte quand le bot tourne (« EN COURS » par défaut). */
  runningLabel?: string
  /** En pause : badge orange fixe « EN PAUSE » (prioritaire sur `running`). */
  paused?: boolean
}

/** Badge de statut d'un bot : vert clignotant quand il tourne, orange en pause, rouge quand il est arrêté. */
export function StatusBadge({ running, runningLabel = 'EN COURS', paused = false }: Props) {
  const Icon = paused ? Pause : running ? Circle : Square
  return (
    <Badge variant="solid" size="md" fontWeight="bold" letterSpacing="0.08em" gap="1.5" px="2.5" py="1"
      colorPalette={paused ? 'warn' : running ? 'ok' : 'ko'} animation={running && !paused ? 'pulse' : undefined}>
      <Icon size={10} fill="currentColor" />
      {paused ? 'EN PAUSE' : running ? runningLabel : 'ARRÊTÉ'}
    </Badge>
  )
}
