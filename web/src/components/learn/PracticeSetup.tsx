import { Text } from '@chakra-ui/react'
import { Play } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Select } from '@/components/ui/Controls'
import { Field } from '@/components/ui/Field'
import { ButtonRow } from '@/components/ui/Text'
import { fm } from '@/lib/format'
import { LEARN_PAIRS, LEARN_TFS } from '@/lib/learn/data'
import { START_CASH } from '@/lib/learn/sim'
import { Prose } from './parts'

interface Props {
  instruction: string
  /** L'exercice suit une méthode : on choisit un moment où elle donne un signal d'achat. */
  withMethod: boolean
  pair: string
  tf: number
  loading: boolean
  onPair: (pair: string) => void
  onTf: (tf: number) => void
  onStart: () => void
}

/** Écran de préparation d'un exercice : consigne, choix de la crypto et de la durée des bougies. */
export function PracticeSetup({ instruction, withMethod, pair, tf, loading, onPair, onTf, onStart }: Props) {
  return (
    <Card title="À toi de jouer" icon={Play}>
      <Prose>
        <p>{instruction}</p>
        <Text as="p" color="fg.muted">
          On te donne un <b>vrai moment passé du marché</b>, tiré au hasard : tu vois ce qui précède, jamais la suite. Tu avances bougie par bougie et tu décides.
          {withMethod && <> Pour cette méthode, on choisit un moment où <b>un signal d&apos;achat apparaît</b> peu après le départ.</>}
          {' '}Tout est <b>simulé</b> avec {fm(START_CASH, 0)} € fictifs : aucun argent réel, aucun ordre envoyé.
        </Text>
      </Prose>
      <Field label="Crypto">
        <Select value={pair} onChange={onPair}>
          {LEARN_PAIRS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </Select>
      </Field>
      <Field label="Durée d'une bougie">
        <Select value={tf} onChange={(v) => onTf(Number(v))}>
          {LEARN_TFS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </Select>
      </Field>
      <ButtonRow><Button onClick={onStart} disabled={loading}>{loading ? 'Chargement…' : 'Démarrer l’exercice'}</Button></ButtonRow>
    </Card>
  )
}
