import { Box, Text } from '@chakra-ui/react'
import { FastForward, Pause, Play, SkipForward, StepForward } from 'lucide-react'
import type { ChartLevel, ChartMarker } from '@/lib/chartTypes'
import { Button } from '@/components/ui/Button'
import { Check } from '@/components/ui/Controls'
import { ButtonRow, Hint } from '@/components/ui/Text'
import type { Candle, MethodRun } from '@/lib/learn/methods'
import { EXERCISE_LEN, type Sim } from '@/lib/learn/sim'
import { Bar } from './parts'
import { ReplayChart } from './ReplayChart'

const REVEAL_EXTRA = 40        // bougies montrées en plus après la fin quand on demande « ce qui s'est passé ensuite »

interface Props {
  sim: Sim
  /** Toutes les bougies chargées : seules celles déjà « jouées » (ou la suite révélée) sont passées au graphique. */
  candles: Candle[]
  run: MethodRun | null
  session: number
  reveal: boolean
  auto: boolean
  guide: boolean
  markers: ChartMarker[]
  levels: ChartLevel[]
  onStep: (n: number) => void
  onJump: () => void
  onToggleAuto: () => void
  onGuide: (on: boolean) => void
}

/** Plateau de l'exercice : graphique, légende, boutons d'avancée dans le temps et barre de progression. */
export function ReplayStage({ sim, candles, run, session, reveal, auto, guide, markers, levels, onStep, onJump, onToggleAuto, onGuide }: Props) {
  const shownEnd = reveal ? Math.min(candles.length - 1, sim.end + REVEAL_EXTRA) : sim.cursor
  const progress = Math.round(((sim.cursor - sim.start) / (sim.end - sim.start)) * 100)
  return (
    <div>
      <Box borderWidth="1px" borderColor="border" borderRadius="l3" overflow="hidden">
        <ReplayChart key={session} candles={candles.slice(0, shownEnd + 1)} lines={run?.lines} sub={run?.sub} markers={markers} levels={levels} window={reveal ? 170 : 110} />
      </Box>
      <Hint>
        {run && guide && <><Text as="span" color="ok">●</Text> signal d&apos;achat de la méthode · <Text as="span" color="ko">●</Text> signal de vente · </>}
        <Text as="span" color="primary">▲▼</Text> tes achats / ventes · lignes pointillées = ton prix d&apos;achat, ton stop et ton objectif
      </Hint>
      <ButtonRow mb="2">
        <Button variant={run ? 'sec' : 'primary'} onClick={() => onStep(1)} disabled={sim.finished}><StepForward />Bougie suivante</Button>
        {run && (
          <Button onClick={onJump} disabled={sim.finished}>
            <SkipForward />{sim.position ? 'Aller au signal de vente' : 'Aller au prochain signal'}
          </Button>
        )}
        <Button variant="sec" onClick={() => onStep(5)} disabled={sim.finished}><FastForward />+5 bougies</Button>
        <Button variant="sec" onClick={onToggleAuto} disabled={sim.finished}>
          {auto ? <><Pause />Pause</> : <><Play fill="currentColor" />Lecture auto</>}
        </Button>
        <Text as="span" ml="auto" fontSize="xs" color="fg.muted">Bougie {sim.cursor - sim.start} / {sim.end - sim.start} · {EXERCISE_LEN} bougies pour cet exercice</Text>
      </ButtonRow>
      <Bar percent={progress} />
      {run && (
        <Check checked={guide} onChange={onGuide}>
          Montrer les signaux de la méthode sur le graphique <Text as="span" color="fg.muted" fontSize="xs">(décoche pour t&apos;entraîner « sans filet »)</Text>
        </Check>
      )}
    </div>
  )
}
