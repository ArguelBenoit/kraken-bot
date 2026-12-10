import { Box, Flex, Text } from '@chakra-ui/react'
import { Bot, MessageSquareText } from 'lucide-react'
import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import type { AiDecision } from '@/lib/types'
import { ExchangeDialog } from './ExchangeDialog'

/** Historique des analyses du modèle : sa lecture du marché et, pour chaque action proposée, si le code l'a acceptée ou refusée (et pourquoi).
 *  Un clic sur une décision ouvre l'échange complet avec le modèle (demande et réponse) ; `exchangeUrl` donne la route de cet échange (null = non conservé). */
export function DecisionsCard({ id, decisions, exchangeUrl }: { id: string; decisions: AiDecision[]; exchangeUrl: (d: AiDecision) => string | null }) {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <Card id={id} title="Décisions du modèle" icon={Bot}>
      {decisions.length === 0 && <Text color="fg.muted">Aucune analyse pour l&apos;instant.</Text>}
      <Box maxH="460px" overflowY="auto">
        {decisions.map((d, i) => {
          const url = exchangeUrl(d)
          return (
            <Box key={`${d.time}-${i}`} py="2" px="1" borderBottomWidth="1px" borderColor="border" _last={{ borderBottomWidth: '0' }}
              cursor={url ? 'pointer' : undefined} _hover={url ? { bg: 'hover' } : undefined}
              onClick={url ? () => setOpen(url) : undefined} title={url ? 'Voir la demande et la réponse du modèle' : undefined}>
              <Flex justify="space-between" fontSize="2xs" color="fg.muted">
                <span>{d.time} · {d.mode}</span>
                {url && <Flex as="span" align="center" gap="1" color="primary"><MessageSquareText size={12} /> voir l&apos;échange</Flex>}
              </Flex>
              <div>{d.view}</div>
              {d.actions.length ? (
                <Box as="ul" mt="1" pl="4">
                  {d.actions.map((a, j) => (
                    <Box as="li" key={j} color={a.ok ? 'ok' : 'ko'}>
                      {a.ok ? '✔' : '✘'} {a.text}
                      {a.reason && <Text fontSize="xs" color="fg.muted">{a.reason}</Text>}
                    </Box>
                  ))}
                </Box>
              ) : (
                <Text color="fg.muted">Aucune action.</Text>
              )}
            </Box>
          )
        })}
      </Box>
      {open && <ExchangeDialog url={open} onClose={() => setOpen(null)} />}
    </Card>
  )
}
