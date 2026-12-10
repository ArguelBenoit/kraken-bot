import { Flex, Grid } from '@chakra-ui/react'
import type { ReactNode } from 'react'

/** Colonne de cartes empilées. */
export function Column({ children }: { children: ReactNode }) {
  return <Flex direction="column" gap="3.5" minW="0">{children}</Flex>
}

/** Contenu d'une page : colonne étroite à gauche (indicateurs, réglages), colonne large à droite. */
export function PageLayout({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <Grid as="main" templateColumns="minmax(0, 480px) minmax(0, 1fr)" gap="3.5" alignItems="start" maxW="1700px" mx="auto">
      <Column>{left}</Column>
      <Column>{right}</Column>
    </Grid>
  )
}
