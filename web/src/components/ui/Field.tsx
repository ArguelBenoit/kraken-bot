import { Field as ChakraField, Flex } from '@chakra-ui/react'
import type { ReactNode } from 'react'
import { Tip } from './Tip'

interface Props {
  label: string
  tip?: string
  /** Libellé au-dessus du contrôle plutôt qu'à gauche. */
  block?: boolean
  children: ReactNode
}

/** Libellé + contrôle sur une ligne, avec pastille d'aide optionnelle. */
export function Field({ label, tip, block, children }: Props) {
  return (
    <ChakraField.Root display="flex" flexDirection={block ? 'column' : 'row'} alignItems={block ? 'stretch' : 'center'} justifyContent="space-between" gap="2" my="1.5" minW="0">
      <ChakraField.Label color="fg.muted" fontWeight="normal" display="block" m="0">
        {label}
        <Tip text={tip} />
      </ChakraField.Label>
      {children}
    </ChakraField.Root>
  )
}

/** Ligne libellé / valeur ou groupe de boutons (même alignement qu'un champ, sans contrôle de saisie). */
export function Line({ label, tip, children }: { label: string; tip?: string; children: ReactNode }) {
  return (
    <Flex align="center" justify="space-between" gap="2" my="1.5">
      <Flex as="span" align="center" color="fg.muted">{label}<Tip text={tip} /></Flex>
      {children}
    </Flex>
  )
}

/** Plusieurs champs côte à côte. */
export function Fields({ children }: { children: ReactNode }) {
  return <Flex gap="3" css={{ '& > *': { flex: 1 } }}>{children}</Flex>
}
