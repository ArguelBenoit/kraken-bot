import { Box, CloseButton, Dialog, Flex, Portal, Text } from '@chakra-ui/react'
import { MessageSquareText } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Warn } from '@/components/ui/Text'
import { api, errMsg } from '@/lib/api'
import { EX_LABEL, pretty } from '@/lib/exchanges'
import type { Exchange } from '@/lib/types'
import { EDGE } from '@/theme/styles'

/** Une partie de l'échange : titre puis texte brut. */
function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <Text as="h3" mt="3" mb="1.5" fontSize="xs" color="fg.muted" textTransform="uppercase" letterSpacing="0.05em">{title}</Text>
      <Box as="pre" whiteSpace="pre-wrap" overflowWrap="anywhere" fontSize="xs" maxH="340px" overflow="auto" borderWidth="1px" borderColor="border" borderRadius="l3" px="2.5" py="2">
        {children}
      </Box>
    </>
  )
}

/** Fenêtre d'un échange avec le modèle : ce qui lui a été envoyé (consignes, contexte) puis ce qu'il a répondu. `url` : route qui renvoie l'échange. Échap ou un clic à côté ferme. */
export function ExchangeDialog({ url, onClose }: { url: string; onClose: () => void }) {
  const [x, setX] = useState<Exchange | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    api.get<Exchange>(url).then((e) => alive && setX(e)).catch((e) => alive && setError(errMsg(e)))
    return () => { alive = false }
  }, [url])

  // rendue hors de la carte (Portal) ; le clic ne doit pas remonter à la décision qui l'a ouverte
  return (
    <Dialog.Root open size="xl" placement="center" scrollBehavior="inside" onOpenChange={(e) => !e.open && onClose()}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner onClick={(e) => e.stopPropagation()}>
          <Dialog.Content css={EDGE} maxW="1000px">
            <Dialog.Header>
              <Dialog.Title display="flex" alignItems="center" gap="2" fontSize="md" textTransform="uppercase" letterSpacing="0.08em" color="primary">
                <MessageSquareText size={18} />Échange avec le modèle
              </Dialog.Title>
            </Dialog.Header>
            <Dialog.CloseTrigger asChild><CloseButton size="sm" /></Dialog.CloseTrigger>
            <Dialog.Body>
              {!x && !error && <Text color="fg.muted">Chargement…</Text>}
              {error && <Warn danger>{error}</Warn>}
              {x && (
                <>
                  <Flex wrap="wrap" columnGap="4" rowGap="1" fontSize="xs" mb="2.5">
                    {x.at && <span>{x.at}</span>}
                    {x.model && <span>{x.provider} · <b>{x.model}</b></span>}
                    {x.status && <span>{EX_LABEL[x.status]}</span>}
                    {x.seconds != null && x.status !== 'pending' && <span>{x.seconds} s</span>}
                    <span>{x.usage.in} tokens en entrée · {x.usage.out} en sortie</span>
                  </Flex>
                  {x.error && <Warn danger>{x.error}</Warn>}
                  {x.response == null
                    ? <Text color="fg.muted">Pas de réponse exploitable.</Text>
                    : <Part title="Réponse du modèle">{pretty(x.response)}</Part>}
                  <Part title="Contexte envoyé (user)">{pretty(x.user)}</Part>
                  <Part title="Consignes (system)">{x.system}</Part>
                </>
              )}
            </Dialog.Body>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
