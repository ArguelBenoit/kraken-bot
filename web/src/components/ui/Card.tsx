import { Card as ChakraCard, Flex, IconButton } from '@chakra-ui/react'
import { ChevronDown, ChevronUp, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { GLASS, GRAD_TEXT } from '@/theme/styles'

const KEY = 'collapsedCards'

/** Cartes repliées, mémorisées dans le navigateur (préférence d'affichage propre à ce poste). */
function readCollapsed(): string[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { return [] }
}

function writeCollapsed(id: string, collapsed: boolean) {
  try {
    const rest = readCollapsed().filter((x) => x !== id)
    localStorage.setItem(KEY, JSON.stringify(collapsed ? [...rest, id] : rest))
  } catch { /* stockage indisponible : l'état n'est simplement pas mémorisé */ }
}

interface Props {
  title: string
  icon: LucideIcon
  /** Contenu aligné à droite du titre (boutons, sélecteurs…). */
  actions?: ReactNode
  /** Surcharges du cadre (bordure et fond d'un trade en cours…). */
  rootProps?: ChakraCard.RootProps
  /** Rend la carte repliable (clic sur la ligne de titre) ; l'identifiant sert à mémoriser son état, ouverte par défaut. */
  id?: string
  children: ReactNode
}

/** Carte standard : titre avec icône (et actions à droite) puis contenu ; repliable (clic sur tout l'en-tête) si elle a un `id`. */
export function Card({ title, icon: Icon, actions, rootProps, id, children }: Props) {
  const [collapsed, setCollapsed] = useState(() => (id ? readCollapsed().includes(id) : false))
  const toggle = () => { if (id) { setCollapsed(!collapsed); writeCollapsed(id, !collapsed) } }
  const Chevron = collapsed ? ChevronDown : ChevronUp
  return (
    <ChakraCard.Root css={GLASS} minW="0" {...rootProps}>
      <ChakraCard.Header
        flexDirection="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="2" p="4" pb={collapsed ? '4' : '3'}
        cursor={id ? 'pointer' : undefined} userSelect={id ? 'none' : undefined} onClick={id ? toggle : undefined}
      >
        <ChakraCard.Title display="flex" alignItems="center" gap="2" fontSize="xs" fontWeight="bold" textTransform="uppercase" letterSpacing="0.12em" color="primary">
          <Icon size={15} />
          <Flex as="span" css={GRAD_TEXT}>{title}</Flex>
        </ChakraCard.Title>
        <Flex align="center" gap="2">
          {/* les contrôles de la carte ne la replient pas */}
          {!collapsed && actions && <Flex align="center" gap="2" cursor="auto" onClick={(e) => e.stopPropagation()}>{actions}</Flex>}
          {id && (
            // son clic remonte à l'en-tête, qui replie la carte
            <IconButton type="button" size="2xs" variant="ghost" colorPalette="primary" aria-expanded={!collapsed} aria-label={collapsed ? 'Déplier' : 'Replier'}>
              <Chevron />
            </IconButton>
          )}
        </Flex>
      </ChakraCard.Header>
      {!collapsed && <ChakraCard.Body px="4" pb="4" pt="0" display="block">{children}</ChakraCard.Body>}
    </ChakraCard.Root>
  )
}
