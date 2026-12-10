import { Box, Flex, RadioGroup, Text } from '@chakra-ui/react'
import { Check } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { ButtonRow, Hint } from '@/components/ui/Text'
import type { QuizQuestion } from '@/lib/learn/lessons'

interface Props {
  questions: QuizQuestion[]
  passed: boolean
  onPass: () => void
}

/** Quiz de fin de leçon : on peut recommencer à volonté ; toutes les réponses justes valident l'étape. */
export function Quiz({ questions, passed, onPass }: Props) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null))
  const [checked, setChecked] = useState(false)
  const allRight = picked.every((p, i) => p === questions[i].answer)

  const check = () => {
    setChecked(true)
    if (allRight) onPass()
  }
  const retry = () => {
    setPicked(questions.map(() => null))
    setChecked(false)
  }

  return (
    <div>
      {questions.map((q, i) => (
        <Box key={i} my="3.5">
          <Text fontWeight="bold" color="white" mb="1.5">{i + 1}. {q.q}</Text>
          <RadioGroup.Root size="sm" colorPalette="primary" disabled={checked} value={picked[i] == null ? null : String(picked[i])}
            onValueChange={(e) => setPicked(picked.map((p, k) => (k === i ? Number(e.value) : p)))}>
            <Flex direction="column" gap="1">
              {q.options.map((o, j) => {
                const sel = picked[i] === j
                const verdict = checked ? (j === q.answer ? 'ok' : sel ? 'ko' : null) : null
                return (
                  <RadioGroup.Item key={j} value={String(j)} alignItems="flex-start" px="2" py="1.5" borderWidth="1px" borderRadius="l2" cursor="pointer" opacity="1"
                    borderColor={verdict ?? (sel ? 'primary' : 'border')} bg={verdict ? `color-mix(in srgb, var(--chakra-colors-${verdict}) 14%, transparent)` : undefined}>
                    <RadioGroup.ItemHiddenInput />
                    <RadioGroup.ItemIndicator />
                    <RadioGroup.ItemText fontWeight="normal">{o}</RadioGroup.ItemText>
                  </RadioGroup.Item>
                )
              })}
            </Flex>
          </RadioGroup.Root>
          {checked && <Hint>{picked[i] === q.answer ? '✔ Bien vu. ' : '✘ Pas tout à fait. '}{q.explain}</Hint>}
        </Box>
      ))}
      <ButtonRow>
        {!checked ? (
          <Button onClick={check} disabled={picked.some((p) => p == null)}>Vérifier mes réponses</Button>
        ) : (
          !allRight && <Button variant="sec" onClick={retry}>Réessayer</Button>
        )}
        {(passed || (checked && allRight)) && <Flex as="span" align="center" gap="1" color="ok"><Check size={14} /> Quiz réussi</Flex>}
      </ButtonRow>
    </div>
  )
}
