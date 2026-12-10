import { ArrowLeft, ArrowRight, BookOpen, Flag, MessageCircleQuestion } from 'lucide-react'
import { Box, Flex, Text } from '@chakra-ui/react'
import { useEffect, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ButtonRow, Hint } from '@/components/ui/Text'
import { LESSONS, type Lesson } from '@/lib/learn/lessons'
import { isValidated } from '@/lib/learn/trials'
import type { Step } from '@/lib/learn/tunnel'
import { useLearnStore } from '@/stores/learnStore'
import { Checklist } from './Checklist'
import { LessonBlocks } from './LessonBlocks'
import { Prose } from './parts'
import { PracticeArena } from './PracticeArena'
import { Quiz } from './Quiz'
import { TunnelBar } from './TunnelBar'

interface Props {
  lesson: Lesson
  steps: Step[]
  index: number
}

/** Le cadre fait toute la largeur ; le texte reste dans une colonne lisible, centrée. */
function Measure({ children }: { children: ReactNode }) {
  return <Box maxW="1000px" mx="auto">{children}</Box>
}

/** Un chapitre en « tunnel » : une étape à l'écran, navigation précédent / suivant (flèches du clavier aussi). */
export function Tunnel({ lesson, steps, index }: Props) {
  const nav = useNavigate()
  const done = useLearnStore((s) => !!s.lessonsDone[lesson.id])
  const trial = useLearnStore((s) => (lesson.method ? s.trials[lesson.method] : undefined))
  const passQuiz = useLearnStore((s) => s.passQuiz)
  const step = steps[index]
  const i = LESSONS.findIndex((l) => l.id === lesson.id)
  const nextLesson = LESSONS[i + 1]

  const go = (k: number) => nav(`/learn/${lesson.id}/${k + 1}`)
  const last = index === steps.length - 1

  useEffect(() => {
    window.scrollTo({ top: 0 }) // une étape neuve s'ouvre toujours en haut de page
  }, [lesson.id, index])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName) || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'ArrowRight' && index < steps.length - 1) go(index + 1)
      if (e.key === 'ArrowLeft' && index > 0) go(index - 1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })

  const quizIdx = steps.findIndex((s) => s.kind === 'quiz')

  return (
    <Box maxW="1700px" mx="auto">
      <TunnelBar lesson={lesson} steps={steps} index={index} onGo={go} />

      {step.kind === 'content' && (
        <Card title={step.title} icon={BookOpen}>
          <Measure>
            <LessonBlocks blocks={step.blocks} />
            {step.trial && (
              <Box mt="2">
                <Hint>Voici ta liste de validation : elle se coche toute seule pendant l&apos;exercice.</Hint>
                <Checklist record={trial} steps={null} />
              </Box>
            )}
          </Measure>
        </Card>
      )}

      {step.kind === 'quiz' && (
        <Card title="Vérifie ce que tu as compris" icon={MessageCircleQuestion}>
          <Measure>
            <Quiz key={lesson.id} questions={lesson.quiz} passed={done} onPass={() => passQuiz(lesson.id, lesson.method)} />
          </Measure>
        </Card>
      )}

      {step.kind === 'practice' && lesson.practice && (
        <PracticeArena key={lesson.id} method={lesson.practice.method} pair={lesson.practice.pair} tf={lesson.practice.tf} instruction={lesson.practice.instruction} />
      )}

      {step.kind === 'recap' && (
        <Card title="Chapitre terminé" icon={Flag}>
          <Measure>
            <Prose>
              <p>
                {done ? <Text as="span" color="ok">✔ Quiz réussi.</Text> : <>Le quiz n&apos;est pas encore réussi. <Button size="xs" variant="sec" onClick={() => go(quizIdx)}>Aller au quiz</Button></>}
              </p>
              {lesson.method && (
                <>
                  <p>{isValidated(trial) ? <Text as="span" color="ok">✔ Épreuve validée.</Text> : `Épreuve : il te reste des cases à cocher${lesson.practice ? ' (étape « Épreuve »)' : ''}.`}</p>
                  <Checklist record={trial} steps={null} />
                </>
              )}
            </Prose>
            <ButtonRow>
              <Button asChild>
                {nextLesson
                  ? <Link to={`/learn/${nextLesson.id}/1`}>Chapitre suivant : {nextLesson.title} →</Link>
                  : <Link to="/learn">Retour au sommaire</Link>}
              </Button>
              <Button variant="sec" onClick={() => go(0)}>Refaire ce chapitre depuis le début</Button>
              <Button asChild variant="sec"><Link to="/learn">Tous les chapitres</Link></Button>
            </ButtonRow>
          </Measure>
        </Card>
      )}

      <Flex justify="space-between" gap="3" mt="4">
        <Button variant="sec" onClick={() => go(index - 1)} disabled={index === 0}><ArrowLeft />Précédent</Button>
        {!last && <Button onClick={() => go(index + 1)}>{steps[index + 1].title === 'Quiz' ? 'Passer au quiz' : 'Suivant'}<ArrowRight /></Button>}
      </Flex>
      <Hint textAlign="center" mt="2">Astuce : les flèches ← → du clavier changent d&apos;étape.</Hint>
    </Box>
  )
}
