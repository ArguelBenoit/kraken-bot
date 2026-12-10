import { Popover, Portal, Text, chakra } from '@chakra-ui/react'
import { Fragment, type ReactNode } from 'react'
import { TERMS } from '@/lib/learn/glossary'
import { EDGE } from '@/theme/styles'

/** Mot du glossaire : cliquer affiche sa définition. */
export function Term({ id, children }: { id: string; children?: ReactNode }) {
  const t = TERMS[id]
  if (!t) return <>{children ?? id}</>
  return (
    <Popover.Root positioning={{ placement: 'bottom-start' }} lazyMount unmountOnExit>
      <Popover.Trigger asChild>
        <chakra.button type="button" display="inline" color="primary" borderBottomWidth="1px" borderStyle="dotted" borderColor="primary" cursor="help">{children ?? t.term}</chakra.button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content css={EDGE} w="320px" px="3" py="2.5" fontSize="xs" lineHeight="1.55">
            <Text as="b" display="block" mb="1" color="primary" textTransform="uppercase" letterSpacing="0.06em">{t.term}</Text>
            {t.def}
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  )
}

const TOKEN = /\[\[([a-z-]+)(?:\|([^\]]+))?\]\]|\*\*(.+?)\*\*/g

/** Texte courant : `**gras**` et `[[mot|texte]]` (mot du glossaire cliquable). */
export function RichText({ text }: { text: string }) {
  const out: ReactNode[] = []
  let last = 0
  let k = 0
  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0
    if (at > last) out.push(<Fragment key={k++}>{text.slice(last, at)}</Fragment>)
    out.push(m[1] ? <Term key={k++} id={m[1]}>{m[2]}</Term> : <b key={k++}><RichText text={m[3]} /></b>) // le gras peut contenir un mot du glossaire
    last = at + m[0].length
  }
  if (last < text.length) out.push(<Fragment key={k++}>{text.slice(last)}</Fragment>)
  return <>{out}</>
}
