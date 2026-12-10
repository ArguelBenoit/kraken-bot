import { Card, Flex, Text } from '@chakra-ui/react'
import type { ReactNode } from 'react'
import { Tip } from '@/components/ui/Tip'
import { GLASS } from '@/theme/styles'

/** Bloc des indicateurs de la page, en tête de la colonne de gauche : un indicateur par ligne, sur fond dégradé. */
export function PageSummary({ children }: { children: ReactNode }) {
  return (
    // sur ce fond coloré, le texte secondaire et les bordures sont éclaircis pour rester lisibles
    <Card.Root css={{ ...GLASS, '--chakra-colors-fg-muted': '#aab4da', '--chakra-colors-border': 'rgba(255,255,255,0.24)' }} borderWidth="0" bgImage="var(--highlight)">
      <Card.Body p="4" gap="2">{children}</Card.Body>
    </Card.Root>
  )
}

interface KpiProps {
  label: string
  tip?: string
  hidden?: boolean
  /** Sans libellé : seulement la valeur (ou le contrôle) suivie de sa pastille d'aide. */
  bare?: boolean
  children: ReactNode
}

/** Deux indicateurs sur la même ligne : le premier à gauche, le second en bout de ligne. */
export function KpiRow({ children }: { children: ReactNode }) {
  return <Flex align="center" justify="space-between" gap="2.5">{children}</Flex>
}

/** Un indicateur du bloc : libellé + infobulle à gauche et valeur à droite, ou (`bare`) seulement la valeur et son aide. */
export function Kpi({ label, tip, hidden, bare, children }: KpiProps) {
  if (hidden) return null
  if (bare)
    return (
      <Flex align="center" gap="1" role="group" aria-label={label}>
        {children}
        <Tip text={tip} />
      </Flex>
    )
  return (
    <Flex align="center" justify="space-between" gap="2.5">
      <Text as="small" color="fg.muted" fontSize="xs">
        {label}
        <Tip text={tip} />
      </Text>
      <Flex fontSize="md" textAlign="right">{children}</Flex>
    </Flex>
  )
}
