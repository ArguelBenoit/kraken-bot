import { Flex, Separator } from '@chakra-ui/react'
import type { ReactNode } from 'react'

/** Petit titre de section du menu, encadré de deux filets. */
export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <Flex align="center" gap="2.5" fontSize="2xs" textTransform="uppercase" letterSpacing="0.14em" color="fg.muted">
      <Separator flex="1" />
      {children}
      <Separator flex="1" />
    </Flex>
  )
}
