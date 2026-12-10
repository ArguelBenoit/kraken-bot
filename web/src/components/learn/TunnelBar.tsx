import { Box, chakra, Flex, Grid, Popover, Portal, Text } from '@chakra-ui/react'
import { GraduationCap, ListTree, RotateCcw } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { ButtonRow, Hint } from '@/components/ui/Text'
import { EDGE, GLASS } from '@/theme/styles'
import { LESSONS, type Lesson } from '@/lib/learn/lessons'
import { progress } from '@/lib/learn/trials'
import type { Step } from '@/lib/learn/tunnel'
import { useLearnStore } from '@/stores/learnStore'
import { confirmAction, toast } from '@/stores/uiStore'
import { ChapterList } from './ChapterList'
import { Passport } from './Passport'

/** Bouton + panneau déroulant, fermé par clic extérieur ou Échap. */
function Drop({ label, icon, side, children }: { label: ReactNode; icon: ReactNode; side: 'left' | 'right'; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <Popover.Root open={open} onOpenChange={(e) => setOpen(e.open)} positioning={{ placement: side === 'left' ? 'bottom-start' : 'bottom-end' }} lazyMount unmountOnExit autoFocus={false}>
      <Popover.Trigger asChild>
        <Button variant="sec">{icon}{label}</Button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content css={EDGE} w="440px" maxH="70vh" overflow="auto" px="3.5" py="3">{children(() => setOpen(false))}</Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  )
}

interface Props {
  lesson: Lesson
  steps: Step[]
  index: number
  onGo: (i: number) => void
}

/** Efface la progression après confirmation. */
async function eraseProgress(reset: () => Promise<void>) {
  const ok = await confirmAction({
    title: 'Effacer ta progression ?', danger: true, confirmLabel: 'Effacer',
    message: 'Les quiz réussis et les épreuves validées seront effacés. Cette action est irréversible.',
  })
  if (!ok) return
  await reset()
  toast.ok('Progression effacée')
}

/** Barre du tunnel : chapitres (aller où on veut / revenir au début), position dans le chapitre, passeport. */
export function TunnelBar({ lesson, steps, index, onGo }: Props) {
  const trials = useLearnStore((s) => s.trials)
  const reset = useLearnStore((s) => s.reset)
  const p = progress(trials)
  const n = LESSONS.findIndex((l) => l.id === lesson.id) + 1

  return (
    <Grid css={GLASS} templateColumns="auto minmax(0, 1fr) auto" gap="4" alignItems="center" px="3.5" py="3" mb="4">
      <Drop side="left" icon={<ListTree />} label="Chapitres">
        {(close) => (
          <>
            <ButtonRow mt="0">
              <Button asChild><Link to={`/learn/${LESSONS[0].id}/1`} onClick={close}><RotateCcw />Reprendre depuis le début</Link></Button>
              <Button asChild variant="sec"><Link to="/learn" onClick={close}>Sommaire</Link></Button>
            </ButtonRow>
            <ChapterList current={lesson.id} onPick={close} />
            <ButtonRow>
              <Button variant="ko" size="xs" onClick={() => void eraseProgress(reset)}>Effacer ma progression</Button>
            </ButtonRow>
          </>
        )}
      </Drop>

      <Box minW="0" textAlign="center">
        <Text fontSize="md" fontWeight="bold" color="white" truncate>{lesson.title}</Text>
        <Text fontSize="xs" color="fg.muted" mt="0.5" truncate>Chapitre {n} / {LESSONS.length} · étape {index + 1} / {steps.length} : {steps[index].title}</Text>
        <Flex gap="1" mt="2">
          {steps.map((s, i) => (
            <chakra.button type="button" key={i} flex="1" h="2" borderRadius="full" cursor="pointer" title={s.title} aria-label={`Étape ${i + 1} : ${s.title}`} aria-current={i === index}
              bg={i <= index ? 'primary' : 'bg.inset'} bgImage={i === index ? 'var(--grad-text)' : undefined} opacity={i < index ? 0.6 : 1}
              _hover={{ opacity: 0.85 }} onClick={() => onGo(i)} />
          ))}
        </Flex>
      </Box>

      <Drop side="right" icon={<GraduationCap />} label={`Passeport ${p.done}/${p.total}`}>
        {() => (
          <>
            <Hint mt="0">Ta mission : valider les 6 épreuves, une par méthode.</Hint>
            <Passport />
          </>
        )}
      </Drop>
    </Grid>
  )
}
