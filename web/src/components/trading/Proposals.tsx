import { useEffect } from 'react'
import { Box, Flex, Text } from '@chakra-ui/react'
import { Sparkles, X } from 'lucide-react'
import { Accordion } from '@/components/ui/Accordion'
import { Button } from '@/components/ui/Button'
import { ModelPicker } from '@/components/ui/ModelPicker'
import { Hint, Warn } from '@/components/ui/Text'
import type { TradeProposal } from '@/lib/types'
import { useManualStore } from '@/stores/manualStore'
import { useProposalStore } from '@/stores/proposalStore'
import { Proposal } from './Proposal'

const text = (n: number) => String(Number(n.toPrecision(6)))
const minutesAgo = (at: number) => Math.max(0, Math.round((Date.now() / 1000 - at) / 60))

/** Bloc de propositions du ticket d'ordre : quelques trades à prendre maintenant. « Pré-remplir » copie le preset dans le ticket ; le montant reste à ton choix. */
export function Proposals() {
  const status = useManualStore((s) => s.status)
  const { result, loading: asking } = useProposalStore()
  const { ask, cancel, dismiss, restore } = useProposalStore.getState()
  const analyzing = asking || !!status?.analyzing

  const { setTicket, saveConfig } = useManualStore.getState()
  const config = status?.config
  const provider = status?.providers[config?.provider ?? '']

  // au chargement de la page et à la fin d'une analyse (lancée avant un rechargement), on retrouve la proposition du serveur
  useEffect(() => {
    if (!analyzing) void restore()
  }, [analyzing, restore])

  const use = (p: TradeProposal) => {
    setTicket({
      pair: p.pair, side: p.side, leverage: String(p.leverage), type: p.type, limit: p.limit_price ? text(p.limit_price) : '',
      sl: text(p.sl_pct), tp: text(p.tp_pct), trail: text(p.trail_pct),
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const actions = (
    <>
      {result && <Button variant="sec" size="xs" title="Fermer les propositions" aria-label="Fermer les propositions" onClick={dismiss}><X /></Button>}
      {analyzing
        ? <Button size="title" variant="sec" title="Interrompt l'analyse et coupe la connexion au modèle" onClick={() => void cancel()}>Annuler</Button>
        : <Button size="title" disabled={status?.llm_ok === false} onClick={() => void ask()}>{result ? 'Redemander' : 'Demander'}</Button>}
    </>
  )
  const title = (
    <Flex as="span" align="center" gap="1.5" fontWeight="bold" fontSize="xs" textTransform="uppercase" letterSpacing="0.1em" color="primary">
      <Sparkles size={14} />Propositions
    </Flex>
  )

  return (
    <Box borderWidth="1px" borderColor="border.emphasized" borderRadius="l3" px="3.5" py="3" mb="3.5"
      bgImage="linear-gradient(135deg, var(--chakra-colors-selected), color-mix(in srgb, var(--chakra-colors-secondary-500) 8%, transparent) 60%, transparent)">
      <Accordion id="trading-proposals" bare title={title} actions={actions}
        tip="Le modèle choisi regarde le marché en bougies de 4 h et propose des trades à prendre maintenant. Il ne passe aucun ordre et ne choisit pas le montant : « Pré-remplir » remplit seulement le ticket. Chaque demande est un appel au fournisseur (payant sauf modèle local). Le choix du modèle est mémorisé ; celui de l’Autopilot est indépendant.">
        {analyzing && <Hint>Analyse en cours : le modèle étudie le marché, la réponse apparaîtra ici.</Hint>}
        {status && config && (
          <Flex direction="column" gap="1.5" mt="2.5">
            <ModelPicker compact providers={status.providers} provider={config.provider} model={config.model}
              onChange={(p, m) => void saveConfig({ provider: p, model: m })} />
          </Flex>
        )}
        <Hint pt="2.5">
          Le modèle regarde le marché (bougies de 4 h) et propose quelques trades à prendre maintenant, avec leurs stops. Il ne passe aucun ordre
          et ne choisit pas le montant : tu pré-remplis le ticket, tu vérifies, tu valides.
          {status?.llm_ok === false && ` Clé ${provider?.env ?? ''} absente (.env) : ajoute-la puis relance le serveur.`}
        </Hint>
        {result && (
          <>
            <Text fontSize="xs" color="fg.muted" lineHeight="1.5" mt="2.5" mb="1">{result.market_view}</Text>
            {result.no_edge && <Warn>Le modèle ne voit pas d&apos;avantage net maintenant : attendre est une option valable.</Warn>}
            {result.trades.map((p) => <Proposal key={p.pair} p={p} onUse={use} />)}
            <Hint mt="2">
              Proposé il y a {minutesAgo(result.at)} min ({result.provider} · {result.model}) — les prix bougent, vérifie le prix actuel avant d&apos;envoyer.
            </Hint>
          </>
        )}
      </Accordion>
    </Box>
  )
}
