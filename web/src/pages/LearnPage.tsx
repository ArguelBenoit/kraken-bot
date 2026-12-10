import { Box, Grid, Heading } from '@chakra-ui/react'
import { GraduationCap, ListTree } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChapterList } from '@/components/learn/ChapterList'
import { Prose, Steps } from '@/components/learn/parts'
import { Passport } from '@/components/learn/Passport'
import { Tunnel } from '@/components/learn/Tunnel'
import { Column } from '@/components/layout/PageLayout'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ButtonRow, Hint } from '@/components/ui/Text'
import { GLASS } from '@/theme/styles'
import { LESSON_BY_ID, LESSONS } from '@/lib/learn/lessons'
import { buildSteps, stepIndex } from '@/lib/learn/tunnel'
import { useLearnStore } from '@/stores/learnStore'

/** Page d'accueil du tutoriel : le pitch, le sommaire des chapitres et le passeport. */
function Welcome() {
  const done = useLearnStore((s) => s.lessonsDone)
  const first = LESSONS.find((l) => !done[l.id]) ?? LESSONS[0]
  const started = Object.keys(done).length > 0
  return (
    <Grid templateColumns="minmax(0, 1fr) 460px" gap="4" alignItems="start" maxW="1700px" mx="auto">
      <Column>
        <Box css={GLASS} borderWidth="0" bgImage="var(--highlight)" p="6">
          <Heading mb="2" fontSize="2xl" color="white">Apprends à trader, sans risquer un centime</Heading>
          <Prose>
            <p>
              Ici, tout est <b>simulé</b> : de l&apos;argent fictif, aucun compte, aucun ordre envoyé nulle part. On t&apos;explique chaque mot technique,
              <b> une étape à la fois</b>, comme si tu n&apos;avais jamais ouvert un graphique.
            </p>
            <Steps items={[
              <><b>Lis</b> un chapitre, étape par étape : les mots difficiles sont cliquables.</>,
              <><b>Réponds</b> à un petit quiz pour vérifier que c&apos;est clair.</>,
              <><b>Rejoue le marché</b> : un vrai moment passé, bougie par bougie, sans la suite. À toi de décider.</>,
            ]} />
            <p><b>Ta mission :</b> valider les 6 méthodes de trading (une épreuve chacune).</p>
          </Prose>
          <ButtonRow>
            <Button asChild><Link to={`/learn/${first.id}/1`}>{started ? 'Reprendre là où tu en étais' : 'Commencer le parcours'} →</Link></Button>
            {started && <Button asChild variant="sec"><Link to={`/learn/${LESSONS[0].id}/1`}>Reprendre depuis le début</Link></Button>}
          </ButtonRow>
        </Box>
        <Card title="Tous les chapitres" icon={ListTree}>
          <ChapterList />
        </Card>
      </Column>
      <Column>
        <Card title="Passeport des méthodes" icon={GraduationCap}>
          <Hint mt="0">Ta mission : valider les 6 épreuves, une par méthode.</Hint>
          <Passport />
        </Card>
      </Column>
    </Grid>
  )
}

/** Page du tutoriel : sommaire ou chapitre en tunnel selon l'URL. */
export function LearnPage() {
  const { id, step } = useParams()
  const load = useLearnStore((s) => s.load)
  useEffect(() => { void load() }, [load])
  const lesson = id ? LESSON_BY_ID[id] : undefined
  const steps = useMemo(() => (lesson ? buildSteps(lesson) : []), [lesson])

  return lesson ? <Tunnel key={lesson.id} lesson={lesson} steps={steps} index={stepIndex(step, steps.length)} /> : <Welcome />
}
