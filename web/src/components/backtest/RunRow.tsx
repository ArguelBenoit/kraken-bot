import { Flex, IconButton, chakra } from '@chakra-ui/react'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'

interface Props {
  selected?: boolean
  title?: string
  /** Absent : la ligne n'est pas cliquable. */
  onOpen?: () => void
  /** Absent : pas de croix. */
  onRemove?: () => void
  removeLabel: string
  children: ReactNode
}

/** Ligne d'un essai (gardé ou en file d'attente) : son résumé sur une ligne et une croix pour le retirer. */
export function RunRow({ selected, title, onOpen, onRemove, removeLabel, children }: Props) {
  return (
    <Flex align="center" borderWidth="1px" borderColor={selected ? 'primary' : 'border'} borderRadius="l2" bg={selected ? 'selected' : 'bg.card'} fontSize="xs">
      <chakra.button type="button" flex="1" minW="0" px="2.5" py="1.5" textAlign="left" truncate cursor="pointer" _hover={{ color: 'primary' }} title={title} onClick={onOpen}>
        {children}
      </chakra.button>
      {onRemove && <IconButton type="button" size="2xs" variant="ghost" color="fg.muted" mr="1" aria-label={removeLabel} title={removeLabel} onClick={onRemove}><X /></IconButton>}
    </Flex>
  )
}
