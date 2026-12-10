import { Box, chakra, Text } from '@chakra-ui/react'
import { Link } from 'react-router-dom'
import { LESSONS } from '@/lib/learn/lessons'
import { METHODS } from '@/lib/learn/methods'
import { isValidated, progress, TRIAL_METHODS } from '@/lib/learn/trials'
import { useLearnStore } from '@/stores/learnStore'
import { Bar, TodoItem } from './parts'

const MethodLink = chakra(Link)

/** Le « passeport » : la todo-list globale des 6 épreuves (une par méthode). Objectif : toutes les valider. */
export function Passport({ compact = false }: { compact?: boolean }) {
  const trials = useLearnStore((s) => s.trials)
  const p = progress(trials)
  return (
    <div>
      <Bar percent={p.percent} />
      <Text mt="1.5" mb="2" fontSize="xs" fontWeight="bold" color={p.complete ? 'ok' : 'fg'}>{p.done} / {p.total} méthodes validées</Text>
      <Box as="ul" listStyleType="none">
        {TRIAL_METHODS.map((m) => {
          const rec = trials[m]
          const ok = isValidated(rec)
          const lesson = LESSONS.find((l) => l.method === m)
          return (
            <TodoItem key={m} done={ok}>
              <MethodLink to={`/learn/${lesson?.id}/1`} color={ok ? 'fg.muted' : 'fg'} textDecoration={ok ? 'line-through' : 'none'}>{METHODS[m].name}</MethodLink>
              {!compact && !ok && (
                <Text fontSize="xs" color="fg.muted">
                  {rec?.quiz ? '✔ quiz' : '○ quiz'} · {rec?.trade ? '✔ trade modèle' : '○ trade modèle'}
                  {rec?.attempts ? ` · ${rec.attempts} essai(s)` : ''}
                </Text>
              )}
              {!compact && ok && <Text fontSize="xs" color="fg.muted">validée le {rec?.validatedAt}{rec?.bestPct != null ? ` · meilleur résultat ${rec.bestPct >= 0 ? '+' : ''}${rec.bestPct.toFixed(1)} %` : ''}</Text>}
            </TodoItem>
          )
        })}
      </Box>
      {p.complete && <Text color="ok" mt="2">🎉 Bravo : tu as utilisé les 6 méthodes !</Text>}
    </div>
  )
}
