/** Briques visuelles du tutoriel : texte de cours, barre d'avancement, case de liste, liste numérotée. */
import { Box, Flex, Progress, type BoxProps } from '@chakra-ui/react'
import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { GRAD_TEXT } from '@/theme/styles'

/** Texte de cours : plus grand et plus aéré que le reste de l'application. */
export function Prose({ css, ...rest }: BoxProps) {
  return (
    <Box fontSize="md" lineHeight="1.7" {...rest}
      css={{
        '& h3': { mt: '5', mb: '2', fontSize: 'sm', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.08em', width: 'fit-content', ...GRAD_TEXT },
        '& p': { mb: '3' },
        '& ul': { mb: '3', pl: '5', listStyleType: 'disc' },
        '& li': { my: '1' },
        '& b': { color: 'white' },
        ...(css as object),
      }}
    />
  )
}

/** Liste d'étapes numérotées. */
export function Steps({ items }: { items: ReactNode[] }) {
  return (
    <Box as="ol" mb="3" listStyleType="none">
      {items.map((x, i) => (
        <Flex as="li" key={i} gap="3.5" py="2" align="flex-start">
          <Flex align="center" justify="center" flexShrink={0} boxSize="7" borderWidth="1px" borderColor="primary" borderRadius="full" color="primary" fontWeight="bold">{i + 1}</Flex>
          <Box>{x}</Box>
        </Flex>
      ))}
    </Box>
  )
}

/** Barre d'avancement (en %). */
export function Bar({ percent }: { percent: number }) {
  return (
    <Progress.Root value={percent} size="sm" colorPalette="ok">
      <Progress.Track><Progress.Range /></Progress.Track>
    </Progress.Root>
  )
}

/** Case d'une liste de validation, cochée en vert. */
export function Tick({ done, round }: { done: boolean; round?: boolean }) {
  return (
    <Flex align="center" justify="center" flexShrink={0} boxSize={round ? '4' : '5'} mt="0.5" borderWidth="2px" borderRadius={round ? 'full' : 'l1'}
      borderColor={done ? 'ok' : 'border.emphasized'} bg={done ? 'ok' : 'transparent'} color="black">
      {done && <Check size={12} strokeWidth={3} />}
    </Flex>
  )
}

/** Ligne d'une liste de validation. */
export function TodoItem({ done, children }: { done: boolean; children: ReactNode }) {
  return (
    <Flex as="li" gap="2.5" align="flex-start" py="2" borderBottomWidth="1px" borderStyle="dashed" borderColor="border" _last={{ borderBottomWidth: '0' }}>
      <Tick done={done} />
      <Box flex="1">{children}</Box>
    </Flex>
  )
}
