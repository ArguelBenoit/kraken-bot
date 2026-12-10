import { Box, Grid, Heading } from '@chakra-ui/react'
import type { Block } from '@/lib/learn/lessons'
import { ExploreWidget } from './ExploreWidget'
import { Prose, Steps } from './parts'
import { RichText } from './RichText'
import { RiskWidget } from './RiskWidget'

const CALLOUT_ICON = { tip: '💡', warn: '⚠', key: '★' } as const
const CALLOUT_TONE = { tip: 'ok', warn: 'ko', key: 'primary' } as const

/** Deux encadrés côte à côte : un favorable (vert), un défavorable (rouge). */
function Rules({ left, right }: { left: { title: string; items: string[] }; right: { title: string; items: string[] } }) {
  return (
    <Grid templateColumns="1fr 1fr" gap="3" my="3">
      {[{ ...left, tone: 'ok' }, { ...right, tone: 'ko' }].map((r) => (
        <Box key={r.title} borderWidth="1px" borderTopWidth="3px" borderColor="border" borderTopColor={r.tone} borderRadius="l3" bg="bg.inset" px="3.5" py="2.5">
          <Heading as="h4" mb="1.5" fontSize="xs" textTransform="uppercase" letterSpacing="0.08em" color={r.tone}>{r.title}</Heading>
          <ul>{r.items.map((x, j) => <li key={j}><RichText text={x} /></li>)}</ul>
        </Box>
      ))}
    </Grid>
  )
}

/** Affiche les blocs d'une leçon (texte, listes, règles d'achat/vente, exemples, widgets interactifs…). */
export function LessonBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <Prose>
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'p': return <p key={i}><RichText text={b.text} /></p>
          case 'h': return <h3 key={i}>{b.text}</h3>
          case 'list': return <ul key={i}>{b.items.map((x, j) => <li key={j}><RichText text={x} /></li>)}</ul>
          case 'steps': return <Steps key={i} items={b.items.map((x, j) => <RichText key={j} text={x} />)} />
          case 'example': return (
            <Box key={i} my="3" px="3.5" py="2.5" borderWidth="1px" borderStyle="dashed" borderColor="border.emphasized" borderRadius="l3">
              <Box fontSize="xs" textTransform="uppercase" letterSpacing="0.1em" color="fg.muted" mb="1">Exemple</Box>
              <RichText text={b.text} />
            </Box>
          )
          case 'callout': return (
            <Box key={i} my="3.5" px="3.5" py="2.5" borderWidth="1px" borderLeftWidth="4px" borderColor="border" borderLeftColor={CALLOUT_TONE[b.tone]} borderRadius="l3" bg="bg.inset">
              <Box fontSize="xs" fontWeight="bold" textTransform="uppercase" letterSpacing="0.08em" color={CALLOUT_TONE[b.tone]} mb="1">{CALLOUT_ICON[b.tone]} {b.title}</Box>
              <RichText text={b.text} />
            </Box>
          )
          case 'rules': return <Rules key={i} left={{ title: 'Quand acheter', items: b.buy }} right={{ title: 'Quand vendre', items: b.sell }} />
          case 'pros': return <Rules key={i} left={{ title: 'Quand ça marche', items: b.good }} right={{ title: 'Quand ça rate', items: b.bad }} />
          case 'widget': return b.id === 'explore' ? <ExploreWidget key={i} /> : <RiskWidget key={i} />
        }
      })}
    </Prose>
  )
}
