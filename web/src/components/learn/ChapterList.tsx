import { Box, chakra, Text } from '@chakra-ui/react'
import { Link } from 'react-router-dom'
import { LESSONS, MODULES } from '@/lib/learn/lessons'
import { isValidated } from '@/lib/learn/trials'
import { useLearnStore } from '@/stores/learnStore'
import { Tick } from './parts'

const LessonLink = chakra(Link)

/** Table des matières : tous les chapitres par module, avec leur état. Cliquer ouvre le chapitre à sa première étape. */
export function ChapterList({ current, onPick }: { current?: string; onPick?: () => void }) {
  const done = useLearnStore((s) => s.lessonsDone)
  const trials = useLearnStore((s) => s.trials)
  return (
    <div>
      {MODULES.map((m) => (
        <Box key={m.id}>
          <Text mt="3" mb="1" fontSize="xs" textTransform="uppercase" letterSpacing="0.1em" color="fg.muted">{m.title}</Text>
          {LESSONS.filter((l) => l.module === m.id).map((l) => {
            const validated = l.method ? isValidated(trials[l.method]) : false
            const active = current === l.id
            return (
              <LessonLink key={l.id} to={`/learn/${l.id}/1`} onClick={onPick} display="flex" alignItems="center" gap="2" px="2" py="1.5"
                borderLeftWidth="3px" borderColor={active ? 'primary' : 'transparent'} color={active ? 'primary' : 'fg'} _hover={{ bg: 'hover' }}
                bgImage={active ? 'linear-gradient(90deg, var(--chakra-colors-selected), transparent)' : undefined}>
                <Tick done={!!done[l.id]} round />
                <span>{l.title}</span>
                {validated && <Text as="span" fontSize="xs" color="ok">épreuve ✔</Text>}
                <Text as="span" ml="auto" fontSize="xs" color="fg.muted" whiteSpace="nowrap">{l.minutes} min</Text>
              </LessonLink>
            )
          })}
        </Box>
      ))}
    </div>
  )
}
