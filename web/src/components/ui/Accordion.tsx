import { Box, Collapsible, Flex, chakra } from '@chakra-ui/react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Tip } from './Tip'

const KEY = 'accordions'

/** États ouvert/fermé mémorisés dans le navigateur (préférence d'affichage, propre à ce poste) ; fermé par défaut. */
function readOpen(id: string): boolean {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}')[id] === true } catch { return false }
}

function writeOpen(id: string, open: boolean) {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    localStorage.setItem(KEY, JSON.stringify({ ...all, [id]: open }))
  } catch { /* stockage indisponible : l'état n'est simplement pas mémorisé */ }
}

interface Props {
  /** Identifie le groupe pour mémoriser son état d'une visite à l'autre. */
  id: string
  title: ReactNode
  tip?: string
  /** Boutons à droite de l'en-tête (un clic dessus ne replie pas). */
  actions?: ReactNode
  /** Sans cadre ni marge (quand le parent en a déjà un). */
  bare?: boolean
  children: ReactNode
}

/** Groupe repliable, fermé par défaut ; tout l'en-tête est cliquable. */
export function Accordion({ id, title, tip, actions, bare, children }: Props) {
  const [open, setOpen] = useState(() => readOpen(id))
  const toggle = () => { setOpen(!open); writeOpen(id, !open) }
  const Chevron = open ? ChevronDown : ChevronRight
  return (
    <Collapsible.Root open={open} borderWidth={bare ? '0' : '1px'} borderColor="border" borderRadius="l3" my={bare ? '0' : '2'}>
      <Flex align="center" gap="2" px={bare ? '0' : '3'} py={bare ? '0' : '2'} cursor="pointer" userSelect="none" color="fg.muted" _hover={{ color: 'fg' }} onClick={toggle}>
        <chakra.button type="button" display="flex" alignItems="center" gap="1.5" textAlign="left" cursor="pointer" aria-expanded={open}>
          <Box color="primary"><Chevron size={14} /></Box>
          {title}
        </chakra.button>
        <Tip text={tip} />
        {actions && <Flex flex="1" justify="flex-end" gap="2" cursor="auto" onClick={(e) => e.stopPropagation()}>{actions}</Flex>}
      </Flex>
      <Collapsible.Content>
        <Box px={bare ? '0' : '3'} pb={bare ? '0' : '2'}>{children}</Box>
      </Collapsible.Content>
    </Collapsible.Root>
  )
}
