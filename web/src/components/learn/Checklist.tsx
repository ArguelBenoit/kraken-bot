import { Box, Text } from '@chakra-ui/react'
import { checklist, isValidated, type TrialRecord, type TrialSteps } from '@/lib/learn/trials'
import { Bar, TodoItem } from './parts'

/** La todo-list de validation d'une épreuve, mise à jour en direct pendant l'exercice. */
export function Checklist({ record, steps }: { record?: TrialRecord; steps: TrialSteps | null }) {
  const items = checklist(record, steps)
  const done = items.filter((i) => i.done).length
  return (
    <div>
      <Box as="ul" listStyleType="none" mb="2">
        {items.map((it) => (
          <TodoItem key={it.id} done={it.done}>
            <Text color={it.done ? 'fg.muted' : 'fg'} textDecoration={it.done ? 'line-through' : undefined}>{it.label}</Text>
            {!it.done && <Text fontSize="xs" color="fg.muted">{it.help}</Text>}
          </TodoItem>
        ))}
      </Box>
      <Bar percent={(done / items.length) * 100} />
      <Text mt="1" fontSize="xs" color={isValidated(record) ? 'ok' : 'fg.muted'}>
        {isValidated(record) ? `✔ Épreuve validée${record?.validatedAt ? ` le ${record.validatedAt}` : ''}` : `${done} / ${items.length} étapes`}
      </Text>
    </div>
  )
}
